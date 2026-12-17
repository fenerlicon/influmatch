export const revalidate = 0

import { redirect } from 'next/navigation'
import { requireAdminPage } from '@/lib/admin/access'
import { createSupabaseAdminClient } from '@/utils/supabase/admin'
import { loadAdminTasksDashboard } from '@/lib/tasks/tasks'
import AdminTasksPanel from '@/components/tasks/admin/AdminTasksPanel'
import FounderBadgeCard from '@/components/tasks/admin/FounderBadgeCard'
import { loadFounderCutoff } from '@/lib/badges/founder-badge'
import { FOUNDER_BADGE_ID } from '@/lib/badges/founder-badge-shared'

export default async function AdminTasksPage() {
  await requireAdminPage('tasks')

  // Görev tabloları istemci rollerine kapalı; yalnızca service role okur.
  const admin = createSupabaseAdminClient()
  if (!admin) throw new Error('Sistem yapılandırma hatası: SUPABASE_SERVICE_ROLE_KEY eksik.')

  const [data, cutoff, holders] = await Promise.all([
    loadAdminTasksDashboard(admin),
    loadFounderCutoff(admin),
    admin.from('user_badges').select('user_id', { count: 'exact', head: true }).eq('badge_id', FOUNDER_BADGE_ID),
  ])

  return (
    <AdminTasksPanel
      data={data}
      extra={
        cutoff.ok ? (
          <FounderBadgeCard cutoff={cutoff.cutoff} holders={holders.error ? null : holders.count ?? 0} />
        ) : null
      }
    />
  )
}
