'use server'

import { revalidatePath } from 'next/cache'
import { createSupabaseAdminClient } from '@/utils/supabase/admin'
import { createRequest } from '@/lib/sponsorship/server'
import type { RequestInput } from '@/lib/sponsorship/shared'

// Herkese açık görüşme talebi formu (/sponsorluk). Doğrulama, saat kontrolü, e-posta başına sınır ve bot tuzağı
// lib/sponsorship/server.ts içinde; yazım service role ile (tablo istemci rollerine kapalı).
export async function submitMeetingRequest(input: RequestInput) {
  const admin = createSupabaseAdminClient()
  if (!admin) return { ok: false as const, error: 'Şu an talep alınamıyor. Lütfen info@influmatch.net adresine yazın.' }
  const result = await createRequest(admin, {
    requesterType: String(input?.requesterType ?? ''),
    service: String(input?.service ?? ''),
    company: String(input?.company ?? ''),
    contactName: String(input?.contactName ?? ''),
    email: String(input?.email ?? ''),
    phone: String(input?.phone ?? ''),
    description: String(input?.description ?? ''),
    slotStart: String(input?.slotStart ?? ''),
    privacyAck: input?.privacyAck === true,
    website: typeof input?.website === 'string' ? input.website : '',
  })
  if (result.ok) revalidatePath('/sponsorluk')
  return result
}
