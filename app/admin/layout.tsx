import type { ReactNode } from 'react'
import { redirect } from 'next/navigation'
import AppShell from '@/components/shell/AppShell'
import { EmptyState } from '@/components/ui'
import { UserX } from 'lucide-react'
import { SHELL_USER_COLUMNS, buildShellUser } from '@/lib/account/shell-user'
import { dashboardHomeFor, getViewer } from '@/lib/account/viewer-role'
import { getAdminAccess } from '@/lib/admin/access'
import { hasPermission } from '@/lib/admin/permissions'
import { createSupabaseServerClient } from '@/utils/supabase/server'
import { createSupabaseAdminClient } from '@/utils/supabase/admin'
import { countOpenAppeals } from '@/lib/moderation/moderation'
import { countEscalatedDisputes } from '@/lib/collaborations/collaboration-disputes'
import { countNewRequests } from '@/lib/sponsorship/server'

// Admin bölümü yöneticiye (DB rolü admin) ve aktif çalışan hesaplarına (rol staff, 2026-12-17) açıktır. Çalışan yalnızca
// yetkili olduğu bölümleri görür: menü yetkilere göre süzülür, her sayfa / işlem ayrıca lib/admin/access.ts ile korunur.
// Sayfalar panel kabuğunda açılır (menü: nav-config ADMIN).
export default async function AdminLayout({ children }: { children: ReactNode }) {
  const viewer = await getViewer()
  if (!viewer) redirect('/login')
  if (viewer.role !== 'admin' && viewer.role !== 'staff') redirect(dashboardHomeFor(viewer.role))
  const access = await getAdminAccess()
  // Pasif ya da kaydı olmayan çalışan hesabı: boş menülü kabukta bilgi notu (çıkış düğmesi kabukta). Yönlendirme döngüsü olmasın
  // diye /login'e gönderilmez (girişli kullanıcı oradan yine panele döner).
  if (!access) {
    const { data: row } = await createSupabaseServerClient().from('users').select(SHELL_USER_COLUMNS).eq('id', viewer.user.id).maybeSingle()
    return (
      <AppShell user={{ ...buildShellUser(viewer.user, row), navAllow: [], subtitle: 'Çalışan' }}>
        <EmptyState icon={UserX} title="Hesabın şu an pasif" description="Panel erişimin yönetici tarafından kapatılmış. Bir yanlışlık olduğunu düşünüyorsan yöneticine yaz." />
      </AppShell>
    )
  }

  // Menüde açık itiraz sayısı (2026-10-26; tablo yoksa 0).
  // İncelemedeki anlaşmazlık sayısı (2026-11-23; tablo yoksa 0).
  const [{ data: row }, openAppeals, escalatedDisputes, newSponsorship] = await Promise.all([
    createSupabaseServerClient().from('users').select(SHELL_USER_COLUMNS).eq('id', viewer.user.id).maybeSingle(),
    hasPermission(access, 'appeals') ? countOpenAppeals(createSupabaseAdminClient()) : Promise.resolve(0),
    hasPermission(access, 'disputes') ? countEscalatedDisputes(createSupabaseAdminClient()).catch(() => 0) : Promise.resolve(0),
    // Yeni sponsorluk görüşme talepleri (2026-12-17; tablo yoksa 0).
    hasPermission(access, 'sponsorship') ? countNewRequests(createSupabaseAdminClient()!).catch(() => 0) : Promise.resolve(0),
  ])

  return (
    <AppShell user={{ ...buildShellUser(viewer.user, row), ...(access.kind === 'staff' ? { navAllow: access.permissions, subtitle: 'Çalışan' } : {}) }} navCounts={{ appeals: openAppeals, disputes: escalatedDisputes, sponsorship: newSponsorship }}>
      {children}
    </AppShell>
  )
}
