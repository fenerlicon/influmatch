import type { ReactNode } from 'react'
import { requireAdminPage } from '@/lib/admin/access'

// Bölüm yetkisi: notify (lib/admin/permissions.ts). Yetkisi olmayan çalışan kendi ilk bölümüne yönlenir.
export default async function Layout({ children }: { children: ReactNode }) {
  await requireAdminPage('notify')
  return children
}
