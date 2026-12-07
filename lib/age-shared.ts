// 18 yaş kontrolü (2026-12-07 sahip kararı; hukuk görüşü: yalnızca sözleşme beyanı değil, kimlik istemeden ölçülü kontrol).
// İstemci + sunucu ortak saf kod. Mobil kopya mobile-app/constants/age.js (tests/mobile-parity.test.ts denetler).
// Doğum yılı (sınır yılda ay + gün) yalnızca kontrol için kullanılır, saklanmaz; kayda yalnızca onay + politika sürümü geçer
// (consent_records age_18_plus). Metinler avukat T3.d (2026-12-07): sınır yıldaki kişinin 18. doğum günü kontrol edilir.

export const MIN_AGE = 18
/** Yaş politikası sürümü (kural değişirse tarih değişir, herkes yeniden onaylar). */
export const AGE_POLICY_VERSION = '2026-12-07.2'
export const AGE_CONFIRM_LABEL = '18 yaşımı doldurduğumu beyan ederim.'
export const AGE_NOTE =
  'Influmatch’i yalnızca 18 yaşını doldurmuş kişiler kullanabilir. Yaş kontrolü için girdiğiniz doğum bilgileri saklanmaz; yalnızca beyanınız, sürümü ve zamanı kaydedilir.'
export const AGE_UNDERAGE_ERROR =
  'Influmatch 18 yaşını doldurmamış kişilere açık değil. Hesabını silmek istersen destek@influmatch.net adresine yazabilirsin.'

/** Seçilebilir doğum yılları: en yeni yıl (bu yıl - 18) başta, 100 yıl geriye. */
export function birthYearOptions(now: Date = new Date()): number[] {
  const newest = now.getFullYear() - MIN_AGE
  return Array.from({ length: 83 }, (_, i) => newest - i)
}

/** Doğum yılı 18 yaşın sınır yılıysa (bu yıl - 18) ay ve gün de sorulur. */
export function needsBirthDay(birthYear: unknown, now: Date = new Date()): boolean {
  const year = typeof birthYear === 'string' ? Number.parseInt(birthYear, 10) : birthYear
  return year === now.getFullYear() - MIN_AGE
}

export function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate()
}

function toInt(value: unknown): number | null {
  const n = typeof value === 'string' ? Number.parseInt(value, 10) : value
  return typeof n === 'number' && Number.isInteger(n) ? n : null
}

export function checkAge(
  input: { birthYear: unknown; birthMonth?: unknown; birthDay?: unknown; confirmed: unknown },
  now: Date = new Date(),
): { ok: true } | { error: string } {
  const year = toInt(input.birthYear)
  if (year === null) return { error: 'Doğum yılını seç.' }
  const current = now.getFullYear()
  if (year < current - 100 || year > current) return { error: 'Geçerli bir doğum yılı seç.' }
  if (year > current - MIN_AGE) return { error: AGE_UNDERAGE_ERROR }
  if (year === current - MIN_AGE) {
    const month = toInt(input.birthMonth)
    const day = toInt(input.birthDay)
    if (month === null || day === null) return { error: 'Doğum ayını ve gününü seç.' }
    if (month < 1 || month > 12 || day < 1 || day > daysInMonth(year, month)) return { error: 'Geçerli bir doğum tarihi seç.' }
    const nowMonth = now.getMonth() + 1
    const passed = month < nowMonth || (month === nowMonth && day <= now.getDate())
    if (!passed) return { error: AGE_UNDERAGE_ERROR }
  }
  if (input.confirmed !== true) return { error: '18 yaşını doldurduğunu onayla.' }
  return { ok: true }
}
