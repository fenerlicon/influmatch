'use server'

import { requireAdminPermission } from '@/lib/admin/access'
import { revalidatePath } from 'next/cache'
import { awardBadgesForUser } from '@/utils/badgeAwarding'
import { syncBlueTick } from '@/lib/badges/blue-tick'
import { loadLatestTaxVerifications } from '@/lib/verification/tax-verification'
import { formatReason, parseDecisionReason, recordDecision, type DecisionReasonInput } from '@/lib/moderation/moderation'
import { endFreeSubscriptions, grantSubscription } from '@/lib/payments/subscriptions'
import { notifyAccountDecision } from '@/lib/admin/account-decision'

// Kullanıcılar: hesap onayı / reddi, admin notu, Spotlight tanımı, kart verisi, hesap silme.
// Yetki: lib/admin/access.ts (requireAdminPermission); kimlikler lib/admin/permissions.ts. Eskiden app/admin/actions.ts.

export async function verifyUser(userId: string) {
  const auth = await requireAdminPermission('users')
  if ('error' in auth) return { error: auth.error }
  const { supabaseAdmin } = auth

  const { data: before } = await supabaseAdmin.from('users').select('role, verification_status').eq('id', userId).maybeSingle()
  if (!before) return { error: 'Kullanıcı bulunamadı.' }

  const { error } = await supabaseAdmin
    .from('users')
    .update({ verification_status: 'verified' })
    .eq('id', userId)

  if (error) {
    console.error('[verifyUser] Supabase error:', error)
    return { error: `Onaylama hatası: ${error.message}` }
  }

  if (before.verification_status !== 'verified') {
    await notifyAccountDecision(supabaseAdmin, userId, before.role as string | null, 'verified')
  }

  // Award badges for verification - with error handling
  try {
    await awardBadgesForUser(userId)
  } catch (badgeError) {
    console.error('[verifyUser] Badge awarding error:', badgeError)
    // Onay geçerli; rozet hatası yalnızca uyarı olarak döner. Sayfalar yine de tazelenir.
    revalidatePath('/admin')
    revalidatePath('/dashboard/influencer')
    revalidatePath('/dashboard/brand')
    return {
      success: true,
      warning: `Kullanıcı onaylandı ancak rozet verme hatası: ${badgeError instanceof Error ? badgeError.message : 'Bilinmeyen hata'}`
    }
  }

  revalidatePath('/admin')
  revalidatePath(`/dashboard/influencer/badges`)
  revalidatePath(`/dashboard/brand/badges`)
  revalidatePath(`/dashboard/influencer`)
  revalidatePath(`/dashboard/brand`)
  return { success: true }
}

// Ret nedeni zorunlu (2026-10-26): hazır kategori + açıklama ("Diğer"de zorunlu). Karar moderation_decisions'a yazılır,
// kullanıcı nedeni bildirimde ve giriş yaptığında ret ekranında görür, bir kez itiraz edebilir (lib/moderation/moderation.ts).
export async function rejectUser(userId: string, reasonInput?: DecisionReasonInput) {
  const parsedReason = parseDecisionReason('account', reasonInput)
  if (!parsedReason.ok) return { error: parsedReason.error }

  const auth = await requireAdminPermission('users')
  if ('error' in auth) return { error: auth.error }
  const { user, supabaseAdmin } = auth

  const { data: before } = await supabaseAdmin.from('users').select('role, verification_status').eq('id', userId).maybeSingle()
  if (!before) return { error: 'Kullanıcı bulunamadı.' }

  const { error } = await supabaseAdmin
    .from('users')
    .update({ verification_status: 'rejected' })
    .eq('id', userId)

  if (error) {
    console.error('[rejectUser] Supabase error:', error)
    return { error: `Reddetme hatası: ${error.message}` }
  }

  if (before.verification_status !== 'rejected') {
    await recordDecision(supabaseAdmin, { subjectType: 'account', subjectId: userId, userId, reason: parsedReason.reason, decidedBy: user.id })
    await notifyAccountDecision(supabaseAdmin, userId, before.role as string | null, 'rejected', formatReason(parsedReason.reason))
  }

  revalidatePath('/admin')
  return { success: true }
}

export async function updateAdminNotes(userId: string, notes: string) {
  const auth = await requireAdminPermission('users')
  if ('error' in auth) return { error: auth.error }
  const { supabaseAdmin } = auth

  const { error } = await supabaseAdmin
    .from('users')
    .update({ admin_notes: notes || null })
    .eq('id', userId)

  if (error) {
    return { error: `Not güncelleme hatası: ${error.message}` }
  }

  revalidatePath('/admin')
  return { success: true }
}

// Toggle spotlight for a user (admin only)
export async function toggleUserSpotlight(
  userId: string,
  spotlightActive: boolean,
  plan: 'ibasic' | 'ipro' | 'mbasic' | 'mpro' | null = null,
  durationMonths: number = 0
) {
  const auth = await requireAdminPermission('users')
  if ('error' in auth) return { error: auth.error }
  const { user, supabaseAdmin } = auth

  if (spotlightActive && !plan) {
    return { error: 'Spotlight aktifleştirmek için bir paket seçmelisiniz.' }
  }

  const { data: targetUser, error: fetchError } = await supabaseAdmin.from('users').select('id').eq('id', userId).maybeSingle()

  if (fetchError) {
    console.error('[toggleUserSpotlight] Target user fetch error:', fetchError)
    return { error: `Hedef kullanıcı bilgisi alınamadı: ${fetchError.message}` }
  }

  if (!targetUser) {
    console.error('[toggleUserSpotlight] Target user not found:', userId)
    return { error: `Kullanıcı bulunamadı (ID: ${userId}). Veritabanında bu ID ile bir kayıt olmayabilir.` }
  }

  // 2026-11-23: Spotlight abonelik kayıtlarından türetilir (lib/payments/subscriptions.ts). Admin tanımı "admin" kaynaklı kayıttır;
  // kapatmak yalnızca ücretsiz kaynakları (admin / 0₺ / ödül) bitirir, ücretli abonelik /admin/billing'den yönetilir.
  // Ödeme tabloları canlıda yoksa eski doğrudan yazım kullanılır.
  let handled = false
  let paidStillActive = false
  if (spotlightActive) {
    // Spotlight açılınca hesap onaylanır (önceki davranış).
    await supabaseAdmin.from('users').update({ verification_status: 'verified' }).eq('id', userId)
    let end: string | null = null
    if (durationMonths > 0) {
      const expiresAt = new Date()
      expiresAt.setMonth(expiresAt.getMonth() + durationMonths)
      end = expiresAt.toISOString()
    }
    const replaced = await endFreeSubscriptions(supabaseAdmin, userId, ['admin'])
    if (replaced.ok) {
      const granted = await grantSubscription(supabaseAdmin, {
        userId,
        plan: plan!,
        source: 'admin',
        end,
        note: `Admin: ${durationMonths > 0 ? `${durationMonths} ay` : 'süresiz'}`,
        createdBy: user.id,
      })
      if (granted.ok) handled = true
      else if (!granted.missingTable) return { error: `Spotlight açılamadı: ${granted.error}` }
    } else if (!replaced.missingTable) return { error: 'Spotlight açılamadı.' }
  } else {
    const ended = await endFreeSubscriptions(supabaseAdmin, userId)
    if (ended.ok) {
      handled = true
      const { data: after } = await supabaseAdmin.from('users').select('spotlight_active').eq('id', userId).maybeSingle()
      paidStillActive = !!after?.spotlight_active
    } else if (!ended.missingTable) return { error: 'Spotlight kapatılamadı.' }
  }

  if (!handled) {
    const updateData: Record<string, unknown> = { spotlight_active: spotlightActive }
    if (spotlightActive) {
      updateData.spotlight_plan = plan
      updateData.verification_status = 'verified'
      if (durationMonths > 0) {
        const expiresAt = new Date()
        expiresAt.setMonth(expiresAt.getMonth() + durationMonths)
        updateData.spotlight_expires_at = expiresAt.toISOString()
      }
    } else {
      updateData.spotlight_plan = null
      updateData.spotlight_expires_at = null
    }
    const { error } = await supabaseAdmin.from('users').update(updateData).eq('id', userId)
    if (error) {
      console.error('[toggleUserSpotlight] Supabase update error:', error)
      return { error: `Spotlight güncelleme hatası: ${error.message} (Kod: ${error.code})` }
    }
  }

  // Mavi tik Spotlight üyeliğine bağlı: açılınca kazanılabilir, kapanınca düşer.
  await syncBlueTick(userId, supabaseAdmin)

  revalidatePath('/admin')
  revalidatePath('/dashboard/influencer')
  revalidatePath('/dashboard/brand')
  revalidatePath('/spotlight') // Corrected from /vitrin
  revalidatePath('/discover')

  return {
    success: true,
    message: spotlightActive
      ? `Spotlight (${plan}, ${durationMonths > 0 ? `${durationMonths} ay` : 'süresiz'}) aktif edildi.`
      : paidStillActive
        ? 'Ücretsiz tanım kapatıldı; kullanıcının ücretli aboneliği sürdüğü için Spotlight açık (/admin/billing).'
        : 'Spotlight deaktif edildi.',
  }
}

/**
 * Admin paneli için tek bir kullanıcının kart verisini (hassas kolonlar dahil) döner.
 * Hassas kolonlar istemci rollerine kapalı olduğu için service role ile okunur.
 */
export async function getAdminUserCard(userId: string) {
  const auth = await requireAdminPermission('users')
  if ('error' in auth) return { error: auth.error }
  const { supabaseAdmin } = auth

  const { ADMIN_USER_SELECT } = await import('@/lib/account/user-columns')
  const { data, error } = await supabaseAdmin.from('users').select(ADMIN_USER_SELECT).eq('id', userId).maybeSingle()
  if (error || !data) return { error: 'Kullanıcı bulunamadı.' }

  const taxVerifications = data.role === 'brand' ? await loadLatestTaxVerifications(supabaseAdmin, [userId]) : {}
  return { user: { ...data, tax_verification: taxVerifications[userId] ?? null } }
}

// Delete a user completely (Admin only)
export async function deleteUser(userId: string) {
  const auth = await requireAdminPermission('users-delete')
  if ('error' in auth) return { error: auth.error }
  const { user, supabaseAdmin } = auth

  if (userId === user.id) {
    return { error: 'Kendi hesabınızı admin panelinden silemezsiniz.' }
  }

  try {
    const { data: target } = await supabaseAdmin.from('users').select('role').eq('id', userId).maybeSingle()
    if (target?.role === 'admin') {
      return { error: 'Admin hesapları panelden silinemez.' }
    }
    if (target?.role === 'staff') {
      return { error: 'Çalışan hesapları Çalışanlar bölümünden kaldırılır.' }
    }

    const { deleteAccountCompletely } = await import('@/lib/account/account-deletion')
    const result = await deleteAccountCompletely(supabaseAdmin, userId)
    if (!result.ok) {
      return { error: result.error }
    }
    if (!result.authDeleted) {
      console.warn('[deleteUser] Giriş kaydı silinemedi; kullanıcı kilitli bırakıldı:', userId)
    }

    revalidatePath('/admin')
    revalidatePath('/dashboard/influencer')
    revalidatePath('/dashboard/brand')

    return { success: true, message: 'Kullanıcı ve tüm verileri silindi.' }
  } catch (error: any) {
    console.error('[deleteUser] Exception:', error)
    return { error: error.message || 'Silme işlemi sırasında bir hata oluştu.' }
  }
}
