'use server'

import { requireAdminPermission } from '@/lib/admin/access'
import { revalidatePath } from 'next/cache'
import { loadPlatformSettings, savePlatformSettings } from '@/lib/platform/platform-settings'
import { validatePlatformSettingsInput, type PlatformSettings } from '@/lib/platform/platform-settings-shared'

type Result = { success: true; settings: PlatformSettings } | { success: false; error: string }

// Ücretsiz marka sınırları ve keşif çarkı ayarları. Rol DB'den kontrol edilir; tablo yalnızca service role ile yazılır.
export async function updatePlatformSettings(input: Record<string, unknown>): Promise<Result> {
  const auth = await requireAdminPermission('limits')
  if ('error' in auth) return { success: false, error: auth.error }
  const { user, supabaseAdmin } = auth

  const admin = supabaseAdmin

  const parsed = validatePlatformSettingsInput(input && typeof input === 'object' ? input : {})
  if ('error' in parsed) return { success: false, error: parsed.error }

  try {
    await savePlatformSettings(admin, user.id, parsed)
  } catch (error) {
    console.error('[admin/limits] save error:', error)
    return { success: false, error: 'Ayarlar kaydedilemedi.' }
  }
  revalidatePath('/admin/limits')
  return { success: true, settings: await loadPlatformSettings(admin) }
}
