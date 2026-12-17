import { requireAdminPage } from '@/lib/admin/access'
import { createSupabaseAdminClient } from '@/utils/supabase/admin'
import { listRequests, loadBlocks, loadSettings } from '@/lib/sponsorship/server'
import SponsorshipAdmin from '@/components/admin/sponsorship/SponsorshipAdmin'
import { Notice, PageHeader } from '@/components/ui'

export const revalidate = 0

// Influmatch Sponsorluk görüşme talepleri (2026-12-17): yönetici + "sponsorship" yetkili çalışan.
export default async function SponsorshipRequestsPage({ searchParams }: { searchParams?: { talep?: string } }) {
  await requireAdminPage('sponsorship')
  const admin = createSupabaseAdminClient()
  if (!admin) return <Notice tone="danger">Sistem yapılandırma hatası: SUPABASE_SERVICE_ROLE_KEY eksik.</Notice>
  try {
    const [requests, settings, blocks, { data: team }] = await Promise.all([
      listRequests(admin),
      loadSettings(admin),
      loadBlocks(admin),
      admin.from('users').select('id, full_name, email, role').in('role', ['admin', 'staff']),
    ])
    const people = (team ?? []).map((u) => ({ id: u.id as string, name: (u.full_name as string) || (u.email as string) || 'Ekip üyesi' }))
    return <SponsorshipAdmin requests={requests} settings={settings} blocks={blocks} team={people} openId={searchParams?.talep ?? null} />
  } catch {
    return (
      <>
        <PageHeader title="Görüşme Talepleri" />
        <Notice tone="warning">
          Talep tabloları bulunamadı. Önce <code>supabase/migrations/20261217000020_sponsorship_requests.sql</code> dosyasını Supabase SQL Editor&apos;de çalıştırın.
        </Notice>
      </>
    )
  }
}
