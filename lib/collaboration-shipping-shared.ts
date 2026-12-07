// Barter teslimat adresi (2026-11-24): istemci + sunucu ortak tipler ve doğrulama (saf kod).
// Mobil kopya mobile-app/constants/shipping.js (aynı tutulur, tests/mobile-parity.test.ts denetler).

export interface ShippingAddress {
  recipient_name: string
  phone: string
  address_line: string
  district: string
  city: string
  postal_code: string | null
  note: string | null
}

export const SHIPPING_LIMITS = { recipientMax: 120, addressMax: 300, districtMax: 80, cityMax: 80, noteMax: 300 } as const

export const SHIPPING_BRAND_LOCKED_NOTE = 'Teslimat adresi, anlaşma özeti iki tarafça onaylandıktan sonra görünür.'
export const SHIPPING_BRAND_CLOSED_NOTE =
  'Teslimat adresi artık görünmüyor: ürün gönderildi olarak işaretlendi ya da iş birliği kapandı. Yeniden gönderim gerekirse influencer adresi yeniden paylaşabilir.'
export const SHIPPING_SAVE_LABEL = 'Sonraki iş birliklerim için kaydet'
/** Kaydedilmeyen adres, ürün gönderildikten ya da iş birliği kapandıktan bu kadar gün sonra silinir (14.8-S11). */
export const SHIPPING_RETENTION_DAYS = 30
export const SHIPPING_SAVE_HINT =
  "İşaretlersen adres, sonraki barter iş birliklerinde öneri olarak gelir; Ayarlar'dan istediğin zaman silebilirsin. Her iş birliğinde markaya ayrıca sen paylaşırsın."
export const SHIPPING_ALT_ADDRESS_HINT = 'Ev adresin olmak zorunda değil: iş yeri ya da ürünü teslim alabileceğin başka bir adres de girebilirsin.'

/**
 * Adres girilmeden önce influencer'a gösterilen not (2026-12-07, hukuk görüşü): hangi marka, hangi iş birliği için, ne zamana kadar.
 * Yalnızca sistemin fiili davranışını anlatır (kural 7: politika / hukuki iddia yok).
 */
export function shippingInfluencerNote(brandName: string, collabTitle: string): string {
  return (
    `Barter iş birliğinde ürünün gönderileceği adres. Bu adresi yalnızca "${brandName}" markası, "${collabTitle}" iş birliği için görür: ` +
    'anlaşma özeti iki tarafça onaylandıktan sonra açılır; marka ürünü gönderildi olarak işaretleyince ya da iş birliği tamamlanınca / iptal edilince kapanır. ' +
    'Diğer kullanıcılar göremez; adres e-posta ve bildirimlerde yer almaz. ' +
    `"${SHIPPING_SAVE_LABEL}" kutusunu işaretlemezsen adres, ürün gönderildikten ya da iş birliği kapandıktan ${SHIPPING_RETENTION_DAYS} gün sonra silinir.`
  )
}

/** Görünüm: workspace içinde. */
export interface ShippingView {
  /** Anlaşma barter mı (adres yalnızca barter'da istenir). */
  needed: boolean
  /** Influencer: kendi adresi ya da önceki iş birliğinden öneri; marka: görünürse adres. */
  address: ShippingAddress | null
  /** Influencer için: adres bu iş birliğine henüz kaydedilmedi, öneri önceki iş birliğinden. */
  suggested: boolean
  canEdit: boolean
  /** Marka için: iki onay yoksa kilitli. */
  lockedForBrand: boolean
  /** Marka için: ürün gönderildi ya da iş birliği kapandı, adres artık gösterilmez. */
  closedForBrand?: boolean
  /** Marka "gönderildi" işaretlediyse zamanı. */
  shippedAt?: string | null
  /** Marka: adres görünür ve henüz gönderildi işaretlenmedi. */
  canMarkShipped?: boolean
  /** Influencer: bu adres sonraki iş birlikleri için saklanıyor mu (14.8-S11). */
  saveForReuse?: boolean
  /** Influencer'a gösterilen açıklama (marka adı + iş birliği başlığıyla). */
  note?: string
}
