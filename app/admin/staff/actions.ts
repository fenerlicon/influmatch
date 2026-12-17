'use server'

import { revalidatePath } from 'next/cache'
import { requireAdminPermission } from '@/lib/admin/access'
import { createStaff, sendStaffAccessEmail, updateStaff } from '@/lib/admin/staff'

// Çalışan yönetimi: yalnızca yönetici (requireAdminPermission() izinsiz çağrı = yalnızca owner).

export async function createStaffAction(input: { name: string; email: string; title: string; permissions: string[] }) {
  const auth = await requireAdminPermission()
  if ('error' in auth) return { error: auth.error }
  const result = await createStaff(auth.supabaseAdmin, auth.user.id, input)
  if (!result.ok) return { error: result.error }
  revalidatePath('/admin/staff')
  return {
    success: true as const,
    message: result.emailSent ? 'Çalışan eklendi; şifre belirleme bağlantısı e-postasına gönderildi.' : 'Çalışan eklendi.',
    warning: result.warning,
  }
}

export async function updateStaffAction(userId: string, input: { permissions?: string[]; active?: boolean; title?: string }) {
  const auth = await requireAdminPermission()
  if ('error' in auth) return { error: auth.error }
  if (!/^[0-9a-f-]{36}$/i.test(userId)) return { error: 'Çalışan bulunamadı.' }
  const result = await updateStaff(auth.supabaseAdmin, auth.user.id, userId, input)
  if (!result.ok) return { error: result.error }
  revalidatePath('/admin/staff')
  return { success: true as const }
}

export async function resendStaffAccessAction(userId: string) {
  const auth = await requireAdminPermission()
  if ('error' in auth) return { error: auth.error }
  const { data: row } = await auth.supabaseAdmin.from('users').select('email, full_name, role').eq('id', userId).maybeSingle()
  if (!row?.email || row.role !== 'staff') return { error: 'Çalışan bulunamadı.' }
  const sent = await sendStaffAccessEmail(auth.supabaseAdmin, row.email as string, (row.full_name as string) || 'Merhaba', false)
  if (!sent.ok) return { error: sent.error }
  return { success: true as const, message: 'Şifre belirleme bağlantısı yeniden gönderildi.' }
}
