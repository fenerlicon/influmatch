// Influmatch Sponsorluk görüşme talepleri: istemci ve sunucunun ortak tanımları (2026-12-17).
// Takvim mantığı (saat aralıkları) aynı dosyada: saf fonksiyonlar, veritabanı yok.

export const SERVICES = [
  { id: 'program_sponsorship', label: 'Program / yayın sponsorluğu', hint: 'Markam bir programa, podcast’e ya da yayıncıya sponsor olmak istiyor' },
  { id: 'managed_campaign', label: 'Yönetilen UGC / influencer kampanyası', hint: 'Kampanyamızı baştan sona Influmatch yürütsün' },
  { id: 'find_sponsor', label: 'Programıma sponsor arıyorum', hint: 'YouTube programı, podcast ya da yayın için' },
  { id: 'other', label: 'Diğer', hint: 'Kısa açıklamada anlatın' },
] as const
export type SponsorshipService = (typeof SERVICES)[number]['id']

export const REQUESTER_TYPES = [
  { id: 'brand', label: 'Sponsor olmak istiyorum', short: 'Marka · sponsor olmak istiyor' },
  { id: 'program', label: 'Sponsor bulmak istiyorum', short: 'Program · sponsor arıyor' },
] as const
export type RequesterType = (typeof REQUESTER_TYPES)[number]['id']

export const STATUSES = [
  { id: 'new', label: 'Yeni', tone: 'gold' },
  { id: 'confirmed', label: 'Görüşme teyit edildi', tone: 'info' },
  { id: 'done', label: 'Görüşüldü', tone: 'success' },
  { id: 'cancelled', label: 'İptal', tone: 'neutral' },
] as const
export type RequestStatus = (typeof STATUSES)[number]['id']

export const serviceLabel = (id: string) => SERVICES.find((s) => s.id === id)?.label ?? id
export const requesterLabel = (id: string) => REQUESTER_TYPES.find((s) => s.id === id)?.short ?? id
export const statusOf = (id: string) => STATUSES.find((s) => s.id === id) ?? STATUSES[0]

export type SponsorshipSettings = {
  weekdays: number[]
  dayStart: string // "10:00"
  dayEnd: string
  slotMinutes: number
  minNoticeHours: number
  horizonDays: number
  accepting: boolean
}

export const DEFAULT_SETTINGS: SponsorshipSettings = {
  weekdays: [1, 2, 3, 4, 5],
  dayStart: '10:00',
  dayEnd: '18:00',
  slotMinutes: 30,
  minNoticeHours: 24,
  horizonDays: 21,
  accepting: true,
}

export type Slot = { start: string; end: string } // ISO, +03:00
export type DaySlots = { date: string; label: string; weekday: string; slots: Slot[] }

// Türkiye saati: UTC+3, yaz saati uygulaması yok.
const TR_OFFSET_MIN = 180
const pad = (n: number) => String(n).padStart(2, '0')
const toMinutes = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number)
  return h * 60 + (m || 0)
}
const WEEKDAYS = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi']
const MONTHS = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık']

/** ISO zaman → "18 Aralık Perşembe, 14:30" (Türkiye saati). */
export function formatSlot(iso: string, withDay = true): string {
  const d = new Date(new Date(iso).getTime() + TR_OFFSET_MIN * 60_000)
  const time = `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`
  if (!withDay) return time
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${WEEKDAYS[d.getUTCDay()]}, ${time}`
}

/**
 * Önümüzdeki günlerin boş görüşme saatleri. `taken` dolu saat başlangıçları (ISO), `blocks` kapalı aralıklar.
 * Saf fonksiyon: sunucu formu gösterirken ve talep kaydederken aynı sonucu üretir (seçilen saat yeniden doğrulanır).
 */
export function availableSlots(
  settings: SponsorshipSettings,
  taken: string[],
  blocks: Array<{ start: string; end: string }>,
  now: Date = new Date(),
): DaySlots[] {
  if (!settings.accepting) return []
  const takenSet = new Set(taken.map((t) => new Date(t).getTime()))
  const blockRanges = blocks.map((b) => [new Date(b.start).getTime(), new Date(b.end).getTime()] as const)
  const earliest = now.getTime() + settings.minNoticeHours * 3_600_000
  const startMin = toMinutes(settings.dayStart)
  const endMin = toMinutes(settings.dayEnd)
  const step = settings.slotMinutes

  // Türkiye'deki bugünün tarihi
  const trNow = new Date(now.getTime() + TR_OFFSET_MIN * 60_000)
  const days: DaySlots[] = []
  for (let i = 0; i <= settings.horizonDays; i++) {
    const day = new Date(Date.UTC(trNow.getUTCFullYear(), trNow.getUTCMonth(), trNow.getUTCDate() + i))
    const iso = day.getUTCDay() === 0 ? 7 : day.getUTCDay()
    if (!settings.weekdays.includes(iso)) continue
    const date = `${day.getUTCFullYear()}-${pad(day.getUTCMonth() + 1)}-${pad(day.getUTCDate())}`
    const slots: Slot[] = []
    for (let m = startMin; m + step <= endMin; m += step) {
      const startUtc = Date.UTC(day.getUTCFullYear(), day.getUTCMonth(), day.getUTCDate(), 0, m) - TR_OFFSET_MIN * 60_000
      const endUtc = startUtc + step * 60_000
      if (startUtc < earliest) continue
      if (takenSet.has(startUtc)) continue
      if (blockRanges.some(([a, b]) => startUtc < b && endUtc > a)) continue
      slots.push({ start: `${date}T${pad(Math.floor(m / 60))}:${pad(m % 60)}:00+03:00`, end: new Date(endUtc).toISOString() })
    }
    if (slots.length) days.push({ date, label: `${day.getUTCDate()} ${MONTHS[day.getUTCMonth()]}`, weekday: WEEKDAYS[day.getUTCDay()], slots })
  }
  return days
}

export type RequestInput = {
  requesterType: string
  service: string
  company: string
  contactName: string
  email: string
  phone: string
  description: string
  slotStart: string
  privacyAck: boolean
  /** Bot tuzağı: görünmez alan, dolu gelirse talep sessizce yok sayılır. */
  website?: string
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export function normalizePhone(raw: string): string {
  return raw.replace(/[^\d+]/g, '').replace(/(?!^)\+/g, '')
}

/** Form doğrulaması (istemcide anında, sunucuda yeniden). Hata yoksa null. */
export function validateRequest(input: RequestInput): Partial<Record<keyof RequestInput, string>> | null {
  const e: Partial<Record<keyof RequestInput, string>> = {}
  if (!REQUESTER_TYPES.some((t) => t.id === input.requesterType)) e.requesterType = 'Seçin.'
  if (!SERVICES.some((s) => s.id === input.service)) e.service = 'Hizmeti seçin.'
  if (input.company.trim().length < 2) e.company = 'Firma ya da program adını yazın.'
  if (input.contactName.trim().length < 2) e.contactName = 'Adınızı yazın.'
  if (!EMAIL.test(input.email.trim())) e.email = 'Geçerli bir e-posta yazın.'
  const digits = normalizePhone(input.phone).replace('+', '')
  if (digits.length < 10 || digits.length > 15) e.phone = 'Geçerli bir telefon numarası yazın.'
  const desc = input.description.trim()
  if (desc.length < 10) e.description = 'Birkaç cümleyle anlatın (en az 10 karakter).'
  if (desc.length > 1500) e.description = 'En fazla 1500 karakter.'
  if (!input.slotStart) e.slotStart = 'Görüşme saati seçin.'
  if (!input.privacyAck) e.privacyAck = 'Devam etmek için onaylayın.'
  return Object.keys(e).length ? e : null
}
