'use server'

import { requireAdminPermission } from '@/lib/admin/access'
import { adminViewContact } from '@/lib/account/user-contact'

/** Admin / yetkili çalışan: kullanıcının telefon numarası (her görüntüleme hassas erişim günlüğüne yazılır). */
export async function getUserPhone(userId: string): Promise<{ phone: string | null; marketingSms: boolean } | { error: string }> {
  const auth = await requireAdminPermission('users-contact')
  if ('error' in auth) return { error: auth.error }
  if (typeof userId !== 'string' || !/^[0-9a-f-]{36}$/i.test(userId)) return { error: 'Kullanıcı bulunamadı.' }
  const result = await adminViewContact(auth.user.id, userId)
  return result.success ? { phone: result.phone, marketingSms: result.marketingSms } : { error: result.error }
}
