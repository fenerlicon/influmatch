import { cache } from 'react'
import { redirect } from 'next/navigation'
import type { SupabaseClient, User } from '@supabase/supabase-js'
import { createSupabaseServerClient } from '@/utils/supabase/server'
import { createSupabaseAdminClient } from '@/utils/supabase/admin'
import { cleanPermissions, hasPermission, ADMIN_PERMISSIONS, type AdminAccessSummary, type AdminPermission } from '@/lib/admin/permissions'

// Admin bölümünün tek yetki kapısı (2026-12-17). Bütün admin sayfaları ve işlemleri buradan geçer:
//  - yönetici (users.role = 'admin') her şeye erişir ve çalışanları yönetir;
//  - çalışan (users.role = 'staff') yalnızca admin_staff.permissions içindeki bölümlere erişir; hesap pasifse hiçbirine.
// Çalışanın veritabanı erişimi RLS'ten (is_admin) değil, yetki kontrolünden sonra service role istemcisiyle olur.

export type AdminAccess = AdminAccessSummary & { user: User }

export const getAdminAccess = cache(async (): Promise<AdminAccess | null> => {
  const supabase = createSupabaseServerClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return null
  const { data: row } = await supabase.from('users').select('role').eq('id', user.id).maybeSingle()
  if (row?.role === 'admin') return { user, kind: 'owner', permissions: ADMIN_PERMISSIONS.map((p) => p.id) }
  if (row?.role !== 'staff') return null

  const admin = createSupabaseAdminClient()
  if (!admin) return null
  const { data: staff } = await admin.from('admin_staff').select('permissions, active').eq('user_id', user.id).maybeSingle()
  if (!staff?.active) return null
  return { user, kind: 'staff', permissions: cleanPermissions(staff.permissions) }
})

type Granted = { user: User; access: AdminAccess; supabaseAdmin: SupabaseClient }

/**
 * Sunucu işlemleri için: yetki yoksa `{ error }` döner (mevcut işlemlerin hata biçimiyle aynı).
 * `permission` verilmezse yalnızca yönetici geçer (ör. çalışan yönetimi).
 */
export async function requireAdminPermission(permission?: AdminPermission): Promise<Granted | { error: string }> {
  const access = await getAdminAccess()
  if (!access) return { error: 'Bu işlem için yetkiniz yok.' }
  if (permission ? !hasPermission(access, permission) : access.kind !== 'owner') return { error: 'Bu işlem için yetkiniz yok.' }
  const supabaseAdmin = createSupabaseAdminClient()
  if (!supabaseAdmin) return { error: 'Sistem yapılandırma hatası.' }
  return { user: access.user, access, supabaseAdmin }
}

/** Sayfalar için: yetki yoksa çalışanı kendi ilk bölümüne, diğerlerini girişe yönlendirir. */
export async function requireAdminPage(permission?: AdminPermission): Promise<AdminAccess> {
  const access = await getAdminAccess()
  if (!access) redirect('/login?redirectedFrom=%2Fadmin')
  if (permission ? hasPermission(access, permission) : access.kind === 'owner') return access
  redirect(firstAdminHref(access))
}

/** Çalışanın açabildiği ilk admin sayfası (menü sırasıyla); hiç yetkisi yoksa bekleme sayfası. */
export function firstAdminHref(access: AdminAccessSummary): string {
  if (access.kind === 'owner') return '/admin'
  for (const p of ADMIN_PERMISSIONS) {
    if (access.permissions.includes(p.id)) return ADMIN_HOME[p.id]
  }
  return '/admin/yetki-yok'
}

const ADMIN_HOME: Record<AdminPermission, string> = {
  users: '/admin',
  'users-delete': '/admin',
  'users-contact': '/admin',
  sponsorship: '/admin/sponsorluk',
  support: '/admin/support',
  feedback: '/admin/feedback',
  reports: '/admin/messages',
  appeals: '/admin/appeals',
  disputes: '/admin/disputes',
  adverts: '/admin/adverts',
  notify: '/admin/notifications',
  tasks: '/admin/tasks',
  'content-plan': '/admin/icerik-plani',
  'weekly-preview': '/admin/weekly-preview',
  limits: '/admin/limits',
  influcash: '/admin/influcash',
  billing: '/admin/billing',
  'api-keys': '/admin/api-keys',
  'manual-connect': '/admin/manual-connect',
}
