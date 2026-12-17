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
export const SHIPPING_SAVE_LABEL = 'Sonraki iş birliklerim için kaydet (isteğe bağlı)'
/** Kaydedilmeyen adres, ürün gönderildikten ya da iş birliği kapandıktan bu kadar gün sonra silinir (14.8-S11). */
export const SHIPPING_RETENTION_DAYS = 30
export const SHIPPING_SAVE_HINT =
  'Bu adresi sonraki takaslarda yeniden kullanmak üzere hesabımda sakla. Yeni iş için ayrıca paylaşmadıkça marka adresi görmez; kayıtlı adresi ayarlardan silebilirim.'
/** Başka bir alıcının bilgisi girilirse ona iletilecek aydınlatma (Aydınlatma Metni 2.6). */
export const SHIPPING_RECIPIENT_NOTICE_URL = 'https://influmatch.net/legal?tab=privacy#teslimat'
export const SHIPPING_RECIPIENT_NOTICE_LABEL = 'Teslimat Aydınlatması'
export const SHIPPING_ALT_ADDRESS_HINT = 'Ev adresin olmak zorunda değil: iş yeri ya da ürünü teslim alabileceğin başka bir adres de girebilirsin.'

/**
 * Adres girilmeden önce influencer'a gösterilen not (2026-12-07, hukuk görüşü): hangi marka, hangi iş birliği için, ne zamana kadar.
 * Yalnızca sistemin fiili davranışını anlatır (kural 7: politika / hukuki iddia yok).
 */
/** Avukat T3.b (2026-12-07) "Bu iş için paylaş" metni; Teslimat Aydınlatması bağlantısı arayüzde ayrıca gösterilir. */
export function shippingInfluencerNote(brandName: string): string {
  return (
    `Adres "${brandName}" hesabına yalnızca bu iş için, iki taraf anlaşma özetini onayladıktan sonra ve gönderildi kaydına, tamamlanmaya veya iptale kadar gösterilir. ` +
    `Kendi adresiniz dışında bir teslimat bilgisi girerseniz ilgili kişiye ${SHIPPING_RECIPIENT_NOTICE_LABEL} bağlantısını iletin; ev adresi kullanmanız gerekmez.`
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
