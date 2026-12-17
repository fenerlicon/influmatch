'use server'

import type { SupabaseClient } from '@supabase/supabase-js'
import { requireAdminPermission } from '@/lib/admin/access'
import { revalidatePath } from 'next/cache'
import { notifyUser } from '@/lib/notifications/notify'
import { fetchAccountRole } from '@/lib/account/viewer-role'

// Yetki: "Destek talepleri" (lib/admin/permissions.ts). Yazımlar yetki kontrolünden sonra service role ile.
async function checkAdminAccess(): Promise<{ isAdmin: true; userId: string; supabaseAdmin: SupabaseClient } | { isAdmin: false; error: string; userId?: undefined }> {
  const auth = await requireAdminPermission('support')
  if ('error' in auth) return { isAdmin: false, error: auth.error }
  return { isAdmin: true, userId: auth.user.id, supabaseAdmin: auth.supabaseAdmin }
}

export async function updateSupportTicketStatus(
  ticketId: string,
  status: 'open' | 'in_progress' | 'closed',
): Promise<{ success: boolean; error?: string }> {
  try {
    const adminCheck = await checkAdminAccess()
    if (!adminCheck.isAdmin) {
      return { success: false, error: adminCheck.error || 'Yetkisiz erişim' }
    }

    const { supabaseAdmin } = adminCheck
    const { error } = await supabaseAdmin
      .from('support_tickets')
      .update({ status })
      .eq('id', ticketId)

    if (error) {
      console.error('[updateSupportTicketStatus] error:', error)
      return { success: false, error: error.message || 'Durum güncellenemedi' }
    }

    revalidatePath('/admin/support')
    return { success: true }
  } catch (error) {
    console.error('[updateSupportTicketStatus] exception:', error)
    return { success: false, error: 'Beklenmeyen bir hata oluştu' }
  }
}

export async function addAdminResponse(
  ticketId: string,
  response: string,
): Promise<{ success: boolean; error?: string }> {
  try {
    const adminCheck = await checkAdminAccess()
    if (!adminCheck.isAdmin) {
      return { success: false, error: adminCheck.error || 'Yetkisiz erişim' }
    }

    const trimmed = response?.trim()
    if (!trimmed) {
      return { success: false, error: 'Yanıt boş olamaz' }
    }

    const { supabaseAdmin } = adminCheck
    const { data: ticket, error } = await supabaseAdmin
      .from('support_tickets')
      .update({ admin_response: trimmed })
      .eq('id', ticketId)
      .select('user_id, subject')
      .maybeSingle()

    if (error || !ticket) {
      console.error('[addAdminResponse] error:', error)
      return { success: false, error: 'Yanıt eklenemedi.' }
    }

    // Yanıt metni e-postaya konmaz; kullanıcı panelde okur.
    const admin = supabaseAdmin
    const ownerRole = await fetchAccountRole(admin, ticket.user_id as string)
    await notifyUser({
      userId: ticket.user_id as string,
      event: 'support_reply',
      title: 'Destek talebinize yanıt verildi',
      message: `"${ticket.subject}" konulu destek talebinize yanıt verildi.`,
      link: ownerRole === 'brand' ? '/dashboard/brand/settings' : '/dashboard/influencer/settings',
    }, admin)

    // Yalnızca açık talep "işlemde"ye alınır; kapatılmış talep yanıt eklenince yeniden açılmaz.
    const { error: statusError } = await supabaseAdmin
      .from('support_tickets')
      .update({ status: 'in_progress' })
      .eq('id', ticketId)
      .eq('status', 'open')
    if (statusError) {
      console.error('[addAdminResponse] status error:', statusError)
    }

    revalidatePath('/admin/support')
    return { success: true }
  } catch (error) {
    console.error('[addAdminResponse] exception:', error)
    return { success: false, error: 'Beklenmeyen bir hata oluştu' }
  }
}


/** Giriş yapmadan gelen hesap silme talebini kapatır (14.8-S14). Hesabın kendisi Kullanıcılar ekranından silinir. */
export async function resolveDeletionRequest(requestId: string, status: 'done' | 'rejected') {
  const access = await checkAdminAccess()
  if (!access.isAdmin) return { error: access.error }
  if (!/^[0-9a-f-]{36}$/i.test(requestId) || !['done', 'rejected'].includes(status)) return { error: 'Geçersiz talep.' }
  const admin = access.supabaseAdmin
  const { error } = await admin
    .from('account_deletion_requests')
    .update({ status, handled_at: new Date().toISOString() })
    .eq('id', requestId)
    .eq('status', 'open')
  if (error) return { error: 'Güncellenemedi.' }
  revalidatePath('/admin/support')
  return { success: true }
}

/** Bildirim-kaldırma kayıt defteri (avukat S4.2). */
export async function saveTakedownRecord(input: import('@/lib/moderation/takedown-shared').TakedownInput, id?: string | null) {
  const access = await checkAdminAccess()
  if (!access.isAdmin) return { success: false as const, error: access.error }
  if (id && !/^[0-9a-f-]{36}$/i.test(id)) return { success: false as const, error: 'Geçersiz kayıt.' }
  const { saveTakedownAs } = await import('@/lib/moderation/takedown')
  const result = await saveTakedownAs(access.userId, input, id)
  if (result.success) revalidatePath('/admin/support')
  return result
}
