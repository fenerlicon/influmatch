// 18 yaş onayı (2026-12-07 sahip kararı, SYSTEM_MAP 14.8-S6). BU DOSYA 'use server' DEĞİLDİR; yalnızca sunucuda.
// Influencer / UGC / marka panele girmeden önce bir kez doğum yılı + beyan verir (web /onboarding/age, mobil AgeGate).
// Doğum yılı saklanmaz; consent_records'a 'age_18_plus' + AGE_POLICY_VERSION yazılır. Tablo okunamazsa kapı uygulanmaz.

import type { SupabaseClient } from '@supabase/supabase-js'
import { createSupabaseAdminClient } from '@/utils/supabase/admin'
import { isMissingTableError, recordConsent, type ConsentSource } from '@/lib/account/consent'
import { AGE_POLICY_VERSION, checkAge } from '@/lib/account/age-shared'

export async function needsAgeConfirmation(userId: string, role: string | null | undefined, admin?: SupabaseClient | null): Promise<boolean> {
  if (role !== 'influencer' && role !== 'brand') return false
  const client = admin ?? createSupabaseAdminClient()
  if (!client) return false
  const { data, error } = await client
    .from('consent_records')
    .select('id')
    .eq('user_id', userId)
    .eq('kind', 'age_18_plus')
    .eq('granted', true)
    .eq('version', AGE_POLICY_VERSION)
    .limit(1)
    .maybeSingle()
  if (error) {
    if (!isMissingTableError(error)) console.error('[age] okunamadı:', error.message)
    return false
  }
  return !data
}

export async function confirmAgeAs(userId: string, input: { birthYear: unknown; birthMonth?: unknown; birthDay?: unknown; confirmed: unknown }, source: ConsentSource): Promise<{ success: true } | { success: false; error: string }> {
  const checked = checkAge(input)
  if ('error' in checked) return { success: false, error: checked.error }
  const admin = createSupabaseAdminClient()
  if (!admin) return { success: false, error: 'Sistem yapılandırma hatası.' }
  await recordConsent(admin, { userId, kind: 'age_18_plus', granted: true, version: AGE_POLICY_VERSION, source })
  return { success: true }
}
