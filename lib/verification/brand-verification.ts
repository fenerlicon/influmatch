// Marka doğrulamasının ortak çekirdeği: kurumsal kimlik (unvan, vergi no, daire, il), vergi levhası ve
// kurumsal e-posta durumu. Web sunucu aksiyonları ve mobil uç (/api/mobile/brand-verification) aynı fonksiyonları çağırır.
//
// BU DOSYA KASITLI OLARAK 'use server' DEĞİLDİR: istemciden çağrılamamalıdır. Çağıran taraf kullanıcıyı doğrular.
// Vergi belgeleri yalnızca kendi sunucumuzda işlenir; hiçbir dış servise gönderilmez (CLAUDE.md kural 1).

import type { SupabaseClient } from '@supabase/supabase-js'
import { validateTaxNumber } from '@/lib/verification/tax-id'
import { MAX_SUBMISSIONS_PER_DAY, processTaxCertificate, TAX_DOCUMENTS_BUCKET } from '@/lib/verification/tax-verification'
import { logPrivacyAccess } from '@/lib/account/privacy-audit'

/** Onaylanan / reddedilen vergi levhası dosyası bu kadar gün sonra silinir; doğrulama sonucu saklanır (14.8-S10). */
export const TAX_FILE_RETENTION_DAYS = 30
export const TAX_FILE_PURGED_MESSAGE = `Vergi levhası dosyası, karardan ${TAX_FILE_RETENTION_DAYS} gün sonra silindi; doğrulama sonucu saklanıyor.`

export interface BrandIdentityInput {
  companyLegalName?: string | null
  taxId?: string | null
  taxOffice?: string | null
  taxOfficeCity?: string | null
}

export type TaxSubmitResult =
  | { success: true; status: 'auto_approved' | 'needs_review' | 'rejected'; reasons: string[] }
  | { success: false; error: string }

/** Kurumsal kimlik alanlarının kuralları (web profil formuyla aynı). Geçerliyse yazılacak değerleri döner. */
export function normalizeBrandIdentity(input: BrandIdentityInput):
  | {
      ok: true
      values: { company_legal_name: string | null; tax_id: string | null; tax_office: string | null; tax_office_city: string | null }
    }
  | { ok: false; error: string } {
  let taxId: string | null = null
  if (input.taxId?.trim()) {
    const validation = validateTaxNumber(input.taxId)
    if (!validation.isValid) return { ok: false, error: validation.error }
    taxId = validation.normalized
    if (!input.taxOffice?.trim()) return { ok: false, error: 'Vergi numarası girildiğinde vergi dairesi girmek zorunludur.' }
    if (!input.taxOfficeCity?.trim()) return { ok: false, error: 'Vergi numarası girildiğinde şirketin bağlı olduğu il seçilmelidir.' }
  }
  const legalName = input.companyLegalName?.trim() || null
  if (legalName && legalName.length > 200) return { ok: false, error: 'Resmi unvan en fazla 200 karakter olabilir.' }
  return {
    ok: true,
    values: {
      company_legal_name: legalName,
      tax_id: taxId,
      tax_office: input.taxOffice?.trim() || null,
      tax_office_city: input.taxOfficeCity?.trim() || null,
    },
  }
}

/** Markanın kurumsal kimlik bilgilerini kaydeder. Onaylı marka değiştirirse onayı veritabanı tetikleyicisi düşürür. */
export async function saveBrandIdentityAs(
  supabase: SupabaseClient,
  userId: string,
  input: BrandIdentityInput,
): Promise<{ success: true } | { success: false; error: string }> {
  const { data: profile } = await supabase.from('users').select('role').eq('id', userId).maybeSingle()
  if (profile?.role !== 'brand') return { success: false, error: 'Bu işlem sadece markalar içindir.' }

  const normalized = normalizeBrandIdentity(input)
  if (!normalized.ok) return { success: false, error: normalized.error }

  const { error } = await supabase.from('users').update(normalized.values).eq('id', userId)
  if (error) {
    console.error('[saveBrandIdentity]', error.message)
    return { success: false, error: 'Kurumsal bilgiler kaydedilemedi. Lütfen tekrar deneyin.' }
  }
  return { success: true }
}

const TAX_BUCKET = 'tax-documents'
const TAX_UPLOAD_EXTENSIONS = ['pdf', 'jpg', 'png', 'webp'] as const
type TaxUploadExtension = (typeof TAX_UPLOAD_EXTENSIONS)[number]

/**
 * Vergi levhası yükleme/işleme ön koşulları: marka, onaysız, kurumsal kimlik tam ve günlük sınır aşılmamış.
 * Günlük sınır hem işlenen kayıtları (`tax_verifications`) hem son 24 saatte kovaya yüklenen dosyaları sayar;
 * böylece işlenmeden bırakılan yüklemeler de sınıra dahil olur. Sorun yoksa null döner.
 */
async function checkTaxUploadAllowed(
  admin: SupabaseClient,
  userId: string,
  { countUploads }: { countUploads: boolean },
): Promise<{ success: false; error: string } | null> {
  const { data: profile } = await admin
    .from('users')
    .select('role, tax_id, tax_office, tax_office_city, company_legal_name, tax_id_verified')
    .eq('id', userId)
    .maybeSingle()

  if (profile?.role !== 'brand') return { success: false, error: 'Bu işlem sadece markalar içindir.' }
  if (profile.tax_id_verified) return { success: false, error: 'Vergi numaranız zaten doğrulanmış.' }
  if (
    !profile.tax_id ||
    !validateTaxNumber(profile.tax_id).isValid ||
    !profile.tax_office ||
    !profile.tax_office_city ||
    !profile.company_legal_name?.trim()
  ) {
    return { success: false, error: 'Önce Kurumsal Kimlik bölümünde resmi unvan, vergi numarası, vergi dairesi ve ili kaydedin.' }
  }

  const sinceMs = Date.now() - 24 * 60 * 60 * 1000
  const { count } = await admin
    .from('tax_verifications')
    .select('id', { count: 'exact', head: true })
    .eq('user_id', userId)
    .gte('created_at', new Date(sinceMs).toISOString())

  // İşleme aşamasında az önce yüklenen dosya sayılmaz; yalnızca yükleme adresi verilirken sayılır.
  let recentUploads = 0
  if (countUploads) {
    const { data: files } = await admin.storage
      .from(TAX_BUCKET)
      .list(userId, { limit: 100, sortBy: { column: 'created_at', order: 'desc' } })
    recentUploads = (files ?? []).filter((file) => file.created_at && new Date(file.created_at).getTime() >= sinceMs).length
  }

  if (Math.max(count ?? 0, recentUploads) >= MAX_SUBMISSIONS_PER_DAY) {
    return { success: false, error: `Günde en fazla ${MAX_SUBMISSIONS_PER_DAY} belge yükleyebilirsiniz. Lütfen yarın tekrar deneyin.` }
  }
  return null
}

export type TaxUploadUrlResult = { success: true; path: string; token: string } | { success: false; error: string }

/**
 * Vergi levhası için tek kullanımlık imzalı yükleme adresi (3.10-S1). İstemciler kovaya doğrudan yükleyemez
 * (depolama INSERT politikası kapalı); adres yalnızca ön koşullar ve günlük sınır sağlanınca verilir.
 * Belge kendi depomuzda kalır; hiçbir dış servise gönderilmez.
 * admin: service role istemcisi.
 */
export async function createTaxUploadUrlAs(admin: SupabaseClient, userId: string, extension: string): Promise<TaxUploadUrlResult> {
  if (!TAX_UPLOAD_EXTENSIONS.includes(extension as TaxUploadExtension)) {
    return { success: false, error: 'Sadece PDF, JPG, PNG veya WEBP yükleyebilirsiniz.' }
  }
  const blocked = await checkTaxUploadAllowed(admin, userId, { countUploads: true })
  if (blocked) return blocked

  const path = `${userId}/${Date.now()}.${extension}`
  const { data, error } = await admin.storage.from(TAX_BUCKET).createSignedUploadUrl(path)
  if (error || !data) {
    console.error('[createTaxUploadUrl]', error?.message)
    return { success: false, error: 'Yükleme başlatılamadı. Lütfen tekrar deneyin.' }
  }
  return { success: true, path: data.path, token: data.token }
}

/**
 * Marka, vergi levhasını imzalı adresle tax-documents/{userId}/... yoluna yükledikten sonra çağrılır.
 * admin: service role istemcisi (belgeyi okuyup sonucu yazmak için).
 */
export async function submitTaxCertificateAs(admin: SupabaseClient, userId: string, filePath: string): Promise<TaxSubmitResult> {
  // Dosya sadece kullanıcının kendi klasöründe olabilir (imzalı yükleme adresi bu klasöre verilir).
  const parts = typeof filePath === 'string' ? filePath.split('/') : []
  if (parts.length !== 2 || parts[0] !== userId || !parts[1] || parts[1].startsWith('.')) {
    return { success: false, error: 'Geçersiz dosya.' }
  }

  const allowed = await checkTaxUploadAllowed(admin, userId, { countUploads: false })
  if (allowed) return allowed

  try {
    const outcome = await processTaxCertificate(admin, userId, filePath)
    return { success: true, status: outcome.status, reasons: outcome.reasons }
  } catch (error) {
    console.error('[submitTaxCertificate]', error)
    return { success: false, error: error instanceof Error ? error.message : 'Belge işlenemedi.' }
  }
}

export interface BrandVerificationState {
  role: string | null
  verificationStatus: string | null
  companyLegalName: string
  taxId: string
  taxOffice: string
  taxOfficeCity: string
  taxIdVerified: boolean
  website: string
  corporateEmail: string | null
  corporateEmailVerified: boolean
  latestTaxVerification: { id?: string; status: string; reasons: string[] | null; created_at: string } | null
}

/** Doğrulama ekranının ihtiyaç duyduğu durum. Gizli kolonlar yalnızca sahibi için, sunucuda okunur. */
export async function loadBrandVerificationState(admin: SupabaseClient, userId: string): Promise<BrandVerificationState | null> {
  const [{ data: user }, { data: latest }] = await Promise.all([
    admin
      .from('users')
      .select(
        'role, verification_status, company_legal_name, tax_id, tax_office, tax_office_city, tax_id_verified, social_links, corporate_email, corporate_email_verified_at',
      )
      .eq('id', userId)
      .maybeSingle(),
    admin
      .from('tax_verifications')
      .select('id, status, reasons, created_at')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle(),
  ])
  if (!user) return null
  const links = (user.social_links as Record<string, string | null> | null) ?? {}
  return {
    role: user.role ?? null,
    verificationStatus: user.verification_status ?? null,
    companyLegalName: user.company_legal_name ?? '',
    taxId: user.tax_id ?? '',
    taxOffice: user.tax_office ?? '',
    taxOfficeCity: user.tax_office_city ?? '',
    taxIdVerified: !!user.tax_id_verified,
    website: links.website ?? '',
    corporateEmail: user.corporate_email ?? null,
    corporateEmailVerified: !!user.corporate_email_verified_at,
    latestTaxVerification: (latest as BrandVerificationState['latestTaxVerification']) ?? null,
  }
}

/**
 * Marka kendi yüklediği son vergi levhasını açar (2026-12-07 sahip kararı: levha saklanır, yalnızca platform ve yükleyen hesap görür).
 * 10 dakikalık imzalı bağlantı; her açılış privacy_audit_log'a (own_tax_document_view). Başka kullanıcıya hiçbir yoldan açılmaz.
 */
export async function ownTaxDocumentUrlAs(admin: SupabaseClient, userId: string): Promise<{ success: true; url: string } | { success: false; error: string }> {
  const { data } = await admin
    .from('tax_verifications')
    .select('id, file_path, file_purged_at')
    .eq('user_id', userId)
    .not('file_path', 'is', null)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle()
  if (data?.file_purged_at) return { success: false, error: TAX_FILE_PURGED_MESSAGE }
  const path = data?.file_path as string | undefined
  // Yol her zaman kullanıcının kendi klasöründe olmalı (savunma amaçlı ikinci kontrol).
  if (!path || !path.startsWith(`${userId}/`)) return { success: false, error: 'Yüklenmiş bir vergi levhası bulunamadı.' }
  const { data: signed, error } = await admin.storage.from(TAX_DOCUMENTS_BUCKET).createSignedUrl(path, 600)
  if (error || !signed) return { success: false, error: 'Belge bağlantısı oluşturulamadı.' }
  await logPrivacyAccess(admin, { actorId: userId, action: 'own_tax_document_view', subjectUserId: userId, resourceId: String(data?.id ?? '') })
  return { success: true, url: signed.signedUrl }
}

/**
 * Saklama süresi (14.8-S10, sahip kararı 2026-12-07): onaylanan vergi levhası dosyası onaydan TAX_FILE_RETENTION_DAYS gün sonra,
 * reddedilen dosya ret (ya da itiraz kararı) üzerinden aynı süre geçince ve açık itiraz yoksa depodan silinir.
 * Satır (durum, unvan, vergi no, inceleme notu) kalır; file_purged_at işaretlenir. Saatlik görev çağırır.
 */
export async function purgeTaxDocuments(admin: SupabaseClient, opts: { limit?: number } = {}): Promise<{ purged: number }> {
  const cutoff = new Date(Date.now() - TAX_FILE_RETENTION_DAYS * 86_400_000).toISOString()
  const { data, error } = await admin
    .from('tax_verifications')
    .select('id, file_path, status, reviewed_at, updated_at')
    .is('file_purged_at', null)
    .in('status', ['approved', 'auto_approved', 'rejected'])
    .lt('updated_at', cutoff)
    .order('updated_at')
    .limit(opts.limit ?? 50)
  if (error) {
    if (!/file_purged_at/.test(error.message)) console.error('[tax] saklama taraması:', error.message)
    return { purged: 0 }
  }
  const rows = (data ?? []) as Array<{ id: string; file_path: string | null; status: string; reviewed_at: string | null; updated_at: string }>
  if (!rows.length) return { purged: 0 }

  // Reddedilenler: açık itiraz varsa ya da itiraz kararı süreden yeniyse beklenir.
  const rejectedIds = rows.filter((r) => r.status === 'rejected').map((r) => r.id)
  const waiting = new Set<string>()
  if (rejectedIds.length) {
    const { data: decisions } = await admin
      .from('moderation_decisions')
      .select('id, subject_id, moderation_appeals(status, resolved_at)')
      .eq('subject_type', 'tax_document')
      .in('subject_id', rejectedIds)
    for (const d of (decisions ?? []) as unknown as Array<{ subject_id: string; moderation_appeals: AppealLite | AppealLite[] | null }>) {
      const appeals = Array.isArray(d.moderation_appeals) ? d.moderation_appeals : d.moderation_appeals ? [d.moderation_appeals] : []
      if (appeals.some((a) => a.status === 'open' || (a.resolved_at && a.resolved_at > cutoff))) waiting.add(d.subject_id)
    }
  }

  let purged = 0
  for (const r of rows) {
    if (waiting.has(r.id)) continue
    if (r.status !== 'rejected' && r.reviewed_at && r.reviewed_at > cutoff) continue
    if (r.file_path) {
      const { error: removeError } = await admin.storage.from(TAX_DOCUMENTS_BUCKET).remove([r.file_path])
      if (removeError) {
        console.error('[tax] dosya silinemedi:', removeError.message)
        continue
      }
    }
    const { error: updateError } = await admin.from('tax_verifications').update({ file_purged_at: new Date().toISOString() }).eq('id', r.id)
    if (updateError) console.error('[tax] silme işareti:', updateError.message)
    else purged++
  }
  return { purged }
}

type AppealLite = { status: string; resolved_at: string | null }
