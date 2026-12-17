'use server'

import { requireAdminPermission } from '@/lib/admin/access'
import { revalidatePath } from 'next/cache'
import {
  applyPendingRewardsAsAdmin,
  cancelRewardAsAdmin,
  reviewSubmissionAsAdmin,
  saveTaskAsAdmin,
  type TaskInput,
} from '@/lib/tasks/tasks'
import { savePromoPeriod } from '@/lib/tasks/tasks-promo'
import { sweepBlueTicks } from '@/lib/badges/blue-tick'
import { saveFounderCutoff, sweepFounderBadges } from '@/lib/badges/founder-badge'
import { istanbulLocalToIso } from '@/lib/badges/founder-badge-shared'

type Result = { success: true; message?: string } | { success: false; error: string }

// Görevler (admin). Rol DB'den kontrol edilir; görev tabloları yalnızca service role ile yazılır.
async function requireAdmin() {
  const auth = await requireAdminPermission('tasks')
  if ('error' in auth) return { error: auth.error }
  return { admin: auth.supabaseAdmin, userId: auth.user.id }
}

const done = (message?: string): Result => {
  revalidatePath('/admin/tasks')
  return { success: true, message }
}

export async function saveTask(id: string | null, input: TaskInput): Promise<Result> {
  const ctx = await requireAdmin()
  if ('error' in ctx) return { success: false, error: ctx.error as string }
  const result = await saveTaskAsAdmin(ctx.admin, ctx.userId, id, input && typeof input === 'object' ? input : {})
  return result.success ? done('Görev kaydedildi.') : result
}

export async function reviewSubmission(
  submissionId: string,
  decision: 'approve' | 'reject',
  reason: { code?: string; text?: string } | null,
): Promise<Result> {
  const ctx = await requireAdmin()
  if ('error' in ctx) return { success: false, error: ctx.error as string }
  if (decision !== 'approve' && decision !== 'reject') return { success: false, error: 'Geçersiz karar.' }
  const result = await reviewSubmissionAsAdmin(ctx.admin, ctx.userId, submissionId, decision, reason && typeof reason === 'object' ? reason : null)
  return result.success ? done(decision === 'approve' ? 'Onaylandı; ödül bekleyen ödüllere eklendi.' : 'Reddedildi.') : result
}

export async function cancelReward(rewardId: string): Promise<Result> {
  const ctx = await requireAdmin()
  if ('error' in ctx) return { success: false, error: ctx.error as string }
  const result = await cancelRewardAsAdmin(ctx.admin, rewardId)
  return result.success ? done('Ödül iptal edildi.') : result
}

/** Satış başlayınca: bekleyen ödülleri hesaplara işler. */
export async function applyPendingRewards(): Promise<Result> {
  const ctx = await requireAdmin()
  if ('error' in ctx) return { success: false, error: ctx.error as string }
  const result = await applyPendingRewardsAsAdmin(ctx.admin)
  if (!result.success) return result
  revalidatePath('/admin')
  return done(`${result.applied} ödül işlendi${result.skipped ? `, ${result.skipped} süresiz planda atlandı` : ''}${result.failed ? `, ${result.failed} hata` : ''}.`)
}

/** 0₺ dönemi bayrağı; değişince mavi tikler hemen yeniden değerlendirilir. */
export async function setPromoPeriod(enabled: boolean): Promise<Result> {
  const ctx = await requireAdmin()
  if ('error' in ctx) return { success: false, error: ctx.error as string }
  if (typeof enabled !== 'boolean') return { success: false, error: 'Geçersiz değer.' }
  try {
    await savePromoPeriod(ctx.admin, ctx.userId, enabled)
  } catch (error) {
    console.error('[admin/tasks] 0₺ dönemi kaydedilemedi:', error)
    return { success: false, error: 'Ayar kaydedilemedi.' }
  }
  try {
    const summary = await sweepBlueTicks(ctx.admin)
    return done(`0₺ dönemi ${enabled ? 'açıldı' : 'kapandı'}. Mavi tik: ${summary.granted} verildi, ${summary.revoked} kaldırıldı.`)
  } catch (error) {
    console.error('[admin/tasks] mavi tik taraması başarısız:', error)
    return done(`0₺ dönemi ${enabled ? 'açıldı' : 'kapandı'}. Mavi tikler bir sonraki saatlik görevde güncellenecek.`)
  }
}

/**
 * Kurucu Üye rozeti son tarihi (0₺ kampanyasının başlangıcı, Türkiye saati 'YYYY-AA-GGTSS:DD'); boş = belirlenmemiş.
 * Son tarih yalnızca yeni verilecek rozetleri durdurur; verilmiş rozetler kalır.
 */
export async function setFounderBadgeCutoff(local: string | null): Promise<Result> {
  const ctx = await requireAdmin()
  if ('error' in ctx) return { success: false, error: ctx.error as string }
  let cutoff: string | null = null
  if (typeof local === 'string' && local.trim()) {
    cutoff = istanbulLocalToIso(local)
    if (!cutoff) return { success: false, error: 'Geçersiz tarih.' }
  }
  try {
    await saveFounderCutoff(ctx.admin, ctx.userId, cutoff)
  } catch (error) {
    console.error('[admin/tasks] Kurucu Üye son tarihi kaydedilemedi:', error)
    return { success: false, error: 'Ayar kaydedilemedi.' }
  }
  return done(cutoff ? 'Kurucu Üye son tarihi kaydedildi.' : 'Kurucu Üye son tarihi kaldırıldı (belirlenmemiş).')
}

/** Kurucu Üye rozetini hemen dağıtır (saatlik görevi beklemeden; son tarihten hemen önce kullanılır). */
export async function runFounderBadgeSweep(): Promise<Result> {
  const ctx = await requireAdmin()
  if ('error' in ctx) return { success: false, error: ctx.error as string }
  try {
    const summary = await sweepFounderBadges(ctx.admin, { limit: 2000, deadline: Date.now() + 8_000 })
    if (!summary.open) return done('Son tarih geçti; yeni Kurucu Üye rozeti verilmiyor.')
    return done(`${summary.granted} hesaba Kurucu Üye rozeti verildi${summary.remaining ? `, ${summary.remaining} hesap kaldı (tekrar çalıştır)` : ''}.`)
  } catch (error) {
    console.error('[admin/tasks] Kurucu Üye taraması başarısız:', error)
    return { success: false, error: 'Tarama başarısız.' }
  }
}
