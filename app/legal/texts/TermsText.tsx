// Influmatch Kullanıcı Sözleşmesi — avukat metni (2026-12-07 cevabı, S1), aynen. Claude içerik yazmaz (CLAUDE.md).
import { H2, H3, LEGAL_PUBLISHED_AT, Meta, OPERATOR_ADDRESS, OPERATOR_NAME } from './parts'

export default function TermsText() {
  return (
    <div className="space-y-8">
      <H2>Influmatch Kullanıcı Sözleşmesi</H2>
      <div className="space-y-6 text-ink-muted">
        <div>
          <H3>Madde 1 — Taraflar ve Kapsam</H3>
          <Meta>
            <p>1.1. İşletmeci: {OPERATOR_NAME}</p>
            <p>Adres: {OPERATOR_ADDRESS}</p>
            <p>İletişim: info@influmatch.net</p>
            <p>Destek: destek@influmatch.net</p>
            <p>Yürürlük Tarihi: {LEGAL_PUBLISHED_AT}</p>
          </Meta>
          <p className="mt-3">
            1.2. Bu Sözleşme, İşletmeci ile Influmatch internet sitesi veya mobil uygulamasında hesap açan Kullanıcı arasında elektronik kabul ile
            kurulur. Marka, ürün veya hizmet tanıtımı için içerik üreticisi arayan; Üretici, kendi hesabında yayın yapan veya marka için içerik üreten
            Kullanıcıdır. Bir tüzel kişi adına kabul veren kişi, onu temsil yetkisine sahip olduğunu beyan eder.
          </p>
        </div>

        <div>
          <H3>Madde 2 — Üyelik ve Hesap Güvenliği</H3>
          <p>
            2.1. Üyelik için 18 yaşını doldurmuş olmak, kayıt adımlarını tamamlamak ve doğru bilgi vermek gerekir. Hesap ve doğrulama bilgilerinizi
            güncel tutun; giriş bilgilerinizi başkalarına vermeyin. Yetkisiz erişim şüphesinde destek kanalına gecikmeden bildirim yapın.
          </p>
          <p className="mt-2">
            2.2. Hesap türünüz ve seçtiğiniz özellikler için gösterilen doğrulama adımlarına tabi olursunuz. Marka doğrulamasında vergi levhası ve
            kurumsal e-posta incelenebilir. Doğrulama belgesi, diğer üyelere açılmaz. İşletmeci, sahtecilik veya yetkisiz temsil yönünde somut şüphe
            varsa ilgili özelliği sınırlayabilir ve gerekli açıklamayı isteyebilir.
          </p>
          <p className="mt-2">
            2.3. Mavi tik, ödeme ve teslim rozetleri, ilgili anda uygulanan doğrulama kuralları veya platform kayıtlarını yansıtır. Rozet, kimlik veya
            mali yeterlilik garantisi, ödeme teminatı ya da hizmet kalitesi taahhüdü değildir. Kurucu Üye rozeti yalnızca ilk dönem katılım
            göstergesidir; ücretsiz hizmet veya mali ayrıcalık vermez. Kurala bağlı diğer rozetler, koşulları artık karşılanmadığında kaldırılabilir.
          </p>
        </div>

        <div>
          <H3>Madde 3 — Görüşme ve İş Birliği</H3>
          <p>
            3.1. İlan, başvuru, teklif, “Soru sor” veya “Görüşmeyi başlat” işlemi tek başına platformdaki iş birliği sözleşmesini kurmaz. Marka ve
            Üretici aynı anlaşma özeti sürümünü onayladığında iş birliği kendi aralarında kurulur. Değişiklik onayları sıfırlar; yeni sürüm iki tarafça
            onaylanmadıkça önceki bağlayıcı sürüm kendiliğinden değişmez. Taraflar onaylı sürümü indirebilir.
          </p>
          <p className="mt-2">
            3.2. İşletmeci, eşleştirme, iletişim, anlaşma kaydı ve platform içi destek sağlar. İş birliğinin tarafı, temsilcisi, taşıyıcısı, kefili veya
            ödeme aracısı değildir. Kullanıcılar arası ödemeleri tahsil veya muhafaza etmez; iş birliği bedelinden komisyon almaz. “Ödedim” ve “Aldım”
            kayıtları, işlemi yapan tarafın beyanıdır.
          </p>
          <p className="mt-2">
            3.3. Marka ve Üretici, birbirlerine karşı üstlendikleri ödeme, ürün gönderimi, teslim, yayın, izin ve kullanım koşullarından sorumludur.
            İşletmeci bu edimleri garanti etmez. Bu hüküm, İşletmecinin kendi hizmeti, veri güvenliği, kayıtları, bildirim ve içerik işlemleri
            bakımından kanuni yükümlülüklerini veya kendi kusurundan doğan sorumluluğunu ortadan kaldırmaz.
          </p>
        </div>

        <div>
          <H3>Madde 4 — Kullanıcı Davranışı ve İçerikler</H3>
          <p>
            4.1. Kullanıcı; sahte takipçi, yapay etkileşim, yanıltıcı ölçüm, sahte belge, başkası adına hesap açma ve aldatıcı ticari teklif kullanamaz.
            Taciz, tehdit, ayrımcılık, dolandırıcılık, yetkisiz veri paylaşımı, kimlik veya ödeme bilgisi elde etmeye yönelik bağlantılar ve üçüncü
            kişilerin haklarını ihlal eden içerikler yasaktır. Platform ve iletişim araçları istenmeyen toplu gönderim için kullanılamaz.
          </p>
          <p className="mt-2">
            4.2. Kullanıcı, yüklediği profil fotoğrafı, portfolyo, logo ve ilan içeriği üzerindeki hakları korur; yükleme ve gösterim için gerekli izinlere
            sahip olduğunu beyan eder. İşletmeciye yalnızca seçilen platform işlevini sunmak için, hesabın veya içeriğin yayında kaldığı süreyle sınırlı,
            münhasır olmayan barındırma ve gösterim izni verir. Bu izin, içeriğin bağımsız reklam kampanyasında kullanılmasını veya üçüncü kişiye
            satılmasını kapsamaz. Özel sohbet ve teslim dosyaları, herkese açık portfolyo olarak kullanılamaz.
          </p>
          <p className="mt-2">
            4.3. Ticari iş birliğini yayınlayan Kullanıcı, reklam niteliğini açıkça belirtir; Marka gerekli ürün bilgilerini doğru verir ve örtülü
            reklam talep edemez. Influmatch’in kendi tanıtım görevlerinde de ödülün para dışı olması, tanıtım ilişkisinin açıklanması gereğini ortadan
            kaldırmaz. Görev ödülünün şartları, göreve katılmadan önce ilgili ekranda gösterilir.
          </p>
        </div>

        <div>
          <H3>Madde 5 — Şikâyet, Kaldırma ve Hesap Tedbirleri</H3>
          <p>
            5.1. Hukuka veya bu Sözleşme’ye aykırı içerik, uygulamadaki şikâyet aracı ya da destek@influmatch.net üzerinden bildirilebilir. Bildirimde
            içerik bağlantısı veya kayıt kimliği, ihlal nedeni ve varsa destekleyici bilgi yer almalıdır. İşletmeci bildirimleri inceler, yetkili makam
            kararlarını uygulanabilir kanuni usule göre yerine getirir ve gerekli hâllerde içeriğin görünürlüğünü durdurur veya içeriği kaldırır.
            İşletmecinin kullanıcı içeriğini genel olarak önceden inceleme taahhüdü yoktur.
          </p>
          <p className="mt-2">
            5.2. Ödeme yapılmadığı veya teslimin gerçekleşmediği bildirilirse taraflardan açıklama ve orantılı kanıt istenebilir. İşletmeci, platform
            güvenliği için uyarı, özellik kısıtlaması, geçici askı veya ağır yahut tekrarlanan ihlalde hesap kapatma kararı verebilir. Acil güvenlik
            riski veya bağlayıcı makam kararı varsa önce tedbir uygulanabilir. İzin verilen ölçüde kararın gerekçesi, kapsamı ve itiraz kanalı
            Kullanıcıya bildirilir.
          </p>
          <p className="mt-2">
            5.3. Kullanıcı, ilgili bildirimde gösterilen kanaldan karara itiraz edebilir; itiraz insan incelemesine alınır. İşletmeci borcun varlığını
            kesin olarak karara bağlamaz ve alacak tahsil etmez. Platform içi inceleme, tarafların hakem heyeti, mahkeme veya diğer yetkili mercilere
            başvurma hakkını sınırlamaz.
          </p>
        </div>

        <div>
          <H3>Madde 6 — Hesap Silme ve Sözleşmenin Sona Ermesi</H3>
          <p>
            6.1. Kullanıcı, devam eden iş birliği veya uyuşmazlık olsa da hesabını uygulama içinden veya influmatch.net/hesap-silme adresinden silme
            talebinde bulunabilir. Giriş yapılmadan yapılan başvurularda hesap sahibinin yetkisi doğrulanır. Hesap silmek, taraflar arasında daha önce
            doğmuş iş birliği yükümlülüklerini kendiliğinden sona erdirmez.
          </p>
          <p className="mt-2">
            6.2. Silmeden önce Kullanıcıya indirilebilir iş birliği kayıtları gösterilir. Hesap silindiğinde profil erişimi sona erer ve ortak teklif,
            sohbet, iş birliği ve uyuşmazlık kayıtları diğer tarafın ekranından da kalkabilir. Kanunen tutulması zorunlu olan veya somut bir hak talebi
            için gerekli kayıtların sınırlı saklanmasına ilişkin bilgiler Aydınlatma Metni ve Saklama ve İmha Politikası’nda yer alır. Hesap silme
            ekranı, varsa ücretli aboneliğin hangi kanaldan sonlandırılacağını ayrıca gösterir.
          </p>
        </div>

        <div>
          <H3>Madde 7 — Ücretli Hizmet, Değişiklik ve Devir</H3>
          <p>
            7.1. Ücretli özellikler yalnızca ayrı satın alma koşulları, fiyat ve varsa yenileme bilgileri Kullanıcıya sunulup satın alma onayı
            alındığında sağlanır. Kullanıcı Sözleşmesi’nin kabulü tek başına ücret veya abonelik ödeme yükümlülüğü doğurmaz.
          </p>
          <p className="mt-2">
            7.2. Kullanıcıyı etkileyen değişiklikler yürürlükten önce e-posta veya hesap içi bildirimle duyurulur. Kanuni zorunluluk, acil güvenlik ve
            Kullanıcı lehine değişiklikler saklıdır. Bildirim, Kullanıcının ayrıca onaylaması gereken esaslı bir değişikliğin kabulü sayılmaz;
            değişiklik, taraflarca daha önce onaylanmış bir iş birliği özetini geriye dönük değiştirmez.
          </p>
          <p className="mt-2">
            7.3. İşletmenin şirkete geçirilmesi hâlinde Kullanıcıya devralanın tam unvanı, iletişim bilgileri, devir tarihi ve şartları bildirilir.
            Kanuni halefiyet veya geçerli ön izin bulunmadıkça üyelik sözleşmesinin devri için Kullanıcının ayrıca onayı alınır. Kişisel veri işlemesine
            ilişkin bilgilendirme ve gerekiyorsa ayrı seçimler, sözleşme devrinden bağımsız yürütülür.
          </p>
        </div>

        <div>
          <H3>Madde 8 — Hukuk ve Bildirim</H3>
          <p>
            Bu Sözleşme Türk hukukuna tabidir. Tüketicinin yerleşim yeri dâhil emredici yetki kuralları, tüketici hakem heyetlerine ve mahkemelere
            başvuru hakları ve uygulanabilir dava şartları saklıdır. Hizmete ilişkin bildirimler kayıtlı e-posta veya uygulama içi bildirim yoluyla
            yapılabilir; hukuken özel şekle tabi bildirimler için ilgili şekil hükümleri uygulanır. İşletmeciye Madde 1’deki iletişim bilgileri
            üzerinden ulaşılabilir.
          </p>
        </div>
      </div>
    </div>
  )
}
