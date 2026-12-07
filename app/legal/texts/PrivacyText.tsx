// Kişisel Verilerin İşlenmesine İlişkin Aydınlatma Metni — avukat metni (2026-12-07 cevabı, T2), aynen.
// Claude içerik yazmaz (CLAUDE.md); yalnızca yerleştirme. Köşeli alanlar <Pending> ile işaretli.
import { H2, H3, H4, LEGAL_PUBLISHED_AT, Meta, OPERATOR_ADDRESS, OPERATOR_NAME, Pending, Ul } from './parts'

export default function PrivacyText() {
  return (
    <div className="space-y-8">
      <H2>Influmatch Kişisel Verilerin İşlenmesine İlişkin Aydınlatma Metni</H2>
      <div className="space-y-6 text-ink-muted">
        <Meta>
          <p>Son Güncelleme: {LEGAL_PUBLISHED_AT}</p>
          <p>Veri Sorumlusu: {OPERATOR_NAME}</p>
          <p>Adres: {OPERATOR_ADDRESS}</p>
          <p>İletişim: info@influmatch.net</p>
          <p>Kişisel Veri Başvuruları: destek@influmatch.net</p>
        </Meta>

        <div>
          <H3>1. Kapsam ve Veri Toplama Yöntemleri</H3>
          <p>
            Bu metin, Influmatch internet sitesi ve mobil uygulaması üzerinden kişisel verileri işlenen ziyaretçiler, içerik üreticileri, marka hesabı
            kullanıcıları, marka temsilcileri, teslimat için bilgileri iletilen kişiler ve başvuru sahipleri içindir.
          </p>
          <p className="mt-2">
            Verileri kayıt, profil, doğrulama, iş birliği, destek ve hesap silme ekranlarından; yüklenen dosyalardan; uygulama içi işlemlerin sistem
            kayıtlarından ve kullanmayı seçmeniz hâlinde Google ile giriş ve bağlı sosyal medya hizmetlerinden elektronik ortamda tamamen veya kısmen
            otomatik yollarla elde ederiz. Yazılı başvurularda, başvuru ve eklerini veri kayıt sistemimize alırız. Başka bir kişi teslimat için iletişim
            bilgilerinizi bildirdiğinde, bu bilgileri sizden değil ilgili kullanıcıdan elde eder ve teslimat amacıyla işleriz.
          </p>
        </div>

        <div>
          <H3>2. İşlenen Veriler, Amaçlar, Hukuki Sebepler ve Alıcılar</H3>

          <H4>2.1. Hesap, Giriş ve Profil</H4>
          <p>
            Ad, marka adı, kullanıcı adı, e-posta, hesap türü, parola özeti ve üyelik sözleşmesi onayının sürüm ve zaman bilgisi; hesabı oluşturmak,
            güvenli giriş sağlamak ve üyeliği yürütmek için işlenir. Google ile giriş seçilirse ad, e-posta ve sunulduğu ölçüde profil fotoğrafı
            Google’dan alınır. Bu işlemler, üyelik sözleşmesinin kurulması veya ifası için gerekli olmaları ölçüsünde Kanun’un 5 inci maddesinin ikinci
            fıkrasının (c) bendine dayanır. Hesap ve giriş verileri, kimlik doğrulama, barındırma ve gerekli işlem e-postası hizmetlerini sağlayan
            alıcılarca işlenir.
          </p>
          <p className="mt-2">
            Profil fotoğrafı, biyografi, şehir, kategori, sosyal medya bağlantıları, görüntülenen istatistikler, rozetler, müsaitlik ve tamamlanan iş
            sayısı; profilinizi oluşturmak ve diğer üyelerle eşleşmenizi sağlamak için aynı hukuki sebeple işlenir. Profil alanları giriş yapmış üyelere
            gösterilir; ziyaretçilere veya arama motorlarına açılmaz. Hesap e-postası, görüşme veya iş birliği açıldığında diğer tarafa gösterilmez.
          </p>

          <H4>2.2. Telefon Numarası</H4>
          <p>
            Telefon numarası, kayıt veya profil tamamlama akışında sizden alınır. Uygulama içi iletişimle ulaşılamayan ve bir iş birliği veya hesap
            işlemi için gecikmeden iletişim kurulması gereken durumlarda kullanılır. Bu faaliyet, temel hak ve özgürlüklerinize zarar vermemek kaydıyla,
            söz konusu iletişimin sağlanmasındaki meşru menfaat kapsamında Kanun’un 5 inci maddesinin ikinci fıkrasının (f) bendine dayanır. Numara
            diğer üyelere gösterilmez; yalnızca görevli Influmatch yöneticisi gerektiğinde görüntüleyebilir ve görüntüleme kaydedilir. Barındırma ve
            uygulama altyapısı sağlayıcıları, hizmeti sunmak için bu veriyi işler. Numara SMS doğrulaması için kullanılmaz; ayrı izin olmadan pazarlama
            için kullanılmaz.
          </p>

          <H4>2.3. Yaş Kontrolü</H4>
          <p>
            Doğum yılınız, yaş koşulunu kontrol etmek için ekrandan alınır ve saklanmaz. Saklanan kayıt, 18 yaşınızı doldurduğunuza ilişkin beyanınız ile
            beyanın sürümü ve zamanıdır. İşleme, üyelik şartını uygulamak için Kanun’un 5 inci maddesinin ikinci fıkrasının (c) bendine; beyan kaydının
            saklanması ise yaş koşulunun uygulandığını göstermek için aynı fıkranın (f) bendine dayanır. Beyan, diğer kullanıcılara açıklanmaz; kayıt
            altyapı sağlayıcısı tarafından barındırılır.
          </p>

          <H4>2.4. Marka Doğrulaması</H4>
          <p>
            Marka hesabından yüklenen vergi levhası ve kurumsal e-posta; işletme kimliğini doğrulamak ve yanıltıcı marka hesaplarını önlemek için işlenir.
            Belgeden unvan, vergi numarası, vergi dairesi ve il bilgisi alınır; şahıs işletmelerinde vergi numarası T.C. kimlik numarası olabilir. Ön
            kontrol otomatik yapılabilir; son kararı yetkili yönetici verir. İşleme, güvenilir marka hesapları oluşturma ve sahte hesapları önleme
            yönündeki meşru menfaate dayanır. Belge yapay zekâ hizmetlerine gönderilmez. Supabase depolama altyapısında saklanan belgeyi kullanıcı
            arayüzünde yalnızca yükleyen marka hesabı ve görevli yönetici görüntüleyebilir. Yönetici erişimi kaydedilir. Dosya, karardan veya açık itiraz
            varsa itiraz kararından 30 gün sonra aktif depodan silinir; doğrulama için kaydedilen bilgiler ve karar kaydı hesap silinene kadar tutulur.
            Kanuni saklama ve somut uyuşmazlığa ilişkin zorunlu durumlar saklıdır.
          </p>

          <H4>2.5. Teklif, İş Birliği ve Ödeme Teyidi</H4>
          <p>
            İlan, başvuru, teklif, anlaşma özeti, onay sürümü ve zamanı, teslim ve yayın kayıtları, kampanya ve iş birliği olayları ile tarafların ödeme
            yaptıklarına veya aldıklarına ilişkin beyanları; görüşmeyi, anlaşma onayını, teslimi ve iş birliğini yürütmek için işlenir. İşleme, platform
            hizmetinin ifası için gerekli olduğu ölçüde Kanun’un 5 inci maddesinin ikinci fıkrasının (c) bendine dayanır. Kayıtlar, ilgili işlemin
            taraflarına ve hizmeti sunan altyapı sağlayıcılarına, işlevin gerektirdiği ölçüde açılır. Ödeme teyidi tarafların beyanıdır; Influmatch, marka
            ile üretici arasındaki ödemeyi tahsil etmez ve bu işlem için kart veya banka hesap bilgisi istemez.
          </p>

          <H4 id="teslimat">2.6. Takas Teslimat Adresi</H4>
          <p>
            Teslimat için alıcının adı, telefonu, açık adresi, il ve ilçesi, posta kodu ve gerekli teslimat notu ilgili iş birliği ekranından alınır.
            Kendi bilgilerinizi girdiğinizde işlem, gönderim işlevinin ifası için Kanun’un 5 inci maddesinin ikinci fıkrasının (c) bendine dayanır. Başka
            bir alıcının bilgileri bildirilirse, bunlar yalnızca teslimatın gerçekleştirilmesindeki meşru menfaat için ve gerekli olduğu ölçüde aynı
            fıkranın (f) bendi uyarınca işlenir.
          </p>
          <p className="mt-2">
            Adresi ilgili iş için paylaşmanız, anlaşma özetinin iki tarafça onaylanması ve iş birliğinin sürmesi şartıyla bilgiler ilgili marka hesabına
            açılır. Marka ürünü gönderildi olarak işaretlediğinde veya iş birliği tamamlandığında ya da iptal edildiğinde platformdaki marka erişimi
            kapanır. Marka, yalnızca gönderim ve teslimat için gerekli bilgileri taşıyıcıya verebilir. Adres, e-posta ve bildirim metinlerine eklenmez.
            Altyapı sağlayıcıları adresi uygulamanın çalışması ve depolama için işler.
          </p>
          <p className="mt-2">
            Adresi sonraki işler için ayrıca kaydetmeyi seçerseniz, kayıtlı kopya size sonraki takaslarda sunulur; yeni iş için yeniden paylaşmadıkça
            markaya açılmaz. Bu kayıt, istediğiniz kolaylık işlevinin sunulması için işlenir ve ayarlardan silinebilir. Ayrı kaydetmediğiniz iş birliği
            adresi, gönderildi kaydından veya bu kayıt yoksa tamamlanma ya da iptalden 30 gün sonra aktif sistemden silinir.
          </p>

          <H4>2.7. Mesajlar, Şikâyetler ve Uyuşmazlıklar</H4>
          <p>
            Mesajlar, sohbet görselleri, okunma bilgisi ve teslim dosyaları, ilgili tarafların iletişimi ve iş birliğinin yürütülmesi için Kanun’un 5 inci
            maddesinin ikinci fıkrasının (c) bendi uyarınca işlenir. Sohbet, ilgili taraflara açıktır. Görevli yönetici rutin olarak sohbetleri okuyamaz;
            şikâyette bildirilen mesaj kopyasını, ödeme veya teslimat uyuşmazlığında ise inceleme için gerekli anlaşma, teslimat, kanıt ve ilgili sohbet
            odası kayıtlarını inceleyebilir. Yönetici erişimleri kaydedilir. Hukuki talepler ve somut uyuşmazlıklar için gerekli veriler aynı fıkranın
            (e) bendi; şikâyet incelemesi, kötüye kullanımın önlenmesi ve platform tedbirleri için gerekli veriler ise (f) bendi uyarınca işlenir. Dosya
            ve sohbet altyapısı sağlayıcıları verileri hizmetin sunulması için işler. Yetkili kurum, merci veya mahkemelere yalnızca hukuken gerekli
            kayıtlar verilir.
          </p>

          <H4>2.8. Sosyal Medya Ölçümü ve Otomatik Değerlendirmeler</H4>
          <p>
            Bağladığınız Instagram veya TikTok hesabının kullanıcı adı ve gönderi bağlantısı, herkese açık takipçi, etkileşim ve gönderi ölçümlerini
            almak için Apify’a iletilir. Ölçümler, seçtiğiniz bağlı hesap işlevini sağlamak ve profile ilişkin bilgileri güncellemek için gerekli olduğu
            ölçüde Kanun’un 5 inci maddesinin ikinci fıkrasının (c) bendi uyarınca işlenir. Hesap güveni, keşif sıralaması, mavi tik ve zamanında teslim
            veya ödeme rozetleri için profil, doğrulama, etkileşim ve iş birliği kayıtları, keşif hizmetini düzenleme ve yanıltıcı kullanımı önleme
            yönündeki meşru menfaat kapsamında işlenir. Profil görüntüleme sayısı ilgili özellikte toplu olarak gösterilir; görüntüleyenin kimliği
            kullanıcıya açıklanmaz. Son görülme bilgisi diğer üyelere gösterilmez.
          </p>
          <p className="mt-2">
            Bekleyen hesapta gerekli profil fotoğrafı ve sosyal hesap 14 gün içinde eklenmezse hesap otomatik olarak reddedilebilir. Ret gerekçesi
            bildirilir; platform üzerinden iletilen itirazı görevli yönetici inceler. Gönderisi olmayan sosyal hesabın doğrulanmaması, güven skoru, rozet ve
            sıralama gibi değerlendirmeler için de açıklama veya inceleme isteyebilirsiniz. Platform içi itiraz usulü, Kanun’un 11 inci maddesindeki
            haklarınızı sınırlamaz.
          </p>

          <H4>2.9. Destek, Bildirimler, Görevler ve Tercihler</H4>
          <p>
            Destek talepleri, geri bildirimler, engelleme ve şikâyet kayıtları, davet kodları, görev kanıtları ve bildirim tercihleri; talebi yanıtlamak,
            seçtiğiniz işlevleri sunmak, görev ve ödül şartlarını kontrol etmek ve kötüye kullanımı önlemek için işlenir. İşleme, işlevin sunulmasında
            Kanun’un 5 inci maddesinin ikinci fıkrasının (c) bendine; platform güvenliğinde (f) bendine; kişisel veri başvurularının işlenmesinde veri
            sorumlusunun hukuki yükümlülüğünü yerine getirmesi için (ç) bendine dayanır.
          </p>
          <p className="mt-2">
            İşlem e-postaları, ilgili bildirim tercihlerine göre e-posta sağlayıcısına iletilir. Mobil testte uzaktan bildirim etkinse cihaz anahtarı,
            bildirim başlığı ve kısa metin, bildirim altyapısı tarafından işlenir. Pazarlama e-postası, SMS ve arama için tercihler ayrı tutulur;
            pazarlama yapılması hâlinde ilgili kanal, açık rızanıza ve ticari ileti onayınıza dayanarak kullanılır. İşlem bildirimleri için verilen tercih
            pazarlama onayı sayılmaz.
          </p>

          <H4>2.10. İşlem Güvenliği, Çerez ve Hesap Silme Kayıtları</H4>
          <p>
            Supabase Auth ve Vercel, sundukları hizmet kapsamında bağlantı ve IP kayıtları oluşturabilir. Influmatch’in uygulama veri tabanında genel
            amaçlı bir IP/trafik günlüğü tutulmaz. Giriş yapmadan hesap silme sayfasında kötüye kullanımı sınırlamak için IP adresinden türetilen özet
            değer kullanılır. Görevli yöneticinin telefon, belge, ek ve kayıt görüntülemeleri ile veri indirme işlemleri kayda alınır. İşleme, hesap ve
            hizmet güvenliğindeki meşru menfaat için Kanun’un 5 inci maddesinin ikinci fıkrasının (f) bendi; mevzuattan doğan kayıt yükümlülükleri
            uygulanıyorsa, o yükümlülükle sınırlı olarak (ç) bendi uyarınca gerçekleştirilir.
          </p>
          <p className="mt-2">
            Oturum, tercih ve parola sıfırlama çerezleri, siteyi ve seçtiğiniz ayarları işletmek için kullanılır. İsteğe bağlı performans ölçümü yalnızca
            tercihiniz açıkken çalışır ve açık rızanıza dayanır. Ayrıntılar Çerez Politikası’nda yer alır.
          </p>
        </div>

        <div>
          <H3>3. Alıcılar ve Yurt Dışına Aktarım</H3>
          <p>
            Veriler, yukarıdaki amaçlarla ilgili marka veya içerik üreticisi hesabına, gönderim kapsamında ilgili taşıyıcıya, kullanılan teknik hizmet
            sağlayıcılarına ve hukuki yükümlülüğün gerektirdiği hâllerde yetkili kamu kurumlarına, adli mercilere veya mahkemelere açıklanabilir.
            Alıcılara, amaç için gereken veri iletilir.
          </p>
          <p className="mt-2">
            Yurt dışı altyapı akışları; Singapur bölgesindeki veri tabanı ve uygulama işlevleri dâhil Supabase ve Vercel’i, özel dosyalar için Cloudflare
            R2’yi, işlem e-postaları için Resend’i, sosyal medya ölçümü için Apify’ı ve mobil testte etkinse Expo, Apple ve Google bildirim hizmetlerini
            kapsar. Google ile giriş seçildiğinde Google kimlik hizmeti de giriş işlemine katılır. Supabase ve Vercel’in sözleşme tarafları ABD’de, Apify
            Çekya’da olup ABD altyapısı kullanır. Sunucu bölgesi, sağlayıcının veya alt sağlayıcının erişebildiği tek ülke anlamına gelmez.{' '}
            <Pending>R2 depolama, destek erişimi ve yedekleme için fiilî ülke bilgileri</Pending>
          </p>
          <p className="mt-2">
            Düzenli yurt dışı aktarımı için Kanun’un 9 uncu maddesinde öngörülen şartlar aranır. Bu metin bir yurt dışı aktarım rızası değildir. Yayım
            tarihi itibarıyla standart sözleşme ve bildirim durumu:{' '}
            <Pending>fiilen etkin akışlar için hukuki dayanak; durdurulan akışlar ve tarihleri</Pending>. Henüz kullanılmayan ödeme ve uygulama mağazası
            satın alma hizmetleri bu aydınlatmanın kapsamına dâhil değildir.
          </p>
        </div>

        <div>
          <H3 id="saklama">4. Saklama ve Silme</H3>
          <p>
            Veriler, ilgili amaç için gerekli süreyle veya uygulanabilir mevzuatın öngördüğü süreyle saklanır. Veri kategorisi bazında süre, aktif
            sistemden silme ve yedeklerin silme döngüsü Saklama ve İmha Politikası’nda açıklanır. Hesabınızı silmeden önce iş birliği kayıtlarını
            indirebilirsiniz. Hesap silme işlemi, ortak teklif, sohbet ve iş birliği kayıtlarının karşı tarafın ekranından da kaldırılması sonucunu
            doğurabilir. Yedeklerde kalan kopyalar aktif kullanıma açılmaz ve ilgili yedek döngüsünde silinir. Kanuni saklama zorunluluğu veya somut bir
            hukuki talep için korunması gereken kayıtlar, bu sebeple sınırlı olarak tutulur.
          </p>
        </div>

        <div>
          <H3>5. Haklarınız ve Başvuru</H3>
          <p className="mb-2">Kanun’un 11 inci maddesi kapsamında kendinizle ilgili olarak şu haklara sahipsiniz:</p>
          <Ul>
            <li>Kişisel verilerinizin işlenip işlenmediğini öğrenmek; işlenmişse buna ilişkin bilgi istemek.</li>
            <li>Verilerin hangi amaçla işlendiğini ve amacına uygun kullanılıp kullanılmadığını öğrenmek.</li>
            <li>Yurt içinde veya yurt dışında verilerin aktarıldığı üçüncü kişileri bilmek.</li>
            <li>Eksik veya yanlış işlenen verilerin düzeltilmesini istemek.</li>
            <li>Kanun’un 7 nci maddesindeki koşullar çerçevesinde verilerin silinmesini veya yok edilmesini istemek.</li>
            <li>Düzeltme, silme veya yok etme işlemlerinin, verilerin aktarıldığı üçüncü kişilere bildirilmesini istemek.</li>
            <li>Verilerinizin münhasıran otomatik sistemlerle analiz edilmesi sonucu aleyhinize bir sonuç doğmasına itiraz etmek.</li>
            <li>Verilerin kanuna aykırı işlenmesi nedeniyle zarara uğramanız hâlinde zararın giderilmesini istemek.</li>
          </Ul>
          <p className="mt-2">
            Başvurunuzu uygulamadaki destek formunda KVKK Başvurusu türünü seçerek, veri sorumlusuna daha önce bildirdiğiniz ve sistemde kayıtlı e-posta
            adresinden destek@influmatch.net adresine yazarak veya yukarıdaki posta adresine imzalı olarak gönderebilirsiniz. Kimlik doğrulaması
            gerektiğinde talebin niteliğiyle sınırlı ek doğrulama isteyebiliriz. Başvurunuz en kısa sürede ve en geç 30 gün içinde sonuçlandırılır.
            Ayrıntılar KVKK Başvuru Usulü metninde yer alır.
          </p>
        </div>

        <div>
          <H3>6. İşletmecinin Değişmesi</H3>
          <p>
            Influmatch’i işleten kişi veya veri sorumlusu değişirse, değişiklik yürürlüğe girmeden önce yeni veri sorumlusunun kimliğini, iletişim
            bilgilerini ve değişiklikten etkilenen veri işleme ve aktarım faaliyetlerini size bildiririz. Bu bilgilendirme, tek başına sözleşme devri
            onayı veya kişisel veri işleme rızası yerine geçmez.
          </p>
        </div>
      </div>
    </div>
  )
}
