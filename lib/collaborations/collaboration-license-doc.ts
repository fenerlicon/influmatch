// İmzalı lisans belgesi (avukat 3. tur S2 "DEĞİŞTİRİN", SYSTEM_MAP 14.9-N5). BU DOSYA 'use server' DEĞİLDİR; yalnızca sunucu.
// Anlaşma özetinde markaya kullanım izni (marka mecrası, ücretli reklam ya da üçüncü kişi) seçildiyse taraflardan biri imzalı lisans
// belgesini (PDF) yükler. Belge yüklenmeden ya da anlaşma sürümü değiştikten sonra yenilenmeden arayüz "marka içeriği kullanamaz" der.
// Kova `license-documents` ve tablo `collaboration_license_documents` istemcilere kapalı; erişim yalnızca taraflara, sunucudan.

import { randomUUID } from 'crypto'
import { createSupabaseAdminClient } from '@/utils/supabase/admin'
import { licenseNeedsDuration, normalizeLicenseTerms, type LicenseDocStatus } from '@/lib/collaborations/collaboration-workspace-shared'

export const LICENSE_DOC_BUCKET = 'license-documents'

type Result<T> = ({ success: true } & T) | { success: false; error: string }

async function loadContext(userId: string, collaborationId: unknown) {
  if (typeof collaborationId !== 'string' || !/^[0-9a-f-]{36}$/i.test(collaborationId)) return null
  const admin = createSupabaseAdminClient()
  if (!admin) return null
  const { data: collab } = await admin.from('collaborations').select('id, brand_id, influencer_id').eq('id', collaborationId).maybeSingle()
  if (!collab || (collab.brand_id !== userId && collab.influencer_id !== userId)) return null
  const { data: agreement } = await admin
    .from('collaboration_agreements')
    .select('version, license_terms, brand_confirmed_at, influencer_confirmed_at')
    .eq('collaboration_id', collaborationId)
    .maybeSingle()
  const { data: doc } = await admin
    .from('collaboration_license_documents')
    .select('path, agreement_version, uploaded_at')
    .eq('collaboration_id', collaborationId)
    .maybeSingle()
  return { admin, collab, agreement, doc }
}

function statusOf(ctx: NonNullable<Awaited<ReturnType<typeof loadContext>>>): LicenseDocStatus {
  const raw = ctx.agreement?.license_terms
  const terms = raw ? normalizeLicenseTerms(raw) : null
  const required = !!terms && 'value' in terms && licenseNeedsDuration(terms.value)
  const version = (ctx.agreement?.version as number | undefined) ?? null
  return {
    required,
    uploadedAt: (ctx.doc?.uploaded_at as string | undefined) ?? null,
    current: !!ctx.doc && version !== null && ctx.doc.agreement_version === version,
  }
}

export async function licenseDocStatusAs(userId: string, collaborationId: unknown): Promise<Result<{ status: LicenseDocStatus }>> {
  const ctx = await loadContext(userId, collaborationId)
  if (!ctx) return { success: false, error: 'İş birliği bulunamadı.' }
  return { success: true, status: statusOf(ctx) }
}

export async function licenseDocUploadUrlAs(userId: string, collaborationId: unknown): Promise<Result<{ path: string; token: string; bucket: string }>> {
  const ctx = await loadContext(userId, collaborationId)
  if (!ctx) return { success: false, error: 'İş birliği bulunamadı.' }
  if (!statusOf(ctx).required) return { success: false, error: 'Bu anlaşmada markaya kullanım izni seçilmedi.' }
  const path = `${ctx.collab.id}/${userId}/${randomUUID()}.pdf`
  const { data, error } = await ctx.admin.storage.from(LICENSE_DOC_BUCKET).createSignedUploadUrl(path)
  if (error || !data) return { success: false, error: 'Yükleme bağlantısı oluşturulamadı.' }
  return { success: true, path, token: data.token, bucket: LICENSE_DOC_BUCKET }
}

export async function confirmLicenseDocAs(userId: string, collaborationId: unknown, path: unknown): Promise<Result<{ status: LicenseDocStatus }>> {
  const ctx = await loadContext(userId, collaborationId)
  if (!ctx) return { success: false, error: 'İş birliği bulunamadı.' }
  if (!statusOf(ctx).required || !ctx.agreement) return { success: false, error: 'Bu anlaşmada markaya kullanım izni seçilmedi.' }
  const prefix = `${ctx.collab.id}/${userId}/`
  if (typeof path !== 'string' || !path.startsWith(prefix) || !/^[0-9a-f-]{36}\.pdf$/i.test(path.slice(prefix.length))) {
    return { success: false, error: 'Geçersiz dosya.' }
  }
  const { data: found } = await ctx.admin.storage.from(LICENSE_DOC_BUCKET).list(prefix.slice(0, -1), { search: path.slice(prefix.length), limit: 1 })
  if (!found?.length) return { success: false, error: 'Dosya bulunamadı; yeniden yükleyin.' }
  const previous = ctx.doc?.path as string | undefined
  const { error } = await ctx.admin.from('collaboration_license_documents').upsert(
    { collaboration_id: ctx.collab.id, path, agreement_version: ctx.agreement.version, uploaded_by: userId, uploaded_at: new Date().toISOString() },
    { onConflict: 'collaboration_id' },
  )
  if (error) return { success: false, error: 'Kaydedilemedi.' }
  if (previous && previous !== path) await ctx.admin.storage.from(LICENSE_DOC_BUCKET).remove([previous])
  const next = await loadContext(userId, collaborationId)
  return { success: true, status: next ? statusOf(next) : statusOf(ctx) }
}

export async function licenseDocUrlAs(userId: string, collaborationId: unknown): Promise<Result<{ url: string }>> {
  const ctx = await loadContext(userId, collaborationId)
  if (!ctx?.doc) return { success: false, error: 'Belge yok.' }
  const { data, error } = await ctx.admin.storage.from(LICENSE_DOC_BUCKET).createSignedUrl(ctx.doc.path as string, 600)
  if (error || !data) return { success: false, error: 'Belge açılamadı.' }
  return { success: true, url: data.signedUrl }
}

/** Web ve mobil uçları aynı gövdeyi kullanır: { action: 'status' | 'upload-url' | 'confirm' | 'view', path? }. */
export async function handleLicenseDocAction(userId: string, collaborationId: string, body: { action?: unknown; path?: unknown } | null) {
  switch (body?.action) {
    case 'status':
      return licenseDocStatusAs(userId, collaborationId)
    case 'upload-url':
      return licenseDocUploadUrlAs(userId, collaborationId)
    case 'confirm':
      return confirmLicenseDocAs(userId, collaborationId, body.path)
    case 'view':
      return licenseDocUrlAs(userId, collaborationId)
    default:
      return { success: false as const, error: 'Geçersiz istek.' }
  }
}
