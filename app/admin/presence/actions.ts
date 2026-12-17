'use server'

import { requireAdminPermission } from '@/lib/admin/access'
import { loadLastSeen } from '@/lib/messaging/presence'

/** Admin paneli çevrimiçi göstergelerini dakikada bir bununla tazeler (Kullanıcılar yetkisi). */
export async function getLastSeenMap(): Promise<{ lastSeen?: Record<string, string>; error?: string }> {
  const auth = await requireAdminPermission('users')
  if ('error' in auth) return { error: auth.error }
  return { lastSeen: await loadLastSeen(auth.supabaseAdmin) }
}
