export const revalidate = 0

import { redirect } from 'next/navigation'
import { requireAdminPage } from '@/lib/admin/access'
import { createSupabaseAdminClient } from '@/utils/supabase/admin'
import ApiKeysPanel from '@/components/admin/ApiKeysPanel'
import { loadApiKeyDashboard } from './data'

export default async function AdminApiKeysPage() {
  await requireAdminPage('api-keys')

  // API anahtarları tablosu sadece service role ile okunabilir.
  const supabaseAdmin = createSupabaseAdminClient()
  if (!supabaseAdmin) {
    throw new Error('Sistem yapılandırma hatası: SUPABASE_SERVICE_ROLE_KEY eksik.')
  }

  return <ApiKeysPanel initialDashboard={await loadApiKeyDashboard(supabaseAdmin)} />
}
