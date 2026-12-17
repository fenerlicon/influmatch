// Giriş yapmadan hesap silme talebi (14.8-S14, Google Play hesap silme şartı; avukat 2. yanıtı). Sayfa: /hesap-silme.
// Talep account_deletion_requests tablosuna yazılır (istemcilere kapalı, yalnızca service role). Hesap otomatik silinmez:
// admin, talebi hesaptaki e-posta adresinden doğrulayıp siler. Yanıt, e-postanın kayıtlı olup olmadığını belli etmez.
// BU DOSYA 'use server' DEĞİLDİR.

import { createHash } from 'crypto'
import { createSupabaseAdminClient } from '@/utils/supabase/admin'
import { notifyUser } from '@/lib/notifications/notify'

export const DELETION_REQUEST_NOTE_MAX = 500
const PER_IP_PER_DAY = 3
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export const DELETION_REQUEST_DONE_MESSAGE =
  'Talebin alındı. Bu e-posta adresiyle kayıtlı bir hesap varsa, talebin doğrulanması için aynı adrese yazacağız; doğrulamadan sonra hesap silinir.'

function hashIp(ip: string | null): string | null {
  if (!ip) return null
  const salt = process.env.RECORD_LINK_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY || 'influmatch'
  return createHash('sha256').update(`deletion-request:${salt}:${ip}`).digest('hex')
}

export async function createPublicDeletionRequest(input: { email: unknown; note: unknown; ip: string | null }): Promise<{ success: true; message: string } | { success: false; error: string }> {
  const admin = createSupabaseAdminClient()
  if (!admin) return { success: false, error: 'Sistem yapılandırma hatası. Lütfen destek@influmatch.net adresine yaz.' }
  const email = typeof input.email === 'string' ? input.email.trim().toLowerCase().slice(0, 254) : ''
  if (!EMAIL_RE.test(email)) return { success: false, error: 'Geçerli bir e-posta adresi gir.' }
  const note = typeof input.note === 'string' ? input.note.trim().slice(0, DELETION_REQUEST_NOTE_MAX) || null : null
  const ipHash = hashIp(input.ip)
  const since = new Date(Date.now() - 86_400_000).toISOString()

  if (ipHash) {
    const { count } = await admin.from('account_deletion_requests').select('id', { count: 'exact', head: true }).eq('ip_hash', ipHash).gte('created_at', since)
    if ((count ?? 0) >= PER_IP_PER_DAY) return { success: false, error: 'Çok fazla talep gönderildi. Lütfen yarın tekrar dene ya da destek@influmatch.net adresine yaz.' }
  }
  // Aynı e-posta için açık talep varsa yenisi açılmaz (yanıt aynı kalır).
  const { data: open } = await admin.from('account_deletion_requests').select('id').eq('email', email).eq('status', 'open').limit(1).maybeSingle()
  if (open) return { success: true, message: DELETION_REQUEST_DONE_MESSAGE }

  const { data: user } = await admin.from('users').select('id').ilike('email', email).limit(1).maybeSingle()
  const { error } = await admin.from('account_deletion_requests').insert({ email, note, ip_hash: ipHash, matched_user_id: (user?.id as string | undefined) ?? null })
  if (error) {
    console.error('[deletion-request] kaydedilemedi:', error.message)
    return { success: false, error: 'Talep kaydedilemedi. Lütfen tekrar dene ya da destek@influmatch.net adresine yaz.' }
  }

  const { data: admins } = await admin.from('users').select('id').eq('role', 'admin')
  for (const a of (admins ?? []) as Array<{ id: string }>) {
    await notifyUser(
      {
        userId: a.id,
        event: 'privacy_request',
        title: 'Hesap silme talebi',
        message: `Giriş yapmadan hesap silme talebi geldi${user ? ' (kayıtlı hesap eşleşti)' : ' (eşleşen hesap yok)'}. 30 gün içinde yanıtlanmalı.`,
        link: '/admin/support',
        type: 'warning',
      },
      admin,
    )
  }
  return { success: true, message: DELETION_REQUEST_DONE_MESSAGE }
}

export interface DeletionRequestRow {
  id: string
  email: string
  note: string | null
  matched_user_id: string | null
  status: 'open' | 'done' | 'rejected'
  created_at: string
  due_at: string
  handled_at: string | null
}

export async function listDeletionRequests(): Promise<DeletionRequestRow[]> {
  const admin = createSupabaseAdminClient()
  if (!admin) return []
  const { data } = await admin
    .from('account_deletion_requests')
    .select('id, email, note, matched_user_id, status, created_at, due_at, handled_at')
    .order('status')
    .order('created_at', { ascending: false })
    .limit(100)
  return (data ?? []) as DeletionRequestRow[]
}
