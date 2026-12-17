// KVKK rıza sürümleri; web lib/account/consent-shared.ts ile aynı tutulmalı (tests/mobile-parity.test.ts denetler).
// Kayıt formundaki onay, metadata legal_consent_version ile veritabanına (consent_records) sunucu saatiyle yazılır.

export const LEGAL_CONSENT_VERSION = '2026-12-07';

// Kayıt ekranı metinleri (avukat T3.e; web lib/account/consent-shared.ts ile aynı).
export const TERMS_LINK_TEXT = 'Influmatch Kullanıcı Sözleşmesi';
export const TERMS_LABEL_AFTER = '’ni okudum ve kabul ediyorum.';
export const PRIVACY_NOTICE_BEFORE = 'Kişisel verilerinizin nasıl işlendiğini ';
export const PRIVACY_LINK_TEXT = 'Kişisel Verilerin İşlenmesine İlişkin Aydınlatma Metni';
export const PRIVACY_NOTICE_AFTER = '’nden öğrenebilirsiniz.';
export const GOOGLE_DATA_NOTICE =
    'Google ile devam ederseniz hesabınızı açmak veya bağlamak için Google’dan adınız, e-posta adresiniz ve sunulduğu ölçüde profil fotoğrafınız alınır.';
export const TERMS_REQUIRED_ERROR = 'Devam etmek için Kullanıcı Sözleşmesi’ni onaylayın.';

export const DATA_EXPORT_COOLDOWN_MINUTES = 10;
