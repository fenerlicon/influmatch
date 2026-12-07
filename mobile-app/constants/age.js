// 18 yaş kontrolü (web lib/age-shared.ts ile aynı tutulmalı; tests/mobile-parity.test.ts denetler).
export const MIN_AGE = 18;
export const AGE_POLICY_VERSION = '2026-12-07';
export const AGE_CONFIRM_LABEL = '18 yaşını doldurduğumu beyan ederim.';
export const AGE_NOTE = 'Influmatch yalnızca 18 yaşını doldurmuş kişiler içindir. Doğum yılın yalnızca bu kontrol için sorulur, saklanmaz.';
export const AGE_UNDERAGE_ERROR =
    'Influmatch 18 yaşını doldurmamış kişilere açık değil. Hesabını silmek istersen destek@influmatch.net adresine yazabilirsin.';

export function birthYearOptions(now = new Date()) {
    const newest = now.getFullYear() - MIN_AGE;
    return Array.from({ length: 83 }, (_, i) => newest - i);
}

export function checkAge(input, now = new Date()) {
    const year = typeof input?.birthYear === 'string' ? Number.parseInt(input.birthYear, 10) : input?.birthYear;
    if (typeof year !== 'number' || !Number.isInteger(year)) return { error: 'Doğum yılını seç.' };
    const current = now.getFullYear();
    if (year < current - 100 || year > current) return { error: 'Geçerli bir doğum yılı seç.' };
    if (year > current - MIN_AGE) return { error: AGE_UNDERAGE_ERROR };
    if (input?.confirmed !== true) return { error: '18 yaşını doldurduğunu onayla.' };
    return { ok: true };
}
