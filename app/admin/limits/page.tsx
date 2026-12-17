export const revalidate = 0

import { redirect } from 'next/navigation'
import { requireAdminPage } from '@/lib/admin/access'
import { createSupabaseAdminClient } from '@/utils/supabase/admin'
import { loadPlatformSettings } from '@/lib/platform/platform-settings'
import PlatformSettingsPanel from '@/components/admin/PlatformSettingsPanel'

export default async function AdminLimitsPage() {
  await requireAdminPage('limits')

  // platform_settings istemci rollerine kapalı; yalnızca service role okur.
  const supabaseAdmin = createSupabaseAdminClient()
  if (!supabaseAdmin) throw new Error('Sistem yapılandırma hatası: SUPABASE_SERVICE_ROLE_KEY eksik.')

  return <PlatformSettingsPanel initialSettings={await loadPlatformSettings(supabaseAdmin)} />
}
