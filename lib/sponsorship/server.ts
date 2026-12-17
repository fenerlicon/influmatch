import type { SupabaseClient } from '@supabase/supabase-js'
import { sendEmail } from '@/lib/notifications/email'
import { cleanPermissions } from '@/lib/admin/permissions'
import {
  DEFAULT_SETTINGS,
  availableSlots,
  formatSlot,
  normalizePhone,
  requesterLabel,
  serviceLabel,
  validateRequest,
  type DaySlots,
  type RequestInput,
  type RequestStatus,
  type SponsorshipSettings,
} from '@/lib/sponsorship/shared'

// Influmatch Sponsorluk görüşme talepleri: veritabanı işleri (2026-12-17). Hepsi service role istemcisiyle çağrılır;
// yetki kontrolü çağıran tarafta (form herkese açık; admin işlemleri requireAdminPermission('sponsorship')).
// Tablolar: supabase/migrations/20261217000020_sponsorship_requests.sql.

export type SponsorshipRequest = {
  id: string
  createdAt: string
  requesterType: string
  service: string
  company: string
  contactName: string
  email: string
  phone: string
  description: string
  slotStart: string
  slotEnd: string
  status: RequestStatus
  assignedTo: string | null
  adminNotes: string | null
}

export type SponsorshipBlock = { id: string; start: string; end: string; note: string | null }

const hhmm = (t: string | null | undefined, fallback: string) => (t ? t.slice(0, 5) : fallback)

export async function loadSettings(admin: SupabaseClient): Promise<SponsorshipSettings> {
  const { data } = await admin.from('sponsorship_settings').select('*').eq('id', 1).maybeSingle()
  if (!data) return DEFAULT_SETTINGS
  return {
    weekdays: Array.isArray(data.weekdays) ? (data.weekdays as number[]) : DEFAULT_SETTINGS.weekdays,
    dayStart: hhmm(data.day_start as string, DEFAULT_SETTINGS.dayStart),
    dayEnd: hhmm(data.day_end as string, DEFAULT_SETTINGS.dayEnd),
    slotMinutes: Number(data.slot_minutes) || DEFAULT_SETTINGS.slotMinutes,
    minNoticeHours: Number(data.min_notice_hours ?? DEFAULT_SETTINGS.minNoticeHours),
    horizonDays: Number(data.horizon_days) || DEFAULT_SETTINGS.horizonDays,
    accepting: data.accepting !== false,
  }
}

export async function loadBlocks(admin: SupabaseClient, fromIso = new Date().toISOString()): Promise<SponsorshipBlock[]> {
  const { data } = await admin.from('sponsorship_blocks').select('id, starts_at, ends_at, note').gte('ends_at', fromIso).order('starts_at')
  return (data ?? []).map((b) => ({ id: b.id as string, start: b.starts_at as string, end: b.ends_at as string, note: (b.note as string) ?? null }))
}

/** Formda gösterilecek boş saatler. Tablo yoksa (SQL henüz çalışmadı) `null`: form e-posta bağlantısına düşer. */
export async function loadAvailability(admin: SupabaseClient): Promise<{ settings: SponsorshipSettings; days: DaySlots[] } | null> {
  const { error: probe } = await admin.from('sponsorship_settings').select('id').limit(1)
  if (probe) return null
  const settings = await loadSettings(admin)
  const now = new Date()
  const [{ data: taken }, blocks] = await Promise.all([
    admin.from('sponsorship_requests').select('slot_start').in('status', ['new', 'confirmed']).gte('slot_start', now.toISOString()),
    loadBlocks(admin, now.toISOString()),
  ])
  const days = availableSlots(
    settings,
    (taken ?? []).map((r) => r.slot_start as string),
    blocks.map((b) => ({ start: b.start, end: b.end })),
    now,
  )
  return { settings, days }
}

/** Görüşme talebini kaydeder; seçilen saat yeniden doğrulanır. Ardından ekip bilgilendirilir, talep edene onay e-postası gider. */
export async function createRequest(
  admin: SupabaseClient,
  input: RequestInput,
): Promise<{ ok: true; slotLabel: string } | { ok: false; error: string; field?: keyof RequestInput; slotTaken?: boolean }> {
  // Bot tuzağı doluysa başarı gibi davranılır (bota ipucu verilmez), kayıt yazılmaz.
  if (input.website) return { ok: true, slotLabel: '' }
  const errors = validateRequest(input)
  if (errors) {
    const field = Object.keys(errors)[0] as keyof RequestInput
    return { ok: false, error: errors[field] ?? 'Formu kontrol edin.', field }
  }

  const email = input.email.trim().toLowerCase()
  // Aynı e-postadan 24 saatte en fazla 3 talep.
  const since = new Date(Date.now() - 24 * 3_600_000).toISOString()
  const { count } = await admin.from('sponsorship_requests').select('id', { count: 'exact', head: true }).ilike('email', email).gte('created_at', since)
  if ((count ?? 0) >= 3) return { ok: false, error: 'Bu e-postayla bugün yeterince talep aldık. Ekibimiz size dönecek.' }

  const availability = await loadAvailability(admin)
  if (!availability) return { ok: false, error: 'Görüşme takvimi şu an kullanılamıyor. Lütfen e-postayla yazın.' }
  const wanted = new Date(input.slotStart).getTime()
  const slot = availability.days.flatMap((d) => d.slots).find((s) => new Date(s.start).getTime() === wanted)
  if (!slot) return { ok: false, error: 'Seçtiğiniz saat artık uygun değil. Lütfen başka bir saat seçin.', field: 'slotStart', slotTaken: true }

  const { data: row, error } = await admin
    .from('sponsorship_requests')
    .insert({
      requester_type: input.requesterType,
      service: input.service,
      company: input.company.trim().slice(0, 120),
      contact_name: input.contactName.trim().slice(0, 80),
      email,
      phone: normalizePhone(input.phone),
      description: input.description.trim().slice(0, 1500),
      slot_start: new Date(slot.start).toISOString(),
      slot_end: slot.end,
      privacy_ack_at: new Date().toISOString(),
    })
    .select('id')
    .single()
  if (error) {
    if (error.code === '23505') return { ok: false, error: 'Bu saat az önce doldu. Lütfen başka bir saat seçin.', field: 'slotStart', slotTaken: true }
    console.error('[sponsorship] talep yazılamadı:', error.message)
    return { ok: false, error: 'Talebiniz kaydedilemedi. Lütfen tekrar deneyin ya da e-postayla yazın.' }
  }

  const slotLabel = formatSlot(slot.start)
  await Promise.allSettled([
    notifyTeam(admin, row.id as string, input, slotLabel),
    sendEmail({
      to: [email],
      subject: 'Influmatch Sponsorluk: görüşme talebiniz alındı',
      text: [
        `Merhaba ${input.contactName.trim()},`,
        '',
        `Görüşme talebinizi aldık. Seçtiğiniz zaman: ${slotLabel} (Türkiye saati).`,
        'Ekibimiz görüşmeyi teyit etmek için sizinle iletişime geçecek.',
        '',
        `Konu: ${serviceLabel(input.service)}`,
        `Firma / program: ${input.company.trim()}`,
        '',
        'Bir değişiklik olursa bu e-postayı yanıtlayabilir ya da info@influmatch.net adresine yazabilirsiniz.',
        '',
        'Influmatch',
      ].join('\n'),
    }),
  ])
  return { ok: true, slotLabel }
}

/** Yöneticilere ve "sponsorship" yetkili aktif çalışanlara site içi bildirim + e-posta. */
async function notifyTeam(admin: SupabaseClient, requestId: string, input: RequestInput, slotLabel: string) {
  const [{ data: owners }, { data: staff }] = await Promise.all([
    admin.from('users').select('id, email').eq('role', 'admin'),
    admin.from('admin_staff').select('user_id, permissions, active, user:user_id(email)').eq('active', true),
  ])
  const recipients = new Map<string, string | null>()
  for (const o of owners ?? []) recipients.set(o.id as string, (o.email as string) ?? null)
  for (const s of (staff ?? []) as unknown as Array<{ user_id: string; permissions: unknown; user: { email: string | null } | null }>) {
    if (cleanPermissions(s.permissions).includes('sponsorship')) recipients.set(s.user_id, s.user?.email ?? null)
  }
  if (recipients.size === 0) return
  const title = 'Yeni sponsorluk görüşme talebi'
  const message = `${input.company.trim()} (${requesterLabel(input.requesterType)}) · ${serviceLabel(input.service)} · ${slotLabel}`
  const link = `/admin/sponsorluk?talep=${requestId}`
  await admin.from('notifications').insert(Array.from(recipients.keys()).map((userId) => ({ user_id: userId, title, message, type: 'info', link })))
  const emails = Array.from(recipients.values()).filter((e): e is string => !!e)
  if (emails.length) {
    const base = (process.env.NEXT_PUBLIC_SITE_URL || 'https://influmatch.net').replace(/\/+$/, '')
    await sendEmail({
      to: emails,
      subject: `${title}: ${input.company.trim()}`,
      text: [`${message}`, '', `Ayrıntı ve iletişim bilgileri panelde: ${base}${link}`].join('\n'),
    })
  }
}

type Row = Record<string, unknown>
const toRequest = (r: Row): SponsorshipRequest => ({
  id: r.id as string,
  createdAt: r.created_at as string,
  requesterType: r.requester_type as string,
  service: r.service as string,
  company: r.company as string,
  contactName: r.contact_name as string,
  email: r.email as string,
  phone: r.phone as string,
  description: r.description as string,
  slotStart: r.slot_start as string,
  slotEnd: r.slot_end as string,
  status: r.status as RequestStatus,
  assignedTo: (r.assigned_to as string) ?? null,
  adminNotes: (r.admin_notes as string) ?? null,
})

export async function listRequests(admin: SupabaseClient): Promise<SponsorshipRequest[]> {
  const { data, error } = await admin.from('sponsorship_requests').select('*').order('slot_start', { ascending: true }).limit(500)
  if (error) throw new Error(error.message)
  return (data ?? []).map(toRequest)
}

export async function countNewRequests(admin: SupabaseClient): Promise<number> {
  const { count, error } = await admin.from('sponsorship_requests').select('id', { count: 'exact', head: true }).eq('status', 'new')
  return error ? 0 : count ?? 0
}

export async function updateRequest(
  admin: SupabaseClient,
  id: string,
  patch: { status?: unknown; adminNotes?: unknown; assignedTo?: unknown },
): Promise<{ ok: true } | { ok: false; error: string }> {
  const update: Row = { updated_at: new Date().toISOString() }
  if (patch.status !== undefined) {
    if (!['new', 'confirmed', 'done', 'cancelled'].includes(String(patch.status))) return { ok: false, error: 'Geçersiz durum.' }
    update.status = patch.status
  }
  if (patch.adminNotes !== undefined) update.admin_notes = typeof patch.adminNotes === 'string' ? patch.adminNotes.trim().slice(0, 4000) || null : null
  if (patch.assignedTo !== undefined) update.assigned_to = typeof patch.assignedTo === 'string' && patch.assignedTo ? patch.assignedTo : null
  const { error } = await admin.from('sponsorship_requests').update(update).eq('id', id)
  if (error) {
    if (error.code === '23505') return { ok: false, error: 'Bu saatte başka bir açık görüşme var; önce onu iptal edin.' }
    return { ok: false, error: `Kaydedilemedi: ${error.message}` }
  }
  return { ok: true }
}

export async function saveSettings(admin: SupabaseClient, actorId: string, input: Partial<SponsorshipSettings>): Promise<{ ok: true } | { ok: false; error: string }> {
  const weekdays = Array.isArray(input.weekdays) ? Array.from(new Set(input.weekdays.map(Number).filter((d) => d >= 1 && d <= 7))).sort() : undefined
  const time = /^([01]\d|2[0-3]):[0-5]\d$/
  if (input.dayStart !== undefined && !time.test(input.dayStart)) return { ok: false, error: 'Başlangıç saati geçersiz.' }
  if (input.dayEnd !== undefined && !time.test(input.dayEnd)) return { ok: false, error: 'Bitiş saati geçersiz.' }
  if (input.dayStart && input.dayEnd && input.dayStart >= input.dayEnd) return { ok: false, error: 'Bitiş saati başlangıçtan sonra olmalı.' }
  if (weekdays && weekdays.length === 0) return { ok: false, error: 'En az bir gün seçin.' }
  const { error } = await admin
    .from('sponsorship_settings')
    .upsert({
      id: 1,
      ...(weekdays ? { weekdays } : {}),
      ...(input.dayStart ? { day_start: input.dayStart } : {}),
      ...(input.dayEnd ? { day_end: input.dayEnd } : {}),
      ...(input.slotMinutes ? { slot_minutes: input.slotMinutes } : {}),
      ...(input.minNoticeHours !== undefined ? { min_notice_hours: input.minNoticeHours } : {}),
      ...(input.horizonDays ? { horizon_days: input.horizonDays } : {}),
      ...(typeof input.accepting === 'boolean' ? { accepting: input.accepting } : {}),
      updated_by: actorId,
      updated_at: new Date().toISOString(),
    })
  if (error) return { ok: false, error: `Kaydedilemedi: ${error.message}` }
  return { ok: true }
}

export async function addBlock(admin: SupabaseClient, actorId: string, input: { start: string; end: string; note?: string }) {
  const start = new Date(input.start)
  const end = new Date(input.end)
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || start >= end) return { ok: false as const, error: 'Başlangıç bitişten önce olmalı.' }
  const { error } = await admin
    .from('sponsorship_blocks')
    .insert({ starts_at: start.toISOString(), ends_at: end.toISOString(), note: input.note?.trim().slice(0, 120) || null, created_by: actorId })
  return error ? { ok: false as const, error: `Kaydedilemedi: ${error.message}` } : { ok: true as const }
}

export async function removeBlock(admin: SupabaseClient, id: string) {
  const { error } = await admin.from('sponsorship_blocks').delete().eq('id', id)
  return error ? { ok: false as const, error: 'Silinemedi.' } : { ok: true as const }
}
