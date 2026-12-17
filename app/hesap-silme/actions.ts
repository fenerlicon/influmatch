'use server'

import { headers } from 'next/headers'
import { createPublicDeletionRequest } from '@/lib/account/public-deletion-request'

/** Giriş yapmadan hesap silme talebi (14.8-S14). */
export async function requestAccountDeletion(email: string, note: string) {
  const h = headers()
  const ip = h.get('x-real-ip') || h.get('x-forwarded-for')?.split(',')[0]?.trim() || null
  return createPublicDeletionRequest({ email, note, ip })
}
