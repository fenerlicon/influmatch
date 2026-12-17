// Güvenli iş birliği (2026-11-23). Web'deki lib/collaborations/collaboration-trust-shared.ts ile aynı tutulmalı
// (tests/mobile-parity.test.ts denetler). Kurallar sunucuda; burada yalnızca ekran metinleri ve sınırlar.

export const COMMITMENT_VERSION = '2026-12-07';

// Avukat kontrolü bekliyor (docs/SYSTEM_MAP.md 15).
export const COMMITMENT_TEXT =
    'Onayladığım iş birliklerindeki ödeme, gönderim ve diğer yükümlülükleri kararlaştırılan koşullarda yerine getireceğimi kabul ederim. Onaylı kayıtları erişilebilirken indirebileceğimi, Influmatch’in ödeme garantisi vermediğini ve ihlal bildiriminde gerekçeli, itiraza açık hesap tedbiri uygulayabileceğini biliyorum.';

export const COMMITMENT_SHORT = 'Influmatch ödeme garantisi vermez; ihlal bildiriminde gerekçeli, itiraza açık hesap tedbiri uygulayabilir.';

export const COMMITMENT_CHECKBOX_LABEL = 'Marka taahhüdünü okudum ve kabul ediyorum.';

// Avukat S3 (2026-12-07) ekran metinleri.
export const DISPUTE_REPORT_NOTE =
    'Bu bildirim, Influmatch’in platform kuralları bakımından inceleme yapmasını sağlar; alacak veya teslim uyuşmazlığınızı hukuken karara bağlamaz. Yalnızca ilgili kanıtları ekleyin ve gerekli kayıtları kendi kullanımınız için indirin.';
export const BADGE_DISCLAIMER =
    'Mavi tik ve Zamanında Ödeme dâhil rozetler, doğrulama kurallarını veya geçmiş platform kayıtlarını yansıtır; kimlik, ödeme veya performans garantisi vermez.';

/** Sunucunun taahhüt eksikken döndürdüğü hata; bu metin gelince taahhüt penceresi açılır. */
export const COMMITMENT_REQUIRED_ERROR = 'Devam etmeden önce iş birliği taahhüdünü onaylaman gerekiyor.';

export const DISPUTE_RESPONSE_DAYS = 7;
// Ödeme teyidi süresi (saat; web lib/collaborations/collaboration-trust-shared.ts ile aynı).
export const PAYMENT_CONFIRM_HOURS = 24;
export const DISPUTE_PROOF_BUCKET = 'payment-proofs';
export const DISPUTE_PROOF_MAX_BYTES = 10 * 1024 * 1024;
export const DISPUTE_NOTE_MAX = 1000;

export const DISPUTE_KIND_LABELS = {
    nonpayment: 'Ödeme alınamadı',
    nondelivery: 'Teslim edilmedi',
    payment_unconfirmed: 'Ödeme teyit edilmedi',
};

export const DISPUTE_STATUS_LABELS = {
    open: 'Yanıt bekleniyor',
    responded: 'Yanıt verildi',
    resolved: 'Çözüldü',
    escalated: 'İncelemede',
    upheld: 'Hesap askıya alındı',
    dismissed: 'Kapatıldı',
    paid: 'Ödendi olarak kapatıldı',
};

export const DISPUTE_STATUS_TONES = {
    open: 'warning',
    responded: 'info',
    resolved: 'success',
    escalated: 'danger',
    upheld: 'danger',
    dismissed: 'neutral',
    paid: 'success',
};

export const PAYMENT_PROGRESS_LABELS = {
    none: '',
    awaiting_brand: 'Ödeme bekleniyor',
    awaiting_influencer: 'Onay bekleniyor',
    confirmed: 'Ödeme iki tarafça teyit edildi',
};

export const PAYMENT_PROGRESS_TONES = {
    none: 'neutral',
    awaiting_brand: 'warning',
    awaiting_influencer: 'info',
    confirmed: 'success',
};

export function lateCountText(kind, late, total) {
    if (total === 0) return kind === 'payment' ? 'Vadeli ödeme kaydı yok' : 'Tarihli teslimat kaydı yok';
    return kind === 'payment' ? `${total} vadeli ödemeden ${late} tanesi gecikti` : `${total} tarihli teslimattan ${late} tanesi gecikti`;
}
