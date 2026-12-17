import { requireAdminPage } from '@/lib/admin/access'
import { listStaff } from '@/lib/admin/staff'
import { createSupabaseAdminClient } from '@/utils/supabase/admin'
import StaffPanel from '@/components/admin/staff/StaffPanel'
import { Notice } from '@/components/ui'

export const revalidate = 0

// Çalışanlar (2026-12-17): yalnızca yönetici. Çalışan ekleme, bölüm yetkileri, pasife alma.
export default async function StaffPage() {
  await requireAdminPage()
  const admin = createSupabaseAdminClient()
  if (!admin) return <Notice tone="danger">Sistem yapılandırma hatası: SUPABASE_SERVICE_ROLE_KEY eksik.</Notice>
  try {
    const staff = await listStaff(admin)
    return <StaffPanel staff={staff} />
  } catch {
    return (
      <Notice tone="warning">
        Çalışan tablosu bulunamadı. Önce <code>supabase/migrations/20261217000010_admin_staff.sql</code> dosyasını Supabase SQL Editor&apos;de çalıştırın.
      </Notice>
    )
  }
}
