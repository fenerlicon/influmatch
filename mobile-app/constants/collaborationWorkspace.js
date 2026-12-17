// İş birliği takip alanı sabitleri; web lib/collaborations/collaboration-workspace-shared.ts ile aynı tutulmalı.

export const DELIVERABLE_KINDS = [
    { value: 'story', label: 'Story' },
    { value: 'reel', label: 'Reels' },
    { value: 'post', label: 'Gönderi' },
    { value: 'ugc_video', label: 'UGC video' },
    { value: 'other', label: 'Diğer' },
];

export const DELIVERABLE_KIND_LABELS = Object.fromEntries(DELIVERABLE_KINDS.map((k) => [k.value, k.label]));

export const DELIVERABLE_STATUS = {
    pending: { label: 'Bekliyor', color: '#9ca3af' },
    draft_submitted: { label: 'Taslak gönderildi', color: '#38bdf8' },
    revision_requested: { label: 'Revize istendi', color: '#fbbf24' },
    approved: { label: 'Onaylandı', color: '#34d399' },
    published: { label: 'Yayınlandı', color: '#c084fc' },
};

export const PAYMENT_TYPE_LABELS = { cash: 'Nakit', barter: 'Barter' };

/** Hukuki şablon metni avukattan gelecek; yalnızca bu nötr satır gösterilir. */
/** Avukat S3.a: "Özeti onayla" yanındaki onay metni. */
export function agreementConfirmText(counterparty) {
    return `Bu sürümü onaylıyorum. İki taraf aynı sürümü onayladığında, özetteki iş birliği şartları ${counterparty} ile aramızda bağlayıcı olur; değişiklikler yeni onay gerektirir.`;
}

/** Avukat S3.b: "Görüşmeyi başlat" açıklaması. */
export const START_CONVERSATION_NOTE = 'Bu işlem yalnızca uygulama içi görüşmeyi açar; bir iş birliği veya ödeme yükümlülüğü doğurmaz.';

/** Avukat S2 / S2 md. 4.2 (ekran özeti; tam metin İş Birliği ve Takas Koşulları). */
export const LICENSE_DOC_MISSING =
    'Marka, gerekli lisans belgesi tamamlanmadan içeriği yeniden yayımlayamaz veya reklamda kullanamaz. Hakları tek tek gösteren imzalı lisans belgesini (PDF) buraya yükleyin.';
export const LICENSE_DOC_OUTDATED = 'Anlaşma özeti değişti; yeni sürüm için imzalı lisans belgesini yeniden yükleyin.';
export const LICENSE_DOC_OK = 'İmzalı lisans belgesi yüklendi. Kullanım, belgedeki ve özetteki kapsamla sınırlıdır.';

export const AGREEMENT_SUMMARY_NOTE =
    'Bu özet iki tarafın uygulamada onayladığı bilgileri gösterir. İki taraf onaylayınca kesinleşir; onaylanan sürümü indirebilirsiniz.';

// Lisans koşulları (14.8-S9); web lib/collaborations/collaboration-workspace-shared.ts ile aynı.
export const LICENSE_CHANNELS = ['creator_account', 'brand_social', 'brand_web', 'print_outdoor'];
export const LICENSE_CHANNEL_LABELS = {
    creator_account: 'Yalnızca içerik üreticinin hesabında',
    brand_social: 'Markanın sosyal medya hesaplarında',
    brand_web: 'Markanın web sitesinde / e-ticaret sayfalarında',
    print_outdoor: 'Basılı ve açık hava mecralarında',
};
export const LICENSE_DURATIONS = ['1m', '3m', '6m', '12m', '24m'];
export const LICENSE_DURATION_LABELS = { '1m': '1 ay', '3m': '3 ay', '6m': '6 ay', '12m': '12 ay', '24m': '24 ay' };
export const LICENSE_REGIONS = ['tr', 'worldwide'];
export const LICENSE_REGION_LABELS = { tr: 'Türkiye', worldwide: 'Tüm ülkeler' };
export const DEFAULT_LICENSE_TERMS = { channels: ['creator_account'], duration: null, region: 'tr', paid_ads: false, editing: false, third_party: false };

export function licenseNeedsDuration(t) {
    return (t?.channels || []).some((c) => c !== 'creator_account') || !!t?.paid_ads || !!t?.third_party;
}

export function licenseSummaryRows(t) {
    if (!t) return [];
    const yesNo = (v) => (v ? 'Evet' : 'Hayır');
    return [
        { label: 'Mecra', value: (t.channels || []).map((c) => LICENSE_CHANNEL_LABELS[c] || c).join(', ') || '—' },
        { label: 'Kullanım süresi', value: t.duration ? LICENSE_DURATION_LABELS[t.duration] : 'Yalnızca üreticinin paylaşımı' },
        { label: 'Ülke', value: LICENSE_REGION_LABELS[t.region] || t.region },
        { label: 'Ücretli reklamda kullanım', value: yesNo(t.paid_ads) },
        { label: 'Marka düzenleyebilir (kırpma, altyazı vb.)', value: yesNo(t.editing) },
        { label: 'Üçüncü kişiye kullandırma (ajans, bayi vb.)', value: yesNo(t.third_party) },
    ];
}

export const AGREEMENT_LIMITS = {
    maxDeliverables: 20,
    maxQuantity: 50,
    maxRevisions: 2, // 2026-11-24 kararı (web ile aynı)
    usageRightsMax: 300,
    deliverableNoteMax: 200,
    draftNoteMax: 500,
    reviewNoteMax: 500,
    paymentNoteMax: 300,
};

export const revisionUsageText = (used, limit) => `${used} / ${limit} revize kullanıldı`;
export const reliabilityText = (completed, confirmed) => `${completed} iş birliği, ${confirmed} ödeme teyitli`;
export const formatTryAmount = (value) => (value === null || value === undefined ? '—' : `${Number(value).toLocaleString('tr-TR')} ₺`);
