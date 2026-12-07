// Barter teslimat adresi (web lib/collaboration-shipping-shared.ts ile aynı tutulmalı; tests/mobile-parity.test.ts denetler).
export const SHIPPING_LIMITS = { recipientMax: 120, addressMax: 300, districtMax: 80, cityMax: 80, noteMax: 300 };

export const SHIPPING_BRAND_LOCKED_NOTE = 'Teslimat adresi, anlaşma özeti iki tarafça onaylandıktan sonra görünür.';
export const SHIPPING_BRAND_CLOSED_NOTE =
    'Teslimat adresi artık görünmüyor: ürün gönderildi olarak işaretlendi ya da iş birliği kapandı. Yeniden gönderim gerekirse influencer adresi yeniden paylaşabilir.';
export const SHIPPING_ALT_ADDRESS_HINT = 'Ev adresin olmak zorunda değil: iş yeri ya da ürünü teslim alabileceğin başka bir adres de girebilirsin.';

export function shippingInfluencerNote(brandName, collabTitle) {
    return (
        `Barter iş birliğinde ürünün gönderileceği adres. Bu adresi yalnızca "${brandName}" markası, "${collabTitle}" iş birliği için görür: ` +
        'anlaşma özeti iki tarafça onaylandıktan sonra açılır; marka ürünü gönderildi olarak işaretleyince ya da iş birliği tamamlanınca / iptal edilince kapanır. ' +
        'Diğer kullanıcılar göremez; adres e-posta ve bildirimlerde yer almaz.'
    );
}
