import { ShieldOff } from 'lucide-react'
import { EmptyState } from '@/components/ui'

// Çalışan hesabı açık ama henüz hiçbir bölüm yetkisi verilmemiş (lib/admin/access.ts firstAdminHref).
export default function NoPermissionPage() {
  return (
    <EmptyState
      icon={ShieldOff}
      title="Henüz bir bölüm yetkin yok"
      description="Yöneticin sana yetki verdiğinde ilgili bölümler menüde görünür. Sayfayı daha sonra yenileyebilirsin."
    />
  )
}
