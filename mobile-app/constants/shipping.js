// Barter teslimat adresi (web lib/collaborations/collaboration-shipping-shared.ts ile aynı tutulmalı; tests/mobile-parity.test.ts denetler).
export const SHIPPING_LIMITS = { recipientMax: 120, addressMax: 300, districtMax: 80, cityMax: 80, noteMax: 300 };

export const SHIPPING_BRAND_LOCKED_NOTE = 'Teslimat adresi, anlaşma özeti iki tarafça onaylandıktan sonra görünür.';
export const SHIPPING_BRAND_CLOSED_NOTE =
    'Teslimat adresi artık görünmüyor: ürün gönderildi olarak işaretlendi ya da iş birliği kapandı. Yeniden gönderim gerekirse influencer adresi yeniden paylaşabilir.';
export const SHIPPING_SAVE_LABEL = 'Sonraki iş birliklerim için kaydet (isteğe bağlı)';
/** Kaydedilmeyen adres, ürün gönderildikten ya da iş birliği kapandıktan bu kadar gün sonra silinir (14.8-S11). */
export const SHIPPING_RETENTION_DAYS = 30;
export const SHIPPING_SAVE_HINT =
    'Bu adresi sonraki takaslarda yeniden kullanmak üzere hesabımda sakla. Yeni iş için ayrıca paylaşmadıkça marka adresi görmez; kayıtlı adresi ayarlardan silebilirim.';
/** Başka bir alıcının bilgisi girilirse ona iletilecek aydınlatma (Aydınlatma Metni 2.6). */
export const SHIPPING_RECIPIENT_NOTICE_URL = 'https://influmatch.net/legal?tab=privacy#teslimat';
export const SHIPPING_RECIPIENT_NOTICE_LABEL = 'Teslimat Aydınlatması';
export const SHIPPING_ALT_ADDRESS_HINT = 'Ev adresin olmak zorunda değil: iş yeri ya da ürünü teslim alabileceğin başka bir adres de girebilirsin.';

export function shippingInfluencerNote(brandName) {
    return (
        `Adres "${brandName}" hesabına yalnızca bu iş için, iki taraf anlaşma özetini onayladıktan sonra ve gönderildi kaydına, tamamlanmaya veya iptale kadar gösterilir. ` +
        `Kendi adresiniz dışında bir teslimat bilgisi girerseniz ilgili kişiye ${SHIPPING_RECIPIENT_NOTICE_LABEL} bağlantısını iletin; ev adresi kullanmanız gerekmez.`
    );
}
