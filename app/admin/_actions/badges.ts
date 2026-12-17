'use server'

import { requireAdminPermission } from '@/lib/admin/access'
import { revalidatePath } from 'next/cache'
import { syncBlueTick, sweepBlueTicks, type BlueTickOverride } from '@/lib/badges/blue-tick'
import { grantOfficialBusiness } from '@/lib/verification/tax-verification'
import { evaluateOfficialBusiness, syncOfficialBusiness } from '@/lib/badges/official-business'

// Rozetler: elle rozet, mavi tik istisnası, sarı tik (vergi onayı), mavi tik sıfırlama.
// Yetki: lib/admin/access.ts (requireAdminPermission); kimlikler lib/admin/permissions.ts. Eskiden app/admin/actions.ts.

type AdminActionResult =
  | { success: true; message: string; error?: undefined }
  | { error: string; success?: undefined; message?: undefined }

// Manual badge awarding for specific badge ID
export async function manuallyAwardSpecificBadge(userId: string, badgeId: string) {
  const auth = await requireAdminPermission('users')
  if ('error' in auth) return { error: auth.error }
  const { supabaseAdmin } = auth

  if (!badgeId || badgeId.trim() === '') {
    return { error: 'Rozet ID\'si gereklidir.' }
  }

  // Mavi tik kurala bağlı; elle verilmesi kalıcı istisna olarak kaydedilir (yoksa saatlik görev geri alır).
  if (badgeId.trim() === 'verified-account') {
    return setBlueTickOverride(userId, 'granted')
  }

  try {
    // Use SQL function to award badge
    const { error: rpcError } = await supabaseAdmin.rpc('award_user_badge', {
      target_user_id: userId,
      badge_id_to_award: badgeId.trim(),
    })

    if (rpcError) {
      console.error('[manuallyAwardSpecificBadge] RPC error:', rpcError)
      return { error: `Rozet verme hatası: ${rpcError.message}` }
    }

    revalidatePath('/admin')
    revalidatePath(`/dashboard/influencer/badges`)
    revalidatePath(`/dashboard/brand/badges`)

    return { success: true, message: `Rozet "${badgeId}" başarıyla verildi.` }
  } catch (error: any) {
    console.error('[manuallyAwardSpecificBadge] Error:', error)
    return { error: error.message || 'Rozet verme hatası.' }
  }
}

// Reset all "verified-account" badges (Danger Zone)
export async function resetVerifiedBadges() {
  const auth = await requireAdminPermission('users')
  if ('error' in auth) return { error: auth.error }
  const { supabaseAdmin } = auth

  const adminClient = supabaseAdmin
  if (!adminClient) {
    return { error: 'Sistem yapılandırma hatası: SUPABASE_SERVICE_ROLE_KEY eksik.' }
  }

  try {
    const { error, count } = await adminClient
      .from('user_badges')
      .delete({ count: 'exact' })
      .eq('badge_id', 'verified-account')

    if (error) {
      throw error
    }

    // Silinen tikler vitrinden de kalkar; ardından yeni kurala (Spotlight + performans + güven)
    // uyan kullanıcılar ve admin istisnaları tekrar tik alır.
    const summary = await sweepBlueTicks(adminClient)

    revalidatePath('/admin')
    revalidatePath(`/dashboard/influencer/badges`)
    revalidatePath(`/dashboard/brand/badges`)
    return {
      success: true,
      message: `${count ?? 'Bilinmeyen sayıda'} mavi tik silindi; yeni kurala göre ${summary.granted} kullanıcıya tekrar verildi.`,
    }
  } catch (error: any) {
    console.error('[resetVerifiedBadges] Error:', error)
    return { error: error.message || 'Sıfırlama işlemi sırasında hata oluştu.' }
  }
}

// Mavi tik istisnası (admin): 'granted' kurala bakmadan verir, 'revoked' hiç vermez, null otomatik kurala döner.
export async function setBlueTickOverride(userId: string, override: BlueTickOverride): Promise<AdminActionResult> {
  const auth = await requireAdminPermission('users')
  if ('error' in auth) return { error: auth.error }
  const { supabaseAdmin } = auth

  if (override !== null && override !== 'granted' && override !== 'revoked') {
    return { error: 'Geçersiz işlem.' }
  }

  const { error } = await supabaseAdmin.from('users').update({ blue_tick_override: override }).eq('id', userId)
  if (error) {
    console.error('[setBlueTickOverride] Error:', error)
    return { error: `Mavi tik güncellenemedi: ${error.message}` }
  }

  await syncBlueTick(userId, supabaseAdmin)

  revalidatePath('/admin')
  revalidatePath('/dashboard/influencer/badges')
  revalidatePath('/dashboard/messages')

  const messages = {
    granted: 'Mavi tik elle verildi (otomatik kuraldan bağımsız, siz kaldırana kadar kalır).',
    revoked: 'Mavi tik elle kaldırıldı (kural sağlansa bile verilmez).',
    auto: 'Mavi tik otomatik kurala döndürüldü.',
  }
  return { success: true, message: messages[override ?? 'auto'] }
}

// Toggle "verified-account" (Blue Tick) or "official-business" (Gold Tick) badge based on role
export async function toggleBlueTick(userId: string) {
  const auth = await requireAdminPermission('users')
  if ('error' in auth) return { error: auth.error }
  const { supabaseAdmin } = auth

  try {
    // Get target user role to determine which badge to toggle
    const { data: targetUser } = await supabaseAdmin
      .from('users')
      .select('role')
      .eq('id', userId)
      .single()

    if (!targetUser) {
      return { error: 'Kullanıcı bulunamadı.' }
    }

    // Mavi tik kurala bağlı (Spotlight + performans + güven). Admin düğmesi rozeti doğrudan
    // değiştirmek yerine kalıcı istisna tanımlar; aksi halde saatlik görev kararı geri alırdı.
    if (targetUser.role !== 'brand') {
      const { data: blueTick } = await supabaseAdmin
        .from('user_badges')
        .select('id')
        .eq('user_id', userId)
        .eq('badge_id', 'verified-account')
        .maybeSingle()
      const result = await setBlueTickOverride(userId, blueTick ? 'revoked' : 'granted')
      if (result.error) return { error: result.error }
      return { success: true, message: result.message, action: blueTick ? 'removed' : 'added' }
    }

    // Sarı tik kurala bağlı (vergi onayı + doğrulanmış kurumsal e-posta). Admin düğmesi vergi onayını
    // verir / geri alır; rozet lib/badges/official-business.ts kuralıyla eşitlenir.

    const { data: brand } = await supabaseAdmin
      .from('users')
      .select('tax_id_verified, corporate_email, corporate_email_verified_at, social_links')
      .eq('id', userId)
      .single()
    const state = evaluateOfficialBusiness(brand ?? { tax_id_verified: false, corporate_email: null, corporate_email_verified_at: null, social_links: null })
    const { data: existingBadge } = await supabaseAdmin
      .from('user_badges')
      .select('id')
      .eq('user_id', userId)
      .eq('badge_id', 'official-business')
      .maybeSingle()

    let action = ''
    let message = ''

    if (existingBadge) {
      const { error: revokeError } = await supabaseAdmin.from('users').update({ tax_id_verified: false }).eq('id', userId)
      if (revokeError) throw revokeError
      await syncOfficialBusiness(supabaseAdmin, userId)
      action = 'removed'
      message = 'Sarı tik kaldırıldı (vergi onayı geri alındı).'
    } else {
      if (!state.corporateEmailVerified || !state.domainMatches) {
        return { error: 'Sarı tik için markanın şirket alan adına ait kurumsal e-postasını doğrulaması gerekiyor.' }
      }
      await grantOfficialBusiness(supabaseAdmin, userId)
      action = 'added'
      message = 'Vergi numarası onaylandı ve sarı tik verildi.'
    }

    revalidatePath('/admin')
    revalidatePath(`/dashboard/influencer/badges`)
    revalidatePath(`/dashboard/brand/badges`)
    revalidatePath('/dashboard/messages') // Revalidate messages as well

    return { success: true, message, action }
  } catch (error: any) {
    console.error('[toggleBlueTick] Error:', error)
    return { error: error.message || 'İşlem sırasında bir hata oluştu.' }
  }
}
