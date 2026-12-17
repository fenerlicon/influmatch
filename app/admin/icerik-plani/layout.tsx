import type { ReactNode } from 'react'
import { requireAdminPage } from '@/lib/admin/access'

// Bölüm yetkisi: content-plan (lib/admin/permissions.ts). Yetkisi olmayan çalışan kendi ilk bölümüne yönlenir.
export default async function Layout({ children }: { children: ReactNode }) {
  await requireAdminPage('content-plan')
  return children
}
