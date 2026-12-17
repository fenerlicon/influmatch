// Eksik profilin otomatik reddi (2026-11-29, kullanıcı kararı). Saatlik bakım görevi (app/api/cron/hourly) çağırır.
// Kurallar lib/account/incomplete-profiles-shared.ts'de. Ret, admin reddiyle aynı yoldan gider: karar kaydı (neden + itiraz hakkı)
// ve "Hesabınız onaylanmadı" bildirimi. İtiraz kabul edilirse hesap tekrar "onay bekliyor" olur (lib/moderation/moderation.ts).
//
// BU DOSYA KASITLI OLARAK 'use server' DEĞİLDİR: istemciden çağrılamamalıdır.

import type { SupabaseClient } from '@supabase/supabase-js'
import { notifyUser } from '@/lib/notifications/notify'
import { moderationLink, recordDecision } from '@/lib/moderation/moderation'
import {
  PROFILE_COMPLETION_DAYS,
  PROFILE_COMPLETION_MS,
  PROFILE_EXPIRY_EXEMPT_USERNAMES,
  hasSocialLink,
  missingForApproval,
} from '@/lib/account/incomplete-profiles-shared'

interface PendingRow {
  id: string
  role: string | null
  username: string | null
  avatar_url: string | null
  social_links: Record<string, string | null> | null
  created_at: string
}

export interface IncompleteProfileCandidate {
  id: string
  role: string
  username: string | null
  created_at: string
  missing: string[]
}

/** Süresi dolmuş, profili eksik, onay bekleyen hesaplar (yazma yok). */
export async function findExpiredIncompleteProfiles(admin: SupabaseClient, options: { scanLimit?: number } = {}): Promise<IncompleteProfileCandidate[]> {
  const cutoff = new Date(Date.now() - PROFILE_COMPLETION_MS).toISOString()
  const { data, error } = await admin
    .from('users')
    .select('id, role, username, avatar_url, social_links, created_at')
    .eq('verification_status', 'pending')
    .in('role', ['influencer', 'brand'])
    .lte('created_at', cutoff)
    .order('created_at', { ascending: true })
    .limit(options.scanLimit ?? 500)
  if (error) throw new Error(error.message)

  const exempt = new Set<string>(PROFILE_EXPIRY_EXEMPT_USERNAMES)
  const rows = ((data ?? []) as PendingRow[]).filter((r) => !(r.username && exempt.has(r.username.toLowerCase())))
  if (!rows.length) return []

  // Sosyal bağlantısı olmayanlar için bağlı sosyal hesap da sayılır (doğrulanmış olması gerekmez).
  const needAccountCheck = rows.filter((r) => !hasSocialLink(r.social_links)).map((r) => r.id)
  const withAccount = new Set<string>()
  for (let i = 0; i < needAccountCheck.length; i += 200) {
    const { data: accounts, error: accountsError } = await admin.from('social_accounts').select('user_id').in('user_id', needAccountCheck.slice(i, i + 200))
    // Okunamazsa kimse "sosyal hesabı yok" sayılmaz: yanlışlıkla ret yapmaktansa bu tur atlanır.
    if (accountsError) throw new Error(accountsError.message)
    for (const a of (accounts ?? []) as Array<{ user_id: string }>) withAccount.add(a.user_id)
  }

  return rows
    .map((r) => ({
      id: r.id,
      role: r.role as string,
      username: r.username,
      created_at: r.created_at,
      missing: missingForApproval({ ...r, hasSocialAccount: withAccount.has(r.id) }),
    }))
    .filter((c) => c.missing.length > 0)
}

/**
 * Süresi dolan eksik profilleri reddeder. Tur başına en fazla `limit` hesap (bildirim e-postaları kotayı bir anda
 * tüketmesin). Ret yalnızca hesap hâlâ "pending" ise yazılır.
 */
export async function rejectExpiredIncompleteProfiles(admin: SupabaseClient, options: { limit?: number; deadline?: number } = {}) {
  const candidates = await findExpiredIncompleteProfiles(admin)
  let rejected = 0
  for (const c of candidates.slice(0, options.limit ?? 20)) {
    if (options.deadline && Date.now() > options.deadline) break
    const { data: updated, error } = await admin
      .from('users')
      .update({ verification_status: 'rejected' })
      .eq('id', c.id)
      .eq('verification_status', 'pending')
      .select('id')
    if (error || !updated?.length) {
      if (error) console.error('[incomplete-profiles] reddedilemedi:', error.message)
      continue
    }
    rejected++
    const reasonText = `Kayıttan sonraki ${PROFILE_COMPLETION_DAYS} gün içinde profil tamamlanmadı (eksik: ${c.missing.join(', ')}).`
    await recordDecision(admin, {
      subjectType: 'account',
      subjectId: c.id,
      userId: c.id,
      reason: { code: 'missing_info', label: 'Profil bilgileri eksik', text: reasonText },
      decidedBy: null,
    })
    await notifyUser(
      {
        userId: c.id,
        event: 'account_status',
        title: 'Hesabınız onaylanmadı',
        message: `${reasonText} Profilinizi tamamlayacaksanız karara bir kez itiraz edebilirsiniz; giriş yaptığınızda itiraz formu açılır.`,
        link: moderationLink('account'),
        type: 'warning',
      },
      admin,
    )
  }
  return { due: candidates.length, rejected }
}
