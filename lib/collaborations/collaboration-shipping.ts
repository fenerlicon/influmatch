// Barter teslimat adresi (2026-11-24, kullanıcı kararı). Influencer barter iş birliğinde adresini girer; marka adresi yalnızca
// anlaşma özeti iki tarafça onaylandıktan sonra görür. 2026-12-07 (hukuk görüşü, SYSTEM_MAP 14.8-S1): marka erişimi yalnızca iş birliği
// aktifken (agreed / in_progress / published) ve marka ürünü "gönderildi" işaretleyene kadar sürer; adres e-posta / bildirim metnine girmez. Tablo `collaboration_shipping` istemcilere kapalı; okuma / yazma burada
// service role ile, taraf + kural kontrolünden sonra. Web aksiyonu ve mobil uç (/api/mobile/collaborations/[id]/shipping) ortak.
// Kural 1: adres hiçbir dış servise gönderilmez.
//
// BU DOSYA KASITLI OLARAK 'use server' DEĞİLDİR: istemciden çağrılamamalıdır.

import type { SupabaseClient } from '@supabase/supabase-js'
import { createSupabaseAdminClient } from '@/utils/supabase/admin'
import { displayNameOf, notifyUser } from '@/lib/notifications/notify'
import { isMissingTableError } from '@/lib/account/consent'
import { normalizePhone } from '@/lib/account/phone-shared'
import { SHIPPING_LIMITS, SHIPPING_RETENTION_DAYS, shippingInfluencerNote, type ShippingAddress, type ShippingView } from '@/lib/collaborations/collaboration-shipping-shared'

const COLUMNS = 'recipient_name, phone, address_line, district, city, postal_code, note'
const COLUMNS_WITH_SHIPPED = `${COLUMNS}, shipped_at, save_for_reuse`
const ACTIVE_STATUSES = ['agreed', 'in_progress', 'published']

interface CollabLite {
  id: string
  brand_id: string
  influencer_id: string
  title: string
  status: string
}

interface AgreementLite {
  payment_type: string
  brand_confirmed_at: string | null
  influencer_confirmed_at: string | null
}

const clean = (raw: unknown, max: number) => (typeof raw === 'string' ? raw.replace(/\s+/g, ' ').trim().slice(0, max) : '')

export function validateShipping(input: Record<string, unknown> | null | undefined): { value: ShippingAddress } | { error: string } {
  const i = input ?? {}
  const recipient = clean(i.recipient_name, SHIPPING_LIMITS.recipientMax)
  if (recipient.length < 2) return { error: 'Alıcı adını girin.' }
  const phone = normalizePhone(i.phone)
  if ('error' in phone) return { error: phone.error }
  const address = clean(i.address_line, SHIPPING_LIMITS.addressMax)
  if (address.length < 5) return { error: 'Açık adresi girin (mahalle, cadde / sokak, no, daire).' }
  const district = clean(i.district, SHIPPING_LIMITS.districtMax)
  if (district.length < 2) return { error: 'İlçeyi girin.' }
  const city = clean(i.city, SHIPPING_LIMITS.cityMax)
  if (city.length < 2) return { error: 'İli girin.' }
  const postal = clean(i.postal_code, 5)
  if (postal && !/^\d{5}$/.test(postal)) return { error: 'Posta kodu 5 haneli olmalı.' }
  const note = clean(i.note, SHIPPING_LIMITS.noteMax)
  return {
    value: { recipient_name: recipient, phone: phone.phone, address_line: address, district, city, postal_code: postal || null, note: note || null },
  }
}

type ShippingRow = ShippingAddress & { shipped_at?: string | null }

const pickAddress = (row: ShippingRow): ShippingAddress => ({
  recipient_name: row.recipient_name,
  phone: row.phone,
  address_line: row.address_line,
  district: row.district,
  city: row.city,
  postal_code: row.postal_code,
  note: row.note,
})

/** Marka adresi görebilir mi (saf kural; testlerde de kullanılır). */
export function brandCanSeeAddress(status: string, agreement: AgreementLite | null, shippedAt: string | null | undefined): boolean {
  if (!agreement || agreement.payment_type !== 'barter') return false
  if (!agreement.brand_confirmed_at || !agreement.influencer_confirmed_at) return false
  if (!ACTIVE_STATUSES.includes(status)) return false
  return !shippedAt
}

/** Workspace görünümü (taraf kontrolü çağıranda yapılmış olmalı). Taraf olmayan için her zaman null. */
export async function shippingViewFor(
  collab: Pick<CollabLite, 'id' | 'brand_id' | 'influencer_id' | 'status'> & { title?: string | null },
  viewerId: string,
  agreement: AgreementLite | null,
  admin: SupabaseClient | null = createSupabaseAdminClient(),
): Promise<ShippingView | null> {
  if (!admin || !agreement || agreement.payment_type !== 'barter') return null
  const isBrand = collab.brand_id === viewerId
  if (!isBrand && collab.influencer_id !== viewerId) return null
  const confirmed = !!agreement.brand_confirmed_at && !!agreement.influencer_confirmed_at
  if (isBrand && !confirmed) return { needed: true, address: null, suggested: false, canEdit: false, lockedForBrand: true }

  const { data, error } = await admin.from('collaboration_shipping').select(COLUMNS_WITH_SHIPPED).eq('collaboration_id', collab.id).maybeSingle()
  if (error) {
    if (!isMissingTableError(error)) console.error('[shipping] okunamadı:', error.message)
    return null
  }
  const row = (data as (ShippingRow & { save_for_reuse?: boolean | null }) | null) ?? null
  const shippedAt = row?.shipped_at ?? null

  if (isBrand) {
    // Erişim kapalıysa adres sunucudan hiç dönmez (yalnızca ekranda gizlemek yetmez).
    if (!brandCanSeeAddress(collab.status, agreement, shippedAt)) {
      return { needed: true, address: null, suggested: false, canEdit: false, lockedForBrand: false, closedForBrand: true, shippedAt }
    }
    return { needed: true, address: row ? pickAddress(row) : null, suggested: false, canEdit: false, lockedForBrand: false, shippedAt: null, canMarkShipped: !!row }
  }

  const canEdit = ACTIVE_STATUSES.includes(collab.status)
  const note = shippingInfluencerNote(await displayNameOf(admin, collab.brand_id))
  if (row) return { needed: true, address: pickAddress(row), suggested: false, canEdit, lockedForBrand: false, shippedAt, note, saveForReuse: !!row.save_for_reuse }
  // Öneri: influencer'ın "sonraki iş birliklerim için kaydet" dediği en son adres (14.8-S11; kaydetmeden markaya görünmez).
  const { data: last } = await admin
    .from('collaboration_shipping')
    .select(COLUMNS)
    .eq('influencer_id', viewerId)
    .eq('save_for_reuse', true)
    .order('updated_at', { ascending: false })
    .limit(1)
    .maybeSingle()
  return { needed: true, address: last ? pickAddress(last as ShippingRow) : null, suggested: !!last, canEdit, lockedForBrand: false, shippedAt: null, note, saveForReuse: !!last }
}

/** Marka ürünü gönderdi olarak işaretler; adres markaya kapanır, influencer'a bildirim (adres içermez). */
export async function markShippedAs(userId: string, collaborationId: string): Promise<{ success: true; message: string } | { success?: undefined; error: string }> {
  const admin = createSupabaseAdminClient()
  if (!admin) return { error: 'Sistem yapılandırma hatası.' }
  if (!/^[0-9a-f-]{36}$/i.test(collaborationId)) return { error: 'İş birliği bulunamadı.' }
  const { data: collab } = await admin.from('collaborations').select('id, brand_id, influencer_id, title, status').eq('id', collaborationId).maybeSingle()
  const c = collab as CollabLite | null
  if (!c || (c.brand_id !== userId && c.influencer_id !== userId)) return { error: 'İş birliği bulunamadı.' }
  if (c.brand_id !== userId) return { error: 'Gönderimi yalnızca marka işaretler.' }
  const { data: agreement } = await admin
    .from('collaboration_agreements')
    .select('payment_type, brand_confirmed_at, influencer_confirmed_at')
    .eq('collaboration_id', c.id)
    .maybeSingle()
  const { data: row } = await admin.from('collaboration_shipping').select('shipped_at').eq('collaboration_id', c.id).maybeSingle()
  if (!row) return { error: 'Influencer henüz teslimat adresini eklemedi.' }
  if (!brandCanSeeAddress(c.status, agreement as AgreementLite | null, (row as { shipped_at: string | null }).shipped_at)) {
    return { error: 'Bu iş birliğinde gönderim zaten kapalı.' }
  }
  const now = new Date().toISOString()
  const { error } = await admin.from('collaboration_shipping').update({ shipped_at: now }).eq('collaboration_id', c.id).is('shipped_at', null)
  if (error) {
    console.error('[shipping] gönderim işaretlenemedi:', error.message)
    return { error: 'Kaydedilemedi. Lütfen tekrar deneyin.' }
  }
  const name = await displayNameOf(admin, userId)
  await notifyUser(
    {
      userId: c.influencer_id,
      event: 'collab_shipping',
      title: 'Ürün gönderildi',
      message: `${name}, "${c.title}" iş birliğindeki ürünü gönderdi olarak işaretledi. Teslimat adresin artık markaya görünmüyor.`,
      link: `/dashboard/collaborations/${c.id}`,
    },
    admin,
  )
  return { success: true, message: 'Gönderildi olarak işaretlendi; adres artık size görünmüyor.' }
}

/** Influencer adresini kaydeder / günceller. Anlaşma onaylıysa markaya bildirim gider. */
export async function saveShippingAs(userId: string, collaborationId: string, input: unknown): Promise<{ success: true; message: string } | { success?: undefined; error: string }> {
  const admin = createSupabaseAdminClient()
  if (!admin) return { error: 'Sistem yapılandırma hatası.' }
  if (!/^[0-9a-f-]{36}$/i.test(collaborationId)) return { error: 'İş birliği bulunamadı.' }
  const { data: collab } = await admin.from('collaborations').select('id, brand_id, influencer_id, title, status').eq('id', collaborationId).maybeSingle()
  const c = collab as CollabLite | null
  if (!c || (c.brand_id !== userId && c.influencer_id !== userId)) return { error: 'İş birliği bulunamadı.' }
  if (c.influencer_id !== userId) return { error: 'Teslimat adresini yalnızca influencer girer.' }
  if (!ACTIVE_STATUSES.includes(c.status)) return { error: 'Bu iş birliğinde adres artık değiştirilemez.' }
  const { data: agreement } = await admin
    .from('collaboration_agreements')
    .select('payment_type, brand_confirmed_at, influencer_confirmed_at')
    .eq('collaboration_id', c.id)
    .maybeSingle()
  const a = agreement as AgreementLite | null
  if (!a || a.payment_type !== 'barter') return { error: 'Teslimat adresi yalnızca barter iş birliklerinde istenir.' }

  const checked = validateShipping(input as Record<string, unknown>)
  if ('error' in checked) return { error: checked.error }
  // Açık seçim (14.8-S11): yalnızca kutu işaretliyse sonraki iş birlikleri için saklanır; varsayılan hayır.
  const saveForReuse = !!input && typeof input === 'object' && (input as Record<string, unknown>).save_for_reuse === true
  const now = new Date().toISOString()
  const { error } = await admin
    .from('collaboration_shipping')
    // Yeniden kaydetmek yeni bir gönderim demektir: "gönderildi" işareti sıfırlanır, adres markaya yeniden açılır.
    .upsert({ collaboration_id: c.id, influencer_id: userId, ...checked.value, save_for_reuse: saveForReuse, shipped_at: null, updated_at: now }, { onConflict: 'collaboration_id' })
  if (error) {
    console.error('[shipping] kaydedilemedi:', error.message)
    return { error: 'Adres kaydedilemedi. Lütfen tekrar deneyin.' }
  }
  if (a.brand_confirmed_at && a.influencer_confirmed_at) {
    const name = await displayNameOf(admin, userId)
    await notifyUser(
      {
        userId: c.brand_id,
        event: 'collab_shipping',
        title: 'Teslimat adresi eklendi',
        message: `${name}, "${c.title}" iş birliği için ürünün gönderileceği adresi ekledi.`,
        link: `/dashboard/collaborations/${c.id}`,
      },
      admin,
    )
  }
  return { success: true, message: 'Teslimat adresi kaydedildi.' }
}

/**
 * Influencer kayıtlı teslimat adreslerini siler (2026-12-07 sahip kararı: isteyen kendi verisini silebilir).
 * Gönderimi süren iş birliğinin (aktif ve henüz "gönderildi" işaretlenmemiş) adresi kalır; diğerleri silinir.
 * Silinen adres sonraki iş birliklerinde öneri olarak da gelmez.
 */
export async function deleteSavedShippingAs(userId: string): Promise<{ success: true; deleted: number; kept: number } | { success: false; error: string }> {
  const admin = createSupabaseAdminClient()
  if (!admin) return { success: false, error: 'Sistem yapılandırma hatası.' }
  const { data, error } = await admin.from('collaboration_shipping').select('collaboration_id, shipped_at, collaborations(status)').eq('influencer_id', userId)
  if (error) {
    if (isMissingTableError(error)) return { success: true, deleted: 0, kept: 0 }
    console.error('[shipping] liste okunamadı:', error.message)
    return { success: false, error: 'Adresler silinemedi. Lütfen tekrar deneyin.' }
  }
  const rows = (data ?? []) as unknown as Array<{ collaboration_id: string; shipped_at: string | null; collaborations: { status: string } | { status: string }[] | null }>
  const statusOf = (r: (typeof rows)[number]) => (Array.isArray(r.collaborations) ? r.collaborations[0]?.status : r.collaborations?.status) ?? ''
  const removable = rows.filter((r) => r.shipped_at || !ACTIVE_STATUSES.includes(statusOf(r))).map((r) => r.collaboration_id)
  if (removable.length) {
    const { error: delError } = await admin.from('collaboration_shipping').delete().eq('influencer_id', userId).in('collaboration_id', removable)
    if (delError) {
      console.error('[shipping] silinemedi:', delError.message)
      return { success: false, error: 'Adresler silinemedi. Lütfen tekrar deneyin.' }
    }
  }
  // Kalan (gönderimi süren) adresler artık öneri olmaz ve gönderimden 30 gün sonra silinir.
  if (rows.length > removable.length) {
    await admin.from('collaboration_shipping').update({ save_for_reuse: false }).eq('influencer_id', userId)
  }
  return { success: true, deleted: removable.length, kept: rows.length - removable.length }
}

/**
 * Saklama süresi (14.8-S11): "sonraki iş birliklerim için kaydet" işaretlenmemiş adres, ürün gönderildikten ya da iş birliği
 * tamamlandıktan / iptal edildikten SHIPPING_RETENTION_DAYS gün sonra silinir. Saatlik görev çağırır.
 */
export async function purgeExpiredShipping(admin: SupabaseClient, opts: { limit?: number } = {}): Promise<{ deleted: number }> {
  const cutoff = new Date(Date.now() - SHIPPING_RETENTION_DAYS * 86_400_000).toISOString()
  const limit = opts.limit ?? 200
  const { data, error } = await admin
    .from('collaboration_shipping')
    .select('collaboration_id, shipped_at, collaborations(status, completed_at, cancelled_at)')
    .eq('save_for_reuse', false)
    .limit(limit * 5)
  if (error) {
    if (!isMissingTableError(error)) console.error('[shipping] saklama taraması:', error.message)
    return { deleted: 0 }
  }
  type Row = { collaboration_id: string; shipped_at: string | null; collaborations: CollabDates | CollabDates[] | null }
  type CollabDates = { status: string; completed_at: string | null; cancelled_at: string | null }
  const expired = ((data ?? []) as unknown as Row[])
    .filter((r) => {
      const c = Array.isArray(r.collaborations) ? r.collaborations[0] : r.collaborations
      if (!c) return true // iş birliği silinmiş: adresin dayanağı kalmadı
      if (r.shipped_at && r.shipped_at < cutoff) return true
      const closedAt = c.status === 'completed' ? c.completed_at : c.status === 'cancelled' ? c.cancelled_at : null
      return !!closedAt && closedAt < cutoff
    })
    .slice(0, limit)
    .map((r) => r.collaboration_id)
  if (!expired.length) return { deleted: 0 }
  const { error: delError } = await admin.from('collaboration_shipping').delete().in('collaboration_id', expired).eq('save_for_reuse', false)
  if (delError) {
    console.error('[shipping] saklama silme:', delError.message)
    return { deleted: 0 }
  }
  return { deleted: expired.length }
}

export function deletedShippingMessage(r: { deleted: number; kept: number }): string {
  const base = r.deleted ? `${r.deleted} kayıtlı adres silindi.` : 'Silinecek kayıtlı adres yok.'
  return r.kept ? `${base} Gönderimi süren ${r.kept} iş birliğinin adresi, ürün gönderilene kadar kalır.` : base
}
