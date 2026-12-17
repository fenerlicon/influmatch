// Telefon numarası biçimi (web lib/account/phone-shared.ts ile aynı tutulmalı; tests/mobile-parity.test.ts denetler).
export const PHONE_REQUIRED_ERROR = 'Telefon numaranı gir.';
export const PHONE_INVALID_ERROR = 'Geçerli bir telefon numarası gir (ör. 0532 123 45 67).';

export const PHONE_PURPOSE_NOTE =
    'Numaranızı, uygulama içinden size ulaşamadığımız ve gecikmeden iletişim kurmamız gereken hesap veya iş birliği işlemlerinde kullanırız. Diğer üyeler numaranızı görmez; görevli yönetici erişimi kaydedilir ve altyapı sağlayıcılarımız numarayı hizmetin sunulması için işler (Aydınlatma Metni).';
export const PHONE_FIELD_LABEL = 'Telefon numarası (isteğe bağlı)';

export function normalizeOptionalPhone(raw) {
    if (typeof raw !== 'string' || !raw.trim()) return { phone: null };
    return normalizePhone(raw);
}

export function normalizePhone(raw) {
    const input = typeof raw === 'string' ? raw.trim() : '';
    if (!input) return { error: PHONE_REQUIRED_ERROR };
    if (!/^[+0-9\s().-]+$/.test(input)) return { error: PHONE_INVALID_ERROR };
    let digits = input.replace(/[^0-9]/g, '');
    const plus = input.startsWith('+');
    if (!plus && digits.startsWith('00')) digits = digits.slice(2);
    else if (!plus) {
        if (digits.length === 11 && digits.startsWith('0')) digits = `90${digits.slice(1)}`;
        else if (digits.length === 10 && digits.startsWith('5')) digits = `90${digits}`;
    }
    if (digits.startsWith('90')) {
        if (!/^90[2-9][0-9]{9}$/.test(digits)) return { error: PHONE_INVALID_ERROR };
        return { phone: `+${digits}` };
    }
    if (!/^[1-9][0-9]{7,14}$/.test(digits)) return { error: PHONE_INVALID_ERROR };
    return { phone: `+${digits}` };
}

export function formatPhone(phone) {
    if (!phone) return '';
    const m = phone.match(/^\+90(\d{3})(\d{3})(\d{2})(\d{2})$/);
    return m ? `+90 ${m[1]} ${m[2]} ${m[3]} ${m[4]}` : phone;
}
