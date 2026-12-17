'use server'

import { requireAdminPermission } from '@/lib/admin/access'
import { revalidatePath } from 'next/cache'
import { appealAttachmentUrl, resolveAppealAsAdmin } from '@/lib/moderation/moderation'

type Result = { success: true; message?: string; url?: string } | { success: false; error: string }

// İtirazlar (admin, 2026-10-26). Rol DB'den kontrol edilir; tablolar yalnızca service role ile okunur/yazılır.
async function requireAdmin() {
  const auth = await requireAdminPermission('appeals')
  if ('error' in auth) return { error: auth.error }
  return { admin: auth.supabaseAdmin, userId: auth.user.id }
}

export async function resolveAppeal(appealId: string, action: 'accept' | 'reject', response: string): Promise<Result> {
  const ctx = await requireAdmin()
  if ('error' in ctx) return { success: false, error: ctx.error as string }
  const result = await resolveAppealAsAdmin(ctx.admin, ctx.userId, appealId, action, response)
  if (!result.success) return result
  revalidatePath('/admin/appeals')
  revalidatePath('/admin')
  revalidatePath('/admin/tasks')
  return { success: true, message: result.message }
}

export async function getAppealAttachment(appealId: string): Promise<Result> {
  const ctx = await requireAdmin()
  if ('error' in ctx) return { success: false, error: ctx.error as string }
  const result = await appealAttachmentUrl(ctx.admin, appealId)
  return result.success ? { success: true, url: result.url } : result
}
