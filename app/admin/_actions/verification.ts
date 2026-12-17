'use server'

import { requireAdminPermission } from '@/lib/admin/access'
import { revalidatePath } from 'next/cache'
import { validateTaxNumber } from '@/lib/verification/tax-id'
import { grantOfficialBusiness } from '@/lib/verification/tax-verification'
import { notifyUser } from '@/lib/notifications/notify'
import { formatReason, moderationLink, parseDecisionReason, recordDecision, type DecisionReasonInput } from '@/lib/moderation/moderation'

// Doğrulama: vergi numarası onayı, vergi levhası reddi, e-posta doğrulama (yeniden gönder / elle onayla).
// Yetki: lib/admin/access.ts (requireAdminPermission); kimlikler lib/admin/permissions.ts. Eskiden app/admin/actions.ts.

// Verify tax ID for a brand (admin only)
export async function verifyTaxId(userId: string) {
  const auth = await requireAdminPermission('users')
  if ('error' in auth) return { error: auth.error }
  const { user, supabaseAdmin } = auth

  // Check if user has tax_id
  const taxAdminClient = supabaseAdmin
  if (!taxAdminClient) {
    return { error: 'Sistem yapılandırma hatası.' }
  }
  const { data: userProfile } = await taxAdminClient
    .from('users')
    .select('tax_id, role')
    .eq('id', userId)
    .maybeSingle()

  if (!userProfile) {
    return { error: 'Kullanıcı bulunamadı.' }
  }

  if (!userProfile.tax_id) {
    return { error: 'Bu kullanıcının vergi numarası bulunmuyor.' }
  }

  if (!validateTaxNumber(userProfile.tax_id).isValid) {
    return { error: 'Bu vergi numarası algoritma kontrolünden geçmiyor (geçersiz numara). Markadan düzeltmesini isteyin.' }
  }

  if (userProfile.role !== 'brand') {
    return { error: 'Bu işlem sadece markalar için geçerlidir.' }
  }

  let badgeChange: 'granted' | 'revoked' | null = null
  try {
    badgeChange = await grantOfficialBusiness(supabaseAdmin, userId)
  } catch (grantError) {
    console.error('[verifyTaxId] Error:', grantError)
    return { error: grantError instanceof Error ? grantError.message : 'Vergi numarası onaylanamadı.' }
  }

  // İncelemede bekleyen vergi levhası doğrulaması varsa admin onayı olarak kapatılır.
  await supabaseAdmin
    .from('tax_verifications')
    .update({ status: 'approved', reviewed_by: user.id, reviewed_at: new Date().toISOString(), updated_at: new Date().toISOString() })
    .eq('user_id', userId)
    .in('status', ['needs_review', 'processing'])

  revalidatePath('/admin')
  revalidatePath('/dashboard/brand/badges')
  revalidatePath('/dashboard/brand')

  return {
    success: true,
    message:
      badgeChange === 'granted'
        ? 'Vergi numarası onaylandı ve "Resmi İşletme" rozeti verildi.'
        : 'Vergi numarası onaylandı. Sarı tik için markanın şirket alan adındaki kurumsal e-postasını doğrulaması bekleniyor.',
  }
}

// Resend verification email to a user (admin only)
export async function resendVerificationEmail(userId: string) {
  const auth = await requireAdminPermission('users')
  if ('error' in auth) return { error: auth.error }
  const { supabaseAdmin } = auth

  // E-posta istemci rollerine kapalı; service role ile okunur.
  const { data: targetUser, error: fetchError } = await supabaseAdmin
    .from('users')
    .select('email')
    .eq('id', userId)
    .single()

  if (fetchError || !targetUser?.email) {
    return { error: 'Kullanıcı veya email adresi bulunamadı.' }
  }

  // Resend signup verification email
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://influmatch.net').replace(/\/+$/, '')

  const { error } = await supabaseAdmin.auth.resend({
    type: 'signup',
    email: targetUser.email,
    options: {
      emailRedirectTo: `${siteUrl}/auth/callback`
    }
  })

  if (error) {
    console.error('[resendVerificationEmail] Error:', error)
    if (error.message.includes('Error sending confirmation email')) {
      return { error: 'E-posta gönderim limiti aşıldı (Rate Limit). Lütfen 1 saat bekleyip tekrar deneyin.' }
    }
    return { error: `E-posta gönderme hatası: ${error.message}` }
  }

  return { success: true, message: 'Doğrulama e-postası gönderildi.' }
}

// Manually verify user's email (Bypass email sending)
export async function forceVerifyEmail(userId: string) {
  const auth = await requireAdminPermission('users')
  if ('error' in auth) return { error: auth.error }
  const { supabaseAdmin } = auth

  try {
    // Determine the email confirm update based on Supabase API version
    // Usually updateUserById with email_confirm: true works for confirming email
    const { error } = await supabaseAdmin.auth.admin.updateUserById(userId, {
      email_confirm: true,
      user_metadata: { email_verified: true } // Helper metadata
    })

    if (error) {
      console.error('[forceVerifyEmail] Auth update error:', error)
      return { error: `Auth güncelleme hatası: ${error.message}` }
    }

    // Also update public.users if needed (though triggers usually handle it)
    await supabaseAdmin.from('users').update({ email_verified_at: new Date().toISOString() }).eq('id', userId)

    revalidatePath('/admin')
    return { success: true, message: 'Kullanıcı e-postası manuel olarak onaylandı.' }
  } catch (error: any) {
    console.error('[forceVerifyEmail] Error:', error)
    return { error: error.message || 'Bir hata oluştu.' }
  }
}

// İncelemedeki vergi levhasını reddeder; marka yeni belge yükleyebilir. Ret nedeni zorunlu (2026-10-26): hazır kategori + açıklama;
// karar kaydı (itiraz için) + markaya bildirim (site içi + push + e-posta).
export async function rejectTaxVerification(verificationId: string, reasonInput: DecisionReasonInput) {
  const auth = await requireAdminPermission('users')
  if ('error' in auth) return { error: auth.error }

  const parsed = parseDecisionReason('tax_document', reasonInput)
  if (!parsed.ok) return { error: parsed.error }
  const reason = formatReason(parsed.reason)

  const { data: updated, error } = await auth.supabaseAdmin
    .from('tax_verifications')
    .update({
      status: 'rejected',
      reasons: [reason],
      review_note: reason,
      reviewed_by: auth.user.id,
      reviewed_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .eq('id', verificationId)
    .in('status', ['needs_review', 'processing'])
    .select('id, user_id')
    .maybeSingle()
  if (error) return { error: `Reddedilemedi: ${error.message}` }
  if (!updated) return { error: 'Belge zaten karara bağlanmış.' }

  const brandId = updated.user_id as string
  await recordDecision(auth.supabaseAdmin, { subjectType: 'tax_document', subjectId: updated.id as string, userId: brandId, reason: parsed.reason, decidedBy: auth.user.id })
  await notifyUser(
    {
      userId: brandId,
      event: 'moderation_decision',
      title: 'Vergi levhanız kabul edilmedi',
      message: `Yüklediğiniz vergi levhası kabul edilmedi. Neden: ${reason}. Yeni belge yükleyebilir ya da karara bir kez itiraz edebilirsiniz.`,
      link: moderationLink('tax_document'),
      type: 'warning',
    },
    auth.supabaseAdmin,
  )

  revalidatePath('/admin')
  return { success: true, message: 'Vergi levhası reddedildi; marka bilgilendirildi ve yeni belge yükleyebilir.', reason }
}
