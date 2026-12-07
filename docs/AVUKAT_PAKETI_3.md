# Avukat paketi — 3. tur (2026-12-07, son 3 cevap hakkı)

> Hukuk danışmanına **3 mesajda** gönderilmek üzere. Mesajları sırayla, olduğu gibi yapıştır. Bu dosyada kişisel bilgiler yer tutucu
> (`[AD SOYAD]`, `[ADRES]`); gerçek bilgilerle doldurulmuş kopyası repoya girmeyen `docs/AVUKAT_PAKETI_3_GONDERILECEK.md`.
>
> **Neden bu biçim:** 2. cevapta danışman metin yazmadı, analiz verdi. Kalan 3 cevapta analiz değil, **yayımlanabilir metin** ve
> **evet/hayır kararları** istiyoruz. Her mesaj: (1) yaptıklarımız, (2) kesin teslim listesi, (3) cevap biçimi kuralları.
> Cevap yarım kalırsa (uzunluk sınırı) aynı mesajı tekrar gönderme; bir sonraki mesajın başına "önceki cevabın şu maddeden devam etsin"
> eklenebilir, ama o da bir hak harcar. Bu yüzden her mesajda öncelik sırası yazılı.
>
> Bilgiler kodun ve canlı veritabanının 2026-12-07 hâlinden (PR #137 sonrası). Claude yasal metin yazmaz; gelen metinler `app/legal/page.tsx`'e
> ve ilgili ekranlara yerleştirilir.

---

## Gönderim öncesi kontrol (sahip)

- [ ] Mesaj 1'deki `[AD SOYAD]`, `[ADRES]`, `[E-POSTA]` dolu kopyayı (`_GONDERILECEK`) kullan.
- [ ] Danışman insan avukatsa üç mesajı tek belge olarak ver; Bölüm "Teslim listesi" sözleşmeye eklenebilir.
- [ ] Gelen her cevabı bana (Claude'a) aynen yapıştır; metinleri yerleştirip eksikleri işaretlerim.

---

## Mesaj 1 — KVKK belgeleri ve yurt dışı aktarım (öncelik: en yüksek)

```
Merhaba. 2. değerlendirmeniz için teşekkürler; önerilerinizin teknik olanlarını uyguladık (liste aşağıda). Kalan 3 mesaj hakkımız var ve bu
sefer analiz değil, DOĞRUDAN YAYIMLANABİLİR TÜRKÇE METİN ve net KARAR istiyoruz. Lütfen önceki bulguları tekrar etmeyin.

CEVAP KURALLARI (üç mesajın hepsi için)
- Her teslimi başlığıyla ve numarasıyla verin ("T1 — KVKK Aydınlatma Metni" gibi); metni kopyalanıp siteye konacak hâlde, eksiksiz yazın.
- Bilmediğiniz bir bilgi varsa [KÖŞELİ PARANTEZ] yer tutucu koyun ve devam edin; soru sorarak durmayın.
- Evet/hayır sorularına önce "EVET" veya "HAYIR", sonra en fazla 3 cümle gerekçe.
- Uzunluk sınırına yaklaşırsanız öncelik sırasına göre ilerleyin ve en sonda "Yazılamayanlar: ..." diye listeleyin.
- Bir uygulamamızı riskli buluyorsanız "DEĞİŞTİRİN: ..." diye tek satırda ne yapmamız gerektiğini yazın; biz kodu değiştiririz.

UYGULADIKLARIMIZ (7 Aralık 2026, canlıda)
1. Teklifte "Kabul et" kalktı: düğme "Görüşmeyi başlat", aşama "Görüşülüyor". Teklif beklemede soru sormak için ayrı düğme "Soru sor".
   Bağlayıcı an: iki tarafın anlaşma özetini onaylaması. Onaylanan sürümün değişmez kopyası saklanıyor, iki taraf indirebiliyor (yazdırılabilir).
   Taraflar birbirinin e-postasını artık görmüyor; iletişim uygulama içi sohbette.
2. Anlaşma özetinde yapılandırılmış lisans alanları: mecra (yalnızca içerik üreticinin hesabı / markanın sosyal medya hesapları / markanın web
   sitesi-e-ticaret / basılı ve açık hava; çoklu seçim), markanın kullanım süresi (1/3/6/12/24 ay; yalnızca üreticinin hesabı seçiliyse süre yok),
   ülke (Türkiye / tüm ülkeler), ücretli reklamda kullanım (evet/hayır), markanın düzenlemesi (evet/hayır), üçüncü kişiye kullandırma
   (evet/hayır) + serbest "ek not". Değişiklik iki onayı sıfırlar.
3. Vergi levhası ekranı: "Belgeniz yapay zekâ servislerine gönderilmez; kendi uygulamamızda kontrol edilir. Barındırma sağlayıcımızın (Supabase)
   gizli depolama alanında saklanır, yalnızca siz ve Influmatch ekibi görebilir; dosya karardan 30 gün sonra silinir, doğrulama sonucu kalır."
   Dosya onay/ret kararından 30 gün sonra otomatik silinir (retlerde açık itiraz varsa itiraz kararından 30 gün sonra); unvan, vergi no, vergi
   dairesi, il ve karar kaydı hesap silinene kadar kalır. Yükleme öncesi maskeleme yok.
4. Barter adresi: "Bu iş için paylaş" ile "Sonraki iş birliklerim için kaydet" ayrıldı (kaydet kutusu varsayılan boş). Kaydedilmeyen adres,
   marka "Ürünü gönderdim" dedikten ya da iş birliği tamamlandıktan/iptal edildikten 30 gün sonra platformdan silinir. Kaydedilen adres
   kullanıcı silene ya da hesap silinene kadar kalır. Markaya görünürlük kuralı aynı (çift onay + süren iş + gönderilene kadar).
5. KVKK başvurusu: destek formunda "KVKK Başvurusu" türü var; başvuru tarihi ve 30 günlük son gün kaydediliyor, yönetici panelinde sayaç var.
   Kimlik doğrulama: başvuru giriş yapılmış hesaptan geliyor (hesap sahibi kabul ediliyor). Giriş yapamayan için ayrı yol aşağıda (6).
6. Giriş yapmadan hesap silme sayfası (influmatch.net/hesap-silme): e-posta + not. Yanıt, e-postanın kayıtlı olup olmadığını belli etmez.
   Hesap otomatik silinmez; yönetici o e-posta adresine yazıp doğrular, sonra siler. Aynı IP'den günde en fazla 3 talep (IP özetlenmiş hâlde
   saklanır). Talepler 30 gün sayaçla listelenir.
7. Hesap silmeden önce: silme penceresinde kullanıcının iş birlikleri "Kaydı indir" bağlantılarıyla listelenir (anlaşma, teslimatlar, ödeme
   işaretleri, olaylar, o iş birliğinin sohbeti); açık anlaşmazlık varsa uyarı çıkar. Silme engellenmez.
8. Yaş ekranı: "18 yaşını doldurduğumu beyan ederim." + doğum yılı (saklanmaz). 18'den küçükse devam edemez.

HÂLÂ AÇIK OLAN GERÇEK DURUM (kararınızı bekliyor)
- Yurt dışı aktarım için hiçbir standart sözleşme imzalanmadı, Kurul'a bildirim yapılmadı.
- Hesap silinince kullanıcının teklif, sohbet, iş birliği, anlaşmazlık kayıtları karşı taraf için de siliniyor (veritabanında cascade).
  Silmeden önce indirme var; ayrı "kısıtlı saklama" yok.
- Telefon üç rolde zorunlu (sahip kararı). Amaç ekranda: "Acil durumda (ör. iş birliğinde yazarak ulaşılamadığında) sana ulaşabilmemiz için.
  Numaranı yalnızca Influmatch ekibi görür." SMS doğrulaması yok, ileride gelecek; numara hiçbir kullanıcıya gösterilmiyor.
- Kayıtta tek kutu: "Kullanım Koşulları ve Gizlilik Politikası'nı okudum ve kabul ediyorum." Google ile kayıtta aynı kutu profil
  tamamlama adımında.
- Eksik profil otomatik reddi (14 gün içinde fotoğraf + sosyal hesap eklemeyen bekleyen hesap): nedenli ret bildirimi + itiraz; itirazı
  yönetici (insan) inceler.
- Doğum yılı kuralı: içinde bulunulan yıl - doğum yılı >= 18. Bu yıl 18 olacak ama doğum günü gelmemiş kişi (fiilen 17) geçebiliyor;
  beyan kutusu var.
- Uygulama kendi IP / trafik kaydı tutmuyor; Supabase Auth ve Vercel kendi kayıtlarını tutuyor (süre ve erişim sağlayıcıya bağlı).

VERİ İŞLEYENLER (doğrudan alıcılar; hepsi talimatla işler, kendi amaçları için değil — aksini düşünüyorsanız yazın)
a) Supabase Inc. (ABD şirketi; veritabanı, giriş, dosya, gerçek zamanlı; sunucu Singapur, Frankfurt'a taşıma Kasım-Aralık planlı) — tüm veriler.
b) Vercel Inc. (ABD; barındırma, sunucu fonksiyonları Singapur) — tüm istekler, IP, çerez.
c) Cloudflare Inc. (ABD; R2 dosya deposu) — sohbet görselleri, teslim dosyaları.
d) Resend (ABD; e-posta) — e-posta adresi, bildirim metni, doğrulama kodu.
e) Expo / Apple APNs / Google FCM (ABD; push) — cihaz anahtarı, bildirim başlığı/metni. Mobil uygulama mağazada değil, yalnızca test.
f) Apify (Çekya merkezli, altyapısı ABD; sosyal medya ölçümü) — kullanıcının bağladığı Instagram/TikTok kullanıcı adı ve gönderi bağlantısı.
g) Google (Google ile giriş; OAuth) — ad, e-posta, profil fotoğrafı bize gelir.
h) iyzico (Türkiye) ve Apple / Google mağaza ödemeleri — satış açılınca.
Veri sorumlusu şirket kurulana kadar gerçek kişi: [AD SOYAD], [ADRES], [E-POSTA]. Şirket 1 Ocak 2027'de kurulacak.

TESLİM LİSTESİ (öncelik sırasıyla)

T1 — YURT DIŞI AKTARIM UYGULAMA PAKETİ
  a) Yukarıdaki her alıcı (a-g) için tek satır: hangi standart sözleşme modülü (veri sorumlusundan veri işleyene vb.), kim imzalar,
     sağlayıcı imzalamazsa ne yapılır.
  b) Standart sözleşme EKLERİNİN bizim için doldurulmuş içeriği (aktarılan veri kategorileri, ilgili kişi grupları, amaç, süre, teknik ve
     idari tedbirler) — Supabase ve Vercel için hazır metin; diğerleri için aynı şablonun farkları.
  c) Kurul'a bildirim dilekçesi / üst yazı metni (gerçek kişi veri sorumlusu adına), eklenecekler listesi, gönderim yolu (KEP adresi var mı,
     yoksa fiziki), noter onaylı çeviri gerekip gerekmediği.
  d) İmza tamamlanana kadar: hangi akışları DURDURALIM (ör. Apify ölçümü, push, e-posta) ve hangileri için hangi geçici önlem. Evet/hayır listesi.
  e) Sağlayıcı standart sözleşmeyi imzalamayı reddederse (büyük ABD şirketleri genelde kendi DPA'sı dışında imzalamaz) Türkiye'de
     barındırma dışında yolumuz var mı? Gerçekçi seçenekler.
  f) Frankfurt'a taşıma sonrası değişen tek şey nedir, yeniden bildirim gerekir mi?

T2 — KVKK AYDINLATMA METNİ (tam metin, sitenin Gizlilik sekmesi)
  Veri sorumlusu gerçek kişi (yer tutucularla) + şirkete geçiş cümlesi. Her işleme amacı için: veri kategorisi, toplama yöntemi, hukuki sebep,
  alıcı grubu. Mutlaka: telefon, barter adresi (başkasının adresi/telefonu girilebileceği dahil), vergi levhası (30 gün), yaş beyanı,
  sohbet ve yöneticinin yalnızca şikâyet / anlaşmazlıkta erişimi, sosyal medya ölçümü (Apify), Google ile giriş, sağlayıcıların IP kayıtları,
  otomatik değerlendirmeler (güven skoru, mavi tik kuralı, keşif sıralaması, eksik profil reddi) ve itiraz, yurt dışı aktarım (T1'e uygun),
  m.11 hakların TAMAMI, başvuru usulü (T5), saklama süreleri (T4'e atıf).

T3 — ALAN ALTI KISA NOTLAR VE KAYIT KUTULARI (her biri en fazla 2 cümle, ekrana konacak)
  a) Telefon (zorunlu kalacak; sahip kararı). Mevcut not yeterli mi; değilse yeni metin. Zorunlu tutmak HUKUKEN SAVUNULAMAZ diyorsanız
     "DEĞİŞTİRİN" yazın, isteğe bağlıya çeviririz.
  b) Barter adresi (paylaş + kaydet kutusu dahil), başkasının adresi girilirse ilgili kişiye bildirim cümlesi.
  c) Vergi levhası (mevcut metni onaylayın/düzeltin) + yükleme öncesi maskeleme talimatı gerekiyorsa cümlesi (ör. "TC kimlik no'yu karartabilirsiniz").
  d) Yaş ekranı; doğum yılı kuralımız (fiilen 17 olanın geçebilmesi) yeterli mi, ay da sormalı mıyız — EVET/HAYIR.
  e) Kayıt formu: kaç kutu, her birinin metni (sözleşme kabulü ayrı, "aydınlatmayı okudum" bilgilendirme bağlantısı mı kutu mu?),
     Google ile kayıtta nerede gösterilmeli.
  f) Pazarlama e-postası, SMS, arama için ayrı açık rıza / ticari ileti onay metinleri (üç ayrı kutu).
  g) KVKK başvuru formu türü seçilince gösterilecek not (kimlik doğrulama ve 30 gün).
  h) Hesap silme penceresi ve /hesap-silme sayfası için silinen/kalan veriyi anlatan 3-4 cümle.

T4 — SAKLAMA VE İMHA TABLOSU (metin + tablo: veri | saklama başlangıcı | bitiş olayı | süre | imha yöntemi | yedeklerden düşme)
  Satırlar: hesap ve profil, telefon, kayıtlı adres, iş birliğine özgü adres, vergi levhası dosyası, vergi doğrulama sonucu, sohbet ve
  görselleri, iş birliği kaydı ve onaylı anlaşma sürümü, anlaşmazlık dosyası ve kanıtlar, destek/KVKK başvuruları, rıza kayıtları,
  hassas erişim günlüğü, bildirimler, silinmiş hesabın yedeklerde kalan kopyası (Supabase günlük yedek, [7] gün), sağlayıcı IP kayıtları,
  satış başlayınca fatura/ödeme kayıtları. Hesap silinince karşı tarafın da kaybettiği kayıtlar için önerdiğiniz KISITLI SAKLAMA modeli
  (hangi kayıt, kaç gün, kim erişir) — tek paragraf, biz uygularız.

T5 — KVKK BAŞVURU USULÜ METNİ (sitede yayımlanacak): kanallar (uygulama içi form, destek@influmatch.net, posta/KEP), kimlik doğrulama
  (ölçülü), 30 gün, ücret, ret/eksik başvuru, Kurul'a şikâyet hakkı. Giriş yapamayan için e-postayla doğrulama yöntemimiz yeterli mi — EVET/HAYIR.

T6 — VERİ İHLALİ MÜDAHALE PLANI: 72 saat içinde Kurul'a bildirim adımları, ilgili kişilere bildirim metni şablonu, iç kayıt formu.
  (Tek yönetici var; sağlayıcıdan gelen ihlal bildirimi dahil.)

T7 — KARARLAR (EVET/HAYIR + 3 cümle)
  a) VERBİS: gerçek kişi veri sorumlusu olarak bugün kayıt gerekir mi? Şirket kurulunca? (Çalışan yok, ana faaliyet kişisel veri işleme mi?)
  b) Kişisel Veri İşleme Envanteri ve Saklama-İmha Politikası belgesi bizim için zorunlu mu, zorunlu değilse yine de tutalım mı?
  c) Vergi levhasında şahıs işletmesinin TCKN'si: kullanıcıya maskeleme önermek yeterli mi, yoksa sistem mi maskelemeli?
  d) Hesap silindiğinde karşı tarafın kayıtlarını kısıtlı süre saklamazsak (bugünkü durum) risk ne düzeyde?
  e) Şirkete geçişte üyelerden yeniden sözleşme kabulü almak gerekir mi, yoksa bildirim yeterli mi?

Sonraki mesajda sözleşmeleri ve platform kurallarını göndereceğim.
```

---

## Mesaj 2 — Sözleşmeler, iş birliği, içerik ve platform sorumluluğu

```
İkinci mesaj (3'ten). Aynı cevap kuralları geçerli: doğrudan yayımlanabilir metin, yer tutucu, EVET/HAYIR, "DEĞİŞTİRİN".

ÜRÜN GERÇEKLERİ (metinler bunlara uymalı; sahip kararları)
- Influmatch, Instagram/TikTok influencer ve UGC üreticilerini markalarla buluşturur. Komisyon almaz; marka-üretici ödemesi platformdan
  geçmez, platform para tutmaz, emanet yok. Platform tarafları buluşturur; iş birliğinin yürütülmesinden, ürün gönderiminden, tarafların
  edimlerinden ve paylaşılan içerikten doğan uyuşmazlıklardan sorumlu değildir — kendi platform, kayıt ve veri güvenliği yükümlülüklerimizi
  dışlamadan yazılmalı (önceki uyarınız).
- Akış: marka ilan açar veya teklif gönderir → influencer başvurur / "Görüşmeyi başlat" / "Soru sor" / "Reddet" → iş birliği "Görüşülüyor"
  aşamasında açılır → bir taraf anlaşma özetini yazar (teslimatlar, ücret veya barter, ödeme vadesi, yapılandırılmış lisans, revize sayısı en
  fazla 2), diğeri onaylar → ONAY ANI BAĞLAYICI AN; onaylı sürüm indirilebilir → taslak gönderimi, revize, yayın linki → marka "ödedim",
  influencer "aldım" der → tamamlanır. Ödeme gelmezse: hatırlatmalar (0/3/7/14. gün), influencer "Ödeme alamadım" bildirimi, iki taraf kanıt
  yükler, yönetici hesap tedbirine karar verir (askıya alma), itiraz hakkı var. Teslim edilmezse marka "Teslim edilmedi" bildirir.
- Rozetler: mavi tik (kurala göre otomatik), "Zamanında Ödeme" / "Zamanında Teslim" (kayıtlara göre otomatik, kuralı kaybedince geri alınır),
  Kurucu Üye (0 TL kampanyasından önce doğrulananlar, kalıcı), etkinlik rozetleri. Marka doğrulaması: vergi levhası + kurumsal e-posta.
- Görevler: kullanıcılar Influmatch'i tanıtan video / story paylaşır (#reklam etiketi kontrol ediliyor) veya davet koduyla kullanıcı getirir;
  ödül: ücretsiz Spotlight günü veya indirim yüzdesi (para değil; satış açılınca hesaba işlenir). Yani platform kendi reklamını influencer'lara
  yaptırıyor.
- Sosyal medya istatistikleri: kullanıcının bağladığı hesabın herkese açık verisi Apify ile çekiliyor (takipçi, etkileşim, gönderi ölçümü).
- Profiller yalnızca giriş yapmış üyelere görünür; arama motorlarına kapalı. Şikâyet, engelleme, içerik kaldırma ve ilan kaldırma var.
- Marka taahhüdü (ilk ilan/tekliften önce bir kez, şu anki geçici metin): "Bu iş birliğinin tüm yazışma, onay ve teslim kayıtları saklanır.
  Ödeme yapılmazsa influencer bu kayıtları yasal süreçte kullanabilir; ödeme yapmayan markaların hesabı askıya alınır." Önceki uyarınıza
  göre (silmede kayıt kaybı, garanti dili, yöneticinin merci gibi görünmesi) yeniden yazılmalı.
- Hesap her zaman silinebilir (yukarıdaki T4 kararınıza göre kısıtlı saklama ekleyeceğiz).
- "Influmatch" adı için marka tescili başvurusu: [YAPILMADI / YAPILDI — sahip doldursun]. Alan adı influmatch.net.

TESLİM LİSTESİ (öncelik sırasıyla)

S1 — KULLANICI SÖZLEŞMESİ (tam metin): taraflar (gerçek kişi işletmeci, şirkete devir hükmü), tanımlar, üyelik + 18 yaş, hesap türleri ve
  doğrulama, platformun rolü ve sınırlı sorumluluk (önceki md. 4 eleştirinize göre), kullanıcı yükümlülükleri (doğru bilgi, sahte istatistik
  yasağı, reklam mevzuatı), kullanıcı içeriği ve platforma verilen gösterim lisansı (profil fotoğrafı, portfolyo, logo), yasak içerik,
  şikâyet ve kaldırma (5651), rozet ve doğrulamaların anlamı (garanti olmadığı), askıya alma / kapatma ve itiraz, hesap silme ve sonuçları,
  ücretli hizmetlere atıf (ayrı koşullar), sözleşme değişikliği bildirimi, uygulanacak hukuk ve tüketici yetki kurallarını saklı tutan uyuşmazlık
  maddesi, bildirim adresi.

S2 — İŞ BİRLİĞİ VE BARTER KOŞULLARI (ayrı metin, anlaşma özeti onayında bağlantı verilecek): sözleşmenin taraflar arasında kurulduğu,
  bağlayıcı anın anlaşma özeti onayı olduğu; teslim, revize (en fazla 2), yayın ve yayında kalma; reklam açıklaması (#reklam) yükümlülüğü ve
  kimin sorumlu olduğu; ödeme taraflar arasında, vade; lisans alanlarımızın her birinin hukuki anlamı (mecra, süre, ülke, ücretli reklam,
  düzenleme, üçüncü kişi) ve "lisans seçilmemişse" varsayılan kural; barter: gönderim masrafı, hasar/kayıp, teslim edilememe, iade, ürünün
  mülkiyeti; markanın adresi yalnızca gönderim için kullanması, pazarlama yasağı, taşıyıcıya yalnızca gerekli bilgi, ihtiyaç bitince kopyaların
  silinmesi; iptal; platformun kayıt tutması, hatırlatma ve hesap tedbiri (merci olmadığı).
  + Anlaşma özetine EKLEMEMİZ GEREKEN ALANLARIN listesi (alan adı | seçenekler | zorunlu mu).

S3 — EKRAN METİNLERİ (her biri en fazla 2 cümle)
  a) Anlaşma özetini onayla düğmesinin yanındaki bilgilendirme / onay kutusu metni (bağlayıcılığı anlatan).
  b) "Görüşmeyi başlat" düğmesinin altındaki tek cümle (bağlayıcı olmadığını anlatan).
  c) Marka taahhüt metni ve kutusu (yeni hâli).
  d) Anlaşmazlık bildirimi açılırken ve yönetici tedbir kararı bildiriminde kullanılacak cümleler (merci olmadığımızı anlatan).
  e) Rozet açıklamaları için tek cümlelik çekince (mavi tik / Zamanında Ödeme bir garanti değildir).

S4 — 5651 VE TRAFİK KAYDI: yer sağlayıcı mıyız — EVET/HAYIR. Evetse yükümlülük listesi ve TEKNİK ŞARTNAME: hangi alanlar kaydedilecek
  (IP, port, zaman, kullanıcı kimliği, işlem türü?), saklama süresi (en az / en çok), bütünlük ve gizlilik (hash, erişim kaydı), sohbet içeriğinden
  ayrım, yetkili makam talebi ve içerik kaldırma iş akışı + kayıt formu. Yer sağlayıcı bildirimi (BTK) gerekir mi — EVET/HAYIR.

S5 — 6563 / ETBİS: Eşleştirme hizmeti için "elektronik ticaret aracı hizmet sağlayıcı" sayılıyor muyuz — EVET/HAYIR; evetse bugün ETBİS'e
  gerçek kişi olarak mı kaydolmalıyız, şirket kurulunca ne değişir, aracı hizmet sağlayıcı yükümlülükleri listesi (satıcı bilgilerinin
  gösterilmesi, şikâyet yönetimi vb.) ve hangileri bize uygulanır.

S6 — REKLAM MEVZUATI: (i) Görevler kurgusu (platformun kendi tanıtımını ödül karşılığı influencer'lara yaptırması) için zorunlu açıklama
  ve görev metni koşulları; (ii) markaların influencer reklamlarında platformun bir yükümlülüğü var mı (ör. #reklam hatırlatması yeterli mi);
  (iii) ödül olarak Spotlight günü/indirim vermek çekiliş/promosyon izni gerektirir mi — EVET/HAYIR; (iv) davet kodu ödülleri için aynı soru.

S7 — FİKRİ MÜLKİYET VE ÜÇÜNCÜ TARAF: (i) Instagram/TikTok adlarını ve logolarını "Desteklenen platformlar" olarak kullanmak; (ii) Apify ile
  herkese açık istatistik çekmek (platform kullanım koşulları ve KVKK); (iii) "Influmatch" marka tescili yapılmadıysa risk ve öncelik.

Son mesajda satış, mağaza, ileti ve çerez konularını göndereceğim.
```

---

## Mesaj 3 — Satış, abonelik, mağaza, ileti, çerez ve "atladığımız ne var"

```
Üçüncü ve son mesaj. Aynı cevap kuralları. Bu cevaptan sonra soru soramayacağız; eksik bilgi varsa varsayımınızı yazıp metni tamamlayın.

SATIŞ GERÇEKLERİ
- Ürün: Spotlight aboneliği (aylık/yıllık, otomatik yenileme). Liste fiyatları KDV HARİÇ belirlendi: Influencer Basic 149 / 1.490 TL,
  Pro 299 / 2.990 TL; Marka Basic 990 / 9.900 TL, Pro 2.490 / 24.900 TL. Önerinize göre tüketiciye KDV dahil toplam baştan gösterilecek.
  Alıcı tüketici mi işletme mi: hesap türüne değil alım amacına bakacağız — nasıl soracağımızı yazın.
- Ödeme: web'de iyzico (kart yalnızca iyzico formunda), mobilde App Store / Google Play uygulama içi satın alma (Apple/Google satıcı sıfatıyla).
- İptal: dönem sonunda biter, kalan süre kullanılır; ödeme alınamazsa 3 gün ek süre; yıllıkta yenilemeden 7 gün önce e-posta.
- Kampanya: Aralık son haftası herkese 0 TL erişim, KENDİLİĞİNDEN SONA ERER (otomatik ücretli geçiş yok; önerinizle uyumlu). Bitince ilk ay
  %50 indirim, ayrı satın alma kararıyla. Kurucu Üye rozeti ayrıcalık değil, yalnızca rozet.
- Satış şirket kurulduktan sonra (Ocak ortası-sonu); fatura e-arşiv ile (mali müşavir).
- Influcash puan sistemi kapalı, açılmayacak. Kullanıcılar arası ödeme / emanet yok.

İLETİ VE ÇEREZ GERÇEKLERİ
- Bugün pazarlama iletisi yok. İşlem bildirimleri: yeni teklif, teklif yanıtı, başvuru sonucu, destek yanıtı, iş birliği olayları, ödeme
  hatırlatması; mesaj özeti en fazla saatte bir. Kullanıcı türlerine göre kapatılabilir. İleride haftalık özet (yeni ilanlar / öneriler) ve
  kampanya duyurusu düşünülüyor.
- Çerezler: oturum (sb-*), tercih (im_cookie_consent, 12 ay), şifre sıfırlama (1 saat / 15 dk). İsteğe bağlı tek ölçüm: Vercel Speed Insights
  (çerez bırakmaz, "Tümünü kabul et" sonrası; tercih geri alınınca durur). Google Analytics ve reklam pikseli yok. Bant: "Yalnızca zorunlu" /
  "Tümünü kabul et" eşit düğmeler.

MAĞAZA GERÇEKLERİ
- Mobil uygulama Expo ile, paket adı net.influmatch.app; önce bireysel geliştirici hesabıyla yayın planlanıyor. Uygulamanın ilettiği veriler:
  Mesaj 1'deki envanter + push anahtarı + çökme kaydı [VAR/YOK — sahip doldursun]. Uygulama içinde hesap silme + influmatch.net/hesap-silme var.

TESLİM LİSTESİ (öncelik sırasıyla)

M1 — ÖN BİLGİLENDİRME FORMU + MESAFELİ HİZMET SÖZLEŞMESİ (tüketici için, şablon alanlarıyla) ve İŞLETMELER İÇİN ABONELİK KOŞULLARI
  (ayrı metin). Cayma hakkı: aboneliğin hemen başlaması hâlinde uygulanabilir istisna ve gereken açık onay metni; kullanılmamış süre iadesi.
M2 — ÖDEME EKRANI: sıralı kutu ve bilgilendirme listesi (metinleriyle): tüketici/işletme seçimi, ilk ve sonraki tahsilat cümlesi, otomatik
  yenileme, iptal yolu, cayma onayı, sözleşmeler. Mobil (Apple/Google) satın almada bize düşen bilgilendirme nedir.
M3 — ABONELİK İPTAL / YENİLEME / İADE POLİTİKASI (sitede yayımlanacak kısa metin) + yenileme hatırlatma e-postası şablonu.
M4 — 0 TL KAMPANYA VE %50 İNDİRİM KATILIM KOŞULLARI (kısa metin) + "Kurucu Üye" ifadesi için çekince cümlesi.
M5 — İYS VE TİCARİ İLETİ: hangi e-postalarımız ticari ileti (liste: EVET/HAYIR), haftalık özet hangi koşulla bildirim sayılır, İYS'ye ne zaman
  kayıt, onay metinleri (e-posta/SMS/arama ayrı), ret bağlantısı metni, eski izinlerin şirkete taşınmaması için yapılacaklar.
M6 — ÇEREZ POLİTİKASI (tam metin) + çerez bandı metni + tercih paneli açıklamaları.
M7 — MAĞAZA BEYANLARI: Google Play "Veri güvenliği" formu için veri türü başına (toplanıyor / paylaşılıyor / amaç / isteğe bağlı mı) cevap
  tablosu ve App Store gizlilik etiketi karşılığı; hesap silme beyanı.
M8 — ŞİRKETE GEÇİŞ KONTROL LİSTESİ (tarih sıralı): sağlayıcı sözleşmelerinin devri, yeni standart sözleşme + bildirim, üyelere bildirim
  e-postası metni, yeni aydınlatma, gerekiyorsa sözleşme kabulü ekranı metni, ETBİS/VERBİS/İYS güncellemeleri, mağaza geliştirici hesabı.
M9 — "ATLADIĞIMIZ NE VAR": üç mesajdaki bilgilere bakarak bize sorun çıkarabilecek, sormadığımız konuların listesi (en fazla 15 madde;
  her biri: risk, ciddiyet YÜKSEK/ORTA/DÜŞÜK, tek satır çözüm). Örnek alanlar: vergi (platformun kendisi, influencer gelirleri), tüketici
  şikâyet yükümlülükleri, erişilebilirlik, kayıt tutma, sigorta, çalışan/stajyer verisi, kurucu ortaklık, yatırım öncesi hazırlık.
M10 — TAKVİM: yukarıdaki tüm işleri "bu hafta / şirket kuruluşundan önce / satıştan önce / mağaza yayınından önce" diye dört kovaya ayırın.
```
