'use server'

import { revalidatePath } from 'next/cache'
import { requireAdminPermission } from '@/lib/admin/access'
import { addBlock, removeBlock, saveSettings, updateRequest } from '@/lib/sponsorship/server'
import type { SponsorshipSettings } from '@/lib/sponsorship/shared'

// Görüşme talepleri ve takvim ayarları: yönetici + "Sponsorluk talepleri" yetkili çalışan.

const ID = /^[0-9a-f-]{36}$/i
const done = () => {
  revalidatePath('/admin/sponsorluk')
  revalidatePath('/sponsorluk')
}

export async function updateSponsorshipRequest(id: string, patch: { status?: string; adminNotes?: string; assignedTo?: string | null }) {
  const auth = await requireAdminPermission('sponsorship')
  if ('error' in auth) return { error: auth.error }
  if (!ID.test(id)) return { error: 'Talep bulunamadı.' }
  const res = await updateRequest(auth.supabaseAdmin, id, patch)
  if (!res.ok) return { error: res.error }
  done()
  return { success: true as const }
}

export async function saveSponsorshipSettings(input: Partial<SponsorshipSettings>) {
  const auth = await requireAdminPermission('sponsorship')
  if ('error' in auth) return { error: auth.error }
  const res = await saveSettings(auth.supabaseAdmin, auth.user.id, input)
  if (!res.ok) return { error: res.error }
  done()
  return { success: true as const }
}

export async function addSponsorshipBlock(input: { start: string; end: string; note?: string }) {
  const auth = await requireAdminPermission('sponsorship')
  if ('error' in auth) return { error: auth.error }
  const res = await addBlock(auth.supabaseAdmin, auth.user.id, input)
  if (!res.ok) return { error: res.error }
  done()
  return { success: true as const }
}

export async function removeSponsorshipBlock(id: string) {
  const auth = await requireAdminPermission('sponsorship')
  if ('error' in auth) return { error: auth.error }
  if (!ID.test(id)) return { error: 'Kayıt bulunamadı.' }
  const res = await removeBlock(auth.supabaseAdmin, id)
  if (!res.ok) return { error: res.error }
  done()
  return { success: true as const }
}
