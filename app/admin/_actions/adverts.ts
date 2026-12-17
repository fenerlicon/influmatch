'use server'

import { requireAdminPermission } from '@/lib/admin/access'
import { storagePathFromPublicUrl } from '@/lib/account/account-deletion'
import { revalidatePath } from 'next/cache'
import { notifyUser } from '@/lib/notifications/notify'
import { adminNoticeLink, cleanRemovalReason } from '@/lib/moderation/admin-notices-shared'

// İlanlar: tüm ilanlar ve başvurular, ilan kaldırma.
// Yetki: lib/admin/access.ts (requireAdminPermission); kimlikler lib/admin/permissions.ts. Eskiden app/admin/actions.ts.

// Get all adverts for admin management
export async function getAllAdverts() {
  const auth = await requireAdminPermission('adverts')
  if ('error' in auth) return { error: auth.error }
  const { supabaseAdmin } = auth

  const { data: adverts, error } = await supabaseAdmin
    .from('advert_projects')
    .select('*, brand:brand_user_id(full_name, email, avatar_url, username)')
    .order('created_at', { ascending: false })

  if (error) {
    console.error('[getAllAdverts] Supabase error:', error)
    return { error: `İlanlar alınamadı: ${error.message}` }
  }

  return { success: true, adverts: adverts || [] }
}

// Delete any advert (Admin only)
// Kaldırma nedeni zorunlu (2026-10-19): marka bildirim + panele ilk girişte pencere (lib/moderation/admin-notices-shared.ts) alır,
// başvuran influencerlar site içi bildirim alır.
export async function deleteAdvertAdmin(advertId: string, reasonInput?: string) {
  const auth = await requireAdminPermission('adverts')
  if ('error' in auth) return { error: auth.error }
  const { supabaseAdmin } = auth

  const reason = cleanRemovalReason(reasonInput)
  if (!reason) return { error: 'Kaldırma nedenini yazın (markaya gösterilir).' }

  // Get hero image to delete from storage; marka ve başvuranlar bildirim için silmeden önce okunur.
  const { data: advert } = await supabaseAdmin
    .from('advert_projects')
    .select('hero_image, title, brand_id, brand_user_id')
    .eq('id', advertId)
    .maybeSingle()
  if (!advert) return { error: 'İlan bulunamadı.' }
  const { data: applicantRows } = await supabaseAdmin
    .from('advert_applications')
    .select('influencer_user_id')
    .eq('advert_id', advertId)
    .limit(1000)

  if (advert?.hero_image) {
    try {
      // Dosya yolu adresten çıkarılır (klasörlü yüklemelerde de doğru yolu siler).
      const stored = storagePathFromPublicUrl(advert.hero_image)
      if (stored?.bucket === 'advert-hero-images') {
        await supabaseAdmin.storage.from('advert-hero-images').remove([stored.path])
      }
    } catch (e) {
      console.warn('[deleteAdvertAdmin] Hero image deletion failed:', e)
    }
  }

  const { error } = await supabaseAdmin
    .from('advert_projects')
    .delete()
    .eq('id', advertId)

  if (error) {
    console.error('[deleteAdvertAdmin] Supabase error:', error)
    return { error: `İlan silme hatası: ${error.message}` }
  }

  const brandId = (advert.brand_user_id ?? advert.brand_id) as string | null
  const title = String(advert.title ?? 'İlan').slice(0, 120)
  if (brandId) {
    await notifyUser(
      {
        userId: brandId,
        event: 'advert_removed',
        title: 'İlanın kaldırıldı',
        message: `"${title}" ilanın Influmatch ekibi tarafından kaldırıldı. Neden: ${reason}`,
        link: adminNoticeLink('ilan-kaldirildi'),
        type: 'warning',
      },
      supabaseAdmin,
    )
  }
  const applicants = Array.from(new Set(((applicantRows ?? []) as Array<{ influencer_user_id: string }>).map((r) => r.influencer_user_id)))
  for (const applicantId of applicants) {
    await notifyUser(
      {
        userId: applicantId,
        event: 'application_status',
        title: 'Başvurduğun ilan kaldırıldı',
        message: `"${title}" ilanı yayından kaldırıldı; başvurun da kapandı.`,
        link: '/dashboard/influencer/advert',
        type: 'info',
      },
      supabaseAdmin,
    )
  }

  revalidatePath('/admin')
  return { success: true, message: 'İlan başarıyla silindi.' }
}

export async function getAllApplications() {
  const auth = await requireAdminPermission('adverts')
  if ('error' in auth) return { error: auth.error }
  const { supabaseAdmin } = auth

  const { data, error } = await supabaseAdmin
    .from('advert_applications')
    .select(`
      *,
      influencer:influencer_user_id (id, full_name, email, username),
      advert:advert_id (id, title, brand_user_id)
    `)
    .order('created_at', { ascending: false })

  if (error) return { error: error.message }
  return { success: true, applications: data }
}
