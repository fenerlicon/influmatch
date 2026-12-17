import type { SupabaseClient } from '@supabase/supabase-js'
import { sendEmail } from '@/lib/notifications/email'
import { cleanPermissions, type AdminPermission } from '@/lib/admin/permissions'

// Çalışan (mini yönetici) hesapları (2026-12-17). Yalnızca yönetici çağırır (app/admin/staff/actions.ts).
// Hesap Supabase Auth'ta e-posta onaylı açılır, users.role = 'staff' yapılır, yetkiler admin_staff'a yazılır.
// Şifreyi çalışan kendisi belirler: "şifre belirleme" bağlantısı (recovery, token_hash) Resend ile gönderilir ve
// mevcut /auth/callback → /auth/update-password akışından geçer. Yönetici şifre görmez, girmez.

export type StaffRow = {
  userId: string
  name: string
  email: string | null
  title: string | null
  permissions: AdminPermission[]
  active: boolean
  createdAt: string
  lastSignInAt: string | null
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

function siteBase() {
  return (process.env.NEXT_PUBLIC_SITE_URL || 'https://influmatch.net').replace(/\/+$/, '')
}

export async function listStaff(admin: SupabaseClient): Promise<StaffRow[]> {
  const { data: rows, error } = await admin
    .from('admin_staff')
    .select('user_id, permissions, active, title, created_at, user:user_id(full_name, email)')
    .order('created_at', { ascending: true })
  if (error) throw new Error(error.message)
  const list = (rows ?? []) as unknown as Array<{
    user_id: string
    permissions: unknown
    active: boolean
    title: string | null
    created_at: string
    user: { full_name: string | null; email: string | null } | null
  }>
  // Son giriş: Auth kayıtlarından (çalışan sayısı küçük; tek tek okunur).
  const signIns = await Promise.all(
    list.map(async (r) => {
      const { data } = await admin.auth.admin.getUserById(r.user_id)
      return data?.user?.last_sign_in_at ?? null
    }),
  )
  return list.map((r, i) => ({
    userId: r.user_id,
    name: r.user?.full_name || r.user?.email || 'Çalışan',
    email: r.user?.email ?? null,
    title: r.title,
    permissions: cleanPermissions(r.permissions),
    active: r.active,
    createdAt: r.created_at,
    lastSignInAt: signIns[i],
  }))
}

async function logStaff(admin: SupabaseClient, staffId: string, actorId: string, action: string, detail: Record<string, unknown> = {}) {
  await admin.from('admin_staff_log').insert({ staff_id: staffId, actor_id: actorId, action, detail })
}

/** Şifre belirleme bağlantısını üretir ve e-postayla gönderir. */
export async function sendStaffAccessEmail(admin: SupabaseClient, email: string, name: string, isNew: boolean): Promise<{ ok: true } | { ok: false; error: string }> {
  const { data, error } = await admin.auth.admin.generateLink({ type: 'recovery', email })
  const hashed = data?.properties?.hashed_token
  if (error || !hashed) return { ok: false, error: 'Giriş bağlantısı oluşturulamadı.' }
  const link = `${siteBase()}/auth/callback?token_hash=${encodeURIComponent(hashed)}&type=recovery`
  const subject = isNew ? 'Influmatch yönetim paneline davet edildin' : 'Influmatch yönetim paneli: şifre belirleme bağlantın'
  const text = [
    `Merhaba ${name},`,
    '',
    isNew
      ? 'Influmatch yönetim paneli için sana bir çalışan hesabı açıldı. Aşağıdaki bağlantıdan şifreni belirle; ardından influmatch.net/admin adresinden kendi e-postan ve şifrenle giriş yapabilirsin.'
      : 'Influmatch yönetim paneli için yeni şifre belirleme bağlantın aşağıda.',
    '',
    link,
    '',
    'Bağlantı kısa süre geçerlidir ve yalnızca bir kez kullanılabilir. Bu e-postayı beklemiyorsan dikkate alma.',
  ].join('\n')
  const sent = await sendEmail({ to: [email], subject, text })
  if (!sent.sent) return { ok: false, error: `E-posta gönderilemedi: ${sent.reason}` }
  return { ok: true }
}

export async function createStaff(
  admin: SupabaseClient,
  actorId: string,
  input: { name: unknown; email: unknown; title: unknown; permissions: unknown },
): Promise<{ ok: true; userId: string; emailSent: boolean; warning?: string } | { ok: false; error: string }> {
  const name = typeof input.name === 'string' ? input.name.trim().slice(0, 80) : ''
  const email = typeof input.email === 'string' ? input.email.trim().toLowerCase() : ''
  const title = typeof input.title === 'string' ? input.title.trim().slice(0, 60) || null : null
  const permissions = cleanPermissions(input.permissions)
  if (name.length < 2) return { ok: false, error: 'Ad soyad girin.' }
  if (!EMAIL.test(email)) return { ok: false, error: 'Geçerli bir e-posta girin.' }

  // Var olan bir kullanıcı (influencer / marka) çalışana dönüştürülmez: ayrı bir e-posta istenir.
  const { data: existing } = await admin.from('users').select('id').eq('email', email).maybeSingle()
  if (existing) return { ok: false, error: 'Bu e-posta başka bir Influmatch hesabında kayıtlı. Çalışan için ayrı bir e-posta kullanın.' }

  const { data: created, error: createError } = await admin.auth.admin.createUser({
    email,
    email_confirm: true,
    user_metadata: { full_name: name },
  })
  if (createError || !created.user) {
    const msg = createError?.message?.toLowerCase() ?? ''
    if (msg.includes('already') || msg.includes('registered')) return { ok: false, error: 'Bu e-posta başka bir hesapta kayıtlı.' }
    return { ok: false, error: 'Hesap oluşturulamadı.' }
  }
  const userId = created.user.id

  // Tetikleyici satırı "influencer" açar; çalışan rolüne çevrilir (kayıt formundan bu rol seçilemez).
  const { error: roleError } = await admin
    .from('users')
    .upsert({ id: userId, email, full_name: name, role: 'staff', verification_status: 'verified' }, { onConflict: 'id' })
  if (roleError) {
    await admin.auth.admin.deleteUser(userId)
    return { ok: false, error: `Hesap rolü ayarlanamadı: ${roleError.message}` }
  }
  const { error: staffError } = await admin.from('admin_staff').insert({ user_id: userId, permissions, title, created_by: actorId })
  if (staffError) {
    await admin.auth.admin.deleteUser(userId)
    return { ok: false, error: `Yetkiler kaydedilemedi: ${staffError.message}` }
  }
  await logStaff(admin, userId, actorId, 'created', { permissions, title })

  const sent = await sendStaffAccessEmail(admin, email, name, true)
  return sent.ok ? { ok: true, userId, emailSent: true } : { ok: true, userId, emailSent: false, warning: sent.error }
}

export async function updateStaff(
  admin: SupabaseClient,
  actorId: string,
  userId: string,
  input: { permissions?: unknown; active?: unknown; title?: unknown },
): Promise<{ ok: true } | { ok: false; error: string }> {
  const { data: row } = await admin.from('admin_staff').select('permissions, active').eq('user_id', userId).maybeSingle()
  if (!row) return { ok: false, error: 'Çalışan bulunamadı.' }
  const patch: Record<string, unknown> = { updated_at: new Date().toISOString() }
  if (input.permissions !== undefined) patch.permissions = cleanPermissions(input.permissions)
  if (typeof input.active === 'boolean') patch.active = input.active
  if (input.title !== undefined) patch.title = typeof input.title === 'string' ? input.title.trim().slice(0, 60) || null : null
  const { error } = await admin.from('admin_staff').update(patch).eq('user_id', userId)
  if (error) return { ok: false, error: `Kaydedilemedi: ${error.message}` }
  if (patch.permissions) await logStaff(admin, userId, actorId, 'permissions', { before: row.permissions, after: patch.permissions })
  if (typeof patch.active === 'boolean' && patch.active !== row.active) {
    // Pasif çalışan bir sonraki istekte panele giremez (yetki her istekte okunur: lib/admin/access.ts).
    await logStaff(admin, userId, actorId, patch.active ? 'activated' : 'deactivated')
  }
  return { ok: true }
}
