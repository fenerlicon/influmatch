// 18 yaş kontrolü (2026-12-07 sahip kararı; hukuk görüşü: yalnızca sözleşme beyanı değil, kimlik istemeden ölçülü kontrol).
// İstemci + sunucu ortak saf kod. Mobil kopya mobile-app/constants/age.js (tests/mobile-parity.test.ts denetler).
// Doğum yılı yalnızca kontrol için kullanılır, saklanmaz; kayda yalnızca onay + politika sürümü geçer (consent_records age_18_plus).

export const MIN_AGE = 18
/** Yaş politikası sürümü (kural değişirse tarih değişir, herkes yeniden onaylar). */
export const AGE_POLICY_VERSION = '2026-12-07'
export const AGE_CONFIRM_LABEL = '18 yaşını doldurduğumu beyan ederim.'
export const AGE_NOTE = 'Influmatch yalnızca 18 yaşını doldurmuş kişiler içindir. Doğum yılın yalnızca bu kontrol için sorulur, saklanmaz.'
export const AGE_UNDERAGE_ERROR =
  'Influmatch 18 yaşını doldurmamış kişilere açık değil. Hesabını silmek istersen destek@influmatch.net adresine yazabilirsin.'

/** Seçilebilir doğum yılları: en yeni yıl (bu yıl - 18) başta, 100 yıl geriye. */
export function birthYearOptions(now: Date = new Date()): number[] {
  const newest = now.getFullYear() - MIN_AGE
  return Array.from({ length: 83 }, (_, i) => newest - i)
}

export function checkAge(input: { birthYear: unknown; confirmed: unknown }, now: Date = new Date()): { ok: true } | { error: string } {
  const year = typeof input.birthYear === 'string' ? Number.parseInt(input.birthYear, 10) : input.birthYear
  if (typeof year !== 'number' || !Number.isInteger(year)) return { error: 'Doğum yılını seç.' }
  const current = now.getFullYear()
  if (year < current - 100 || year > current) return { error: 'Geçerli bir doğum yılı seç.' }
  if (year > current - MIN_AGE) return { error: AGE_UNDERAGE_ERROR }
  if (input.confirmed !== true) return { error: '18 yaşını doldurduğunu onayla.' }
  return { ok: true }
}
