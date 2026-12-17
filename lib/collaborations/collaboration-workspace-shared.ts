// İş birliği takip alanı sabitleri (sunucu ve tarayıcı ortak; sunucuya özel içe aktarım yok).
// Mobil karşılığı: mobile-app/constants/collaborationWorkspace.js (ikisi birlikte değişir).

export type DeliverableKind = 'story' | 'reel' | 'post' | 'ugc_video' | 'other'
export type DeliverableStatus = 'pending' | 'draft_submitted' | 'revision_requested' | 'approved' | 'published'
export type AgreementPaymentType = 'cash' | 'barter'

export const DELIVERABLE_KINDS: DeliverableKind[] = ['story', 'reel', 'post', 'ugc_video', 'other']

export const DELIVERABLE_KIND_LABELS: Record<DeliverableKind, string> = {
  story: 'Story',
  reel: 'Reels',
  post: 'Gönderi',
  ugc_video: 'UGC video',
  other: 'Diğer',
}

export const DELIVERABLE_STATUS_LABELS: Record<DeliverableStatus, string> = {
  pending: 'Bekliyor',
  draft_submitted: 'Taslak gönderildi',
  revision_requested: 'Revize istendi',
  approved: 'Onaylandı',
  published: 'Yayınlandı',
}

export const PAYMENT_TYPE_LABELS: Record<AgreementPaymentType, string> = {
  cash: 'Nakit',
  barter: 'Barter',
}

/** Anlaşma özetinin altındaki tek nötr satır. Hukuki şablon metni avukattan gelecek; buraya yazılmaz. */
/** Avukat S3.a: "Özeti onayla" yanındaki onay metni. */
export function agreementConfirmText(counterparty: string): string {
  return `Bu sürümü onaylıyorum. İki taraf aynı sürümü onayladığında, özetteki iş birliği şartları ${counterparty} ile aramızda bağlayıcı olur; değişiklikler yeni onay gerektirir.`
}

/** Avukat S3.b: "Görüşmeyi başlat" açıklaması. */
export const START_CONVERSATION_NOTE = 'Bu işlem yalnızca uygulama içi görüşmeyi açar; bir iş birliği veya ödeme yükümlülüğü doğurmaz.'

/** İmzalı lisans belgesi durumu (avukat S2, 14.9-N5). */
export interface LicenseDocStatus {
  required: boolean
  uploadedAt: string | null
  /** Belge, yürürlükteki anlaşma sürümü için yüklendi mi. */
  current: boolean
}

/** Avukat S2 / S2 md. 4.2 (ekran özeti; tam metin İş Birliği ve Takas Koşulları). */
export const LICENSE_DOC_MISSING =
  'Marka, gerekli lisans belgesi tamamlanmadan içeriği yeniden yayımlayamaz veya reklamda kullanamaz. Hakları tek tek gösteren imzalı lisans belgesini (PDF) buraya yükleyin.'
export const LICENSE_DOC_OUTDATED = 'Anlaşma özeti değişti; yeni sürüm için imzalı lisans belgesini yeniden yükleyin.'
export const LICENSE_DOC_OK = 'İmzalı lisans belgesi yüklendi. Kullanım, belgedeki ve özetteki kapsamla sınırlıdır.'

export const AGREEMENT_SUMMARY_NOTE =
  'Bu özet iki tarafın uygulamada onayladığı bilgileri gösterir. İki taraf onaylayınca kesinleşir; onaylanan sürümü indirebilirsiniz.'

/** İş birliği tamamlandıktan bu kadar gün sonra influencer ödemeyi teyit etmediyse "Ödeme alamadım" düğmesi görünür. */
export const NONPAYMENT_REPORT_DAYS = 14

export const AGREEMENT_LIMITS = {
  maxDeliverables: 20,
  maxQuantity: 50,
  maxFee: 10_000_000,
  // Influencer en fazla 2 revize alır (kullanıcı kararı 2026-11-24; DB kısıtı supabase/manual/2026-11-24_revize_siniri.sql).
  maxRevisions: 2,
  usageRightsMax: 300,
  deliverableNoteMax: 200,
  draftNoteMax: 500,
  reviewNoteMax: 500,
  paymentNoteMax: 300,
} as const

export type WorkspaceActionName =
  | 'save_agreement'
  | 'confirm_agreement'
  | 'submit_draft'
  | 'approve_draft'
  | 'request_revision'
  | 'publish_deliverable'
  | 'mark_paid'
  | 'unmark_paid'
  | 'confirm_payment'
  | 'unconfirm_payment'
  | 'report_nonpayment'
  // Güvenli iş birliği (2026-11-23, lib/collaborations/collaboration-disputes.ts)
  | 'report_nondelivery'
  | 'dispute_respond'
  | 'dispute_mark_resolved'
  | 'dispute_confirm_resolved'
  | 'dispute_escalate'
  // Ödeme teyidi 24 saat (2026-11-24): marka dekontla "Ödemeyi yaptım ama onaylanmadı"
  | 'claim_payment'

export const WORKSPACE_ACTIONS: WorkspaceActionName[] = [
  'save_agreement',
  'confirm_agreement',
  'submit_draft',
  'approve_draft',
  'request_revision',
  'publish_deliverable',
  'mark_paid',
  'unmark_paid',
  'confirm_payment',
  'unconfirm_payment',
  'report_nonpayment',
  'report_nondelivery',
  'dispute_respond',
  'dispute_mark_resolved',
  'dispute_confirm_resolved',
  'dispute_escalate',
  'claim_payment',
]

export type DeliverableAction = 'submit_draft' | 'approve_draft' | 'request_revision' | 'publish_deliverable'

export interface DeliverableInput {
  id?: string | null
  kind: DeliverableKind
  quantity: number
  note?: string | null
  due_date?: string | null
}

// --- Lisans koşulları (14.8-S9, avukat 2. yanıtı) ------------------------------------------------
// Kullanım hakkı serbest metin yerine yapılandırılmış alanlarla; serbest metin "ek not" olarak kalır.

export type LicenseChannel = 'creator_account' | 'brand_social' | 'brand_web' | 'print_outdoor'
export type LicenseDuration = '1m' | '3m' | '6m' | '12m' | '24m'
export type LicenseRegion = 'tr' | 'worldwide'

export const LICENSE_CHANNELS: LicenseChannel[] = ['creator_account', 'brand_social', 'brand_web', 'print_outdoor']
export const LICENSE_CHANNEL_LABELS: Record<LicenseChannel, string> = {
  creator_account: 'Yalnızca içerik üreticinin hesabında',
  brand_social: 'Markanın sosyal medya hesaplarında',
  brand_web: 'Markanın web sitesinde / e-ticaret sayfalarında',
  print_outdoor: 'Basılı ve açık hava mecralarında',
}
export const LICENSE_DURATIONS: LicenseDuration[] = ['1m', '3m', '6m', '12m', '24m']
export const LICENSE_DURATION_LABELS: Record<LicenseDuration, string> = {
  '1m': '1 ay',
  '3m': '3 ay',
  '6m': '6 ay',
  '12m': '12 ay',
  '24m': '24 ay',
}
export const LICENSE_REGIONS: LicenseRegion[] = ['tr', 'worldwide']
export const LICENSE_REGION_LABELS: Record<LicenseRegion, string> = { tr: 'Türkiye', worldwide: 'Tüm ülkeler' }

export interface LicenseTerms {
  channels: LicenseChannel[]
  /** Markanın kullanım süresi; yalnızca üretici hesabı dışında mecra seçildiyse zorunlu. */
  duration: LicenseDuration | null
  region: LicenseRegion
  paid_ads: boolean
  editing: boolean
  third_party: boolean
}

export const DEFAULT_LICENSE_TERMS: LicenseTerms = {
  channels: ['creator_account'],
  duration: null,
  region: 'tr',
  paid_ads: false,
  editing: false,
  third_party: false,
}

/** Markanın içeriği üreticinin hesabı dışında kullanıp kullanmayacağı. */
export function licenseNeedsDuration(t: Pick<LicenseTerms, 'channels' | 'paid_ads' | 'third_party'>) {
  return t.channels.some((c) => c !== 'creator_account') || t.paid_ads || t.third_party
}

export function normalizeLicenseTerms(raw: unknown): { value: LicenseTerms } | { error: string } {
  if (raw === null || raw === undefined) return { value: { ...DEFAULT_LICENSE_TERMS } }
  if (typeof raw !== 'object') return { error: 'Lisans koşulları geçersiz.' }
  const r = raw as Record<string, unknown>
  const channels = Array.isArray(r.channels) ? Array.from(new Set(r.channels.filter((c): c is LicenseChannel => LICENSE_CHANNELS.includes(c as LicenseChannel)))) : []
  if (!channels.length) return { error: 'İçeriğin kullanılacağı en az bir mecra seçin.' }
  const region: LicenseRegion = LICENSE_REGIONS.includes(r.region as LicenseRegion) ? (r.region as LicenseRegion) : 'tr'
  const terms: LicenseTerms = {
    channels: LICENSE_CHANNELS.filter((c) => channels.includes(c)),
    duration: LICENSE_DURATIONS.includes(r.duration as LicenseDuration) ? (r.duration as LicenseDuration) : null,
    region,
    paid_ads: r.paid_ads === true,
    editing: r.editing === true,
    third_party: r.third_party === true,
  }
  if (licenseNeedsDuration(terms) && !terms.duration) return { error: 'Markanın içeriği kullanacağı süreyi seçin.' }
  if (!licenseNeedsDuration(terms)) terms.duration = null
  return { value: terms }
}

/** Özet ve kayıt için okunur satırlar. */
export function licenseSummaryRows(t: LicenseTerms | null | undefined): Array<{ label: string; value: string }> {
  if (!t) return []
  const yesNo = (v: boolean) => (v ? 'Evet' : 'Hayır')
  return [
    { label: 'Mecra', value: t.channels.map((c) => LICENSE_CHANNEL_LABELS[c] ?? c).join(', ') || '—' },
    { label: 'Kullanım süresi', value: t.duration ? LICENSE_DURATION_LABELS[t.duration] : 'Yalnızca üreticinin paylaşımı' },
    { label: 'Ülke', value: LICENSE_REGION_LABELS[t.region] ?? t.region },
    { label: 'Ücretli reklamda kullanım', value: yesNo(t.paid_ads) },
    { label: 'Marka düzenleyebilir (kırpma, altyazı vb.)', value: yesNo(t.editing) },
    { label: 'Üçüncü kişiye kullandırma (ajans, bayi vb.)', value: yesNo(t.third_party) },
  ]
}

export interface AgreementInput {
  fee_amount: number | null
  payment_type: AgreementPaymentType
  usage_rights?: string | null
  license_terms?: LicenseTerms | null
  revision_limit: number
  deliverables: DeliverableInput[]
  /** Ödeme vadesi YYYY-AA-GG (2026-11-23; nakit ödemede yeni kayıtta zorunlu). */
  payment_due_date?: string | null
}

/** "X / Y revize kullanıldı" */
export function revisionUsageText(used: number, limit: number) {
  return `${used} / ${limit} revize kullanıldı`
}

/** Marka güvenilirlik satırı: "X iş birliği, Y ödeme teyitli". */
export function reliabilityText(completed: number, confirmed: number) {
  return `${completed} iş birliği, ${confirmed} ödeme teyitli`
}

export function formatTry(value: number | null | undefined) {
  if (value === null || value === undefined) return '—'
  return `${value.toLocaleString('tr-TR')} ₺`
}
