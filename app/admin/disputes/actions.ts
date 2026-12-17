'use server'

import { requireAdminPermission } from '@/lib/admin/access'
import { revalidatePath } from 'next/cache'
import { decideDisputeAsAdmin, proofUrlFor, type AdminDisputeDecision } from '@/lib/collaborations/collaboration-disputes'
import { createRecordToken } from '@/lib/collaborations/collaboration-record'
import { logPrivacyAccess } from '@/lib/account/privacy-audit'

type Result = { success: true; message?: string; url?: string } | { success: false; error: string }

// Anlaşmazlıklar (admin, 2026-11-23). Rol DB'den kontrol edilir; tablolar yalnızca service role ile okunur / yazılır.
async function requireAdmin() {
  const auth = await requireAdminPermission('disputes')
  if ('error' in auth) return { error: auth.error }
  return { admin: auth.supabaseAdmin, userId: auth.user.id }
}

export async function decideDispute(
  disputeId: string,
  decision: AdminDisputeDecision,
  input: { reason?: { code: string; text: string } | null; note?: string },
): Promise<Result> {
  const ctx = await requireAdmin()
  if ('error' in ctx) return { success: false, error: ctx.error as string }
  const result = await decideDisputeAsAdmin(ctx.admin, ctx.userId, disputeId, decision, input ?? {})
  if (!result.success) return { success: false, error: result.error }
  revalidatePath('/admin/disputes')
  revalidatePath('/admin/appeals')
  return { success: true, message: result.message }
}

export async function getDisputeProof(disputeId: string): Promise<Result> {
  const ctx = await requireAdmin()
  if ('error' in ctx) return { success: false, error: ctx.error as string }
  const result = await proofUrlFor(ctx.userId, disputeId, { isAdmin: true })
  if (!result.success) return { success: false, error: result.error }
  await logPrivacyAccess(ctx.admin, { actorId: ctx.userId, action: 'payment_proof_view', resourceId: disputeId })
  return { success: true, url: result.url }
}

/** Admin için iş birliği kaydı bağlantısı (çerez oturumu da yeterli; imzalı bağlantı yeni sekmede sorunsuz açılsın diye). */
export async function getRecordLink(collaborationId: string): Promise<Result> {
  const ctx = await requireAdmin()
  if ('error' in ctx) return { success: false, error: ctx.error as string }
  const token = createRecordToken(ctx.userId, collaborationId)
  return { success: true, url: `/api/collaborations/${collaborationId}/record${token ? `?t=${encodeURIComponent(token)}` : ''}` }
}
