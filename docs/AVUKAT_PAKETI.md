# Avukat paketi (2026-12-07)

> Hukuk danışmanına (insan avukat ya da hukuk yapay zekâsı) **4 mesajda** gönderilmek üzere hazırlandı. Mesajları sırayla, olduğu gibi
> yapıştır; her mesajın sonunda ondan ne istediğimiz yazıyor. Bilgiler kodun ve canlı veritabanının 2026-12-07 hâlinden çıkarıldı
> (`docs/KVKK.md`, `docs/SYSTEM_MAP.md` 14). Claude yasal metin yazmaz; gelen metinler `app/legal/page.tsx`'e yerleştirilir.
>
> İnsan avukata gidecekse: 4 mesajı tek belge olarak verebilirsin; "Bölüm A" teslim edilecek belgelerin listesidir.

---

## Bölüm A — Avukattan istenecek belgeler (kontrol listesi)

**Hemen (şirket kuruluşunu beklemeden):**
1. **KVKK Aydınlatma Metni** (Gizlilik sekmesinin yerine), Aydınlatma Tebliği'ne göre: veri sorumlusu (şirket kurulana kadar gerçek kişi),
   veri kategorileri, amaçlar, hukuki sebepler, toplama yöntemi, alıcı grupları, yurt dışı aktarım, md. 11 hakları, başvuru yolu.
2. **Alan bazlı kısa aydınlatma notları** (formların altına): telefon numarası, barter teslimat adresi, vergi levhası, doğum yılı / 18 yaş beyanı.
3. **Açık rıza metinleri** (gerekiyorsa, her biri ayrı ve isteğe bağlı): pazarlama SMS / arama, pazarlama e-postası; yurt dışı aktarım için gerekiyorsa.
4. **Kayıt formu kutularının yeni metni**: sözleşme kabulü ile "aydınlatmayı okudum" ayrımı (bugün tek kutu).
5. **Yurt dışı aktarım dayanağı**: her sağlayıcı için standart sözleşme mi, başka yol mu; standart sözleşme metni ve Kurul'a bildirim adımları.
6. **Saklama ve imha politikası** (tablo: veri, süre, süre bitince ne olur).
7. **KVKK başvuru usulü** (kanal, kimlik doğrulama, 30 gün).
8. **Çerez politikası** + çerez bandı metni.

**Kullanıcı sözleşmesi ve iş birliği:**
9. **Kullanıcı Sözleşmesi** yeniden yazımı (platformun rolü, sorumluluk sınırları, hesap kapatma, 18 yaş).
10. **İş birliği / takas (barter) koşulları**: adresin yalnızca gönderim için kullanılması, gönderim masrafı, teslim edilememe / iade, içerik teslimi,
    revize, reklam açıklaması (#reklam), içeriğin kullanım hakkı (nerede, ne kadar süre, ücretli reklamda kullanım).
11. **Marka taahhüt metni** onayı (bugünkü geçici metin aşağıda).

**Satıştan ve mağaza yayınından önce:**
12. **Mesafeli Satış Sözleşmesi, Ön Bilgilendirme Formu, Abonelik ve İptal Koşulları** (işletmeye satış / tüketiciye satış ayrımıyla).
13. **6563 / ETBİS ve 5651** değerlendirmesi (yazılı görüş).
14. **İYS** kaydı ve ticari ileti onay metinleri.
15. **App Store gizlilik etiketi / Google Play "Veri güvenliği" beyanlarının** kontrolü.
16. **Şirkete geçiş planı**: kayıtların devri, sağlayıcı hesaplarının ve sözleşme tarafının değişmesi, kullanıcılara yeni aydınlatma.

---

## Mesaj 1 — Sistem, veriler ve aktarımlar (gerçek durum)

```
Önceki değerlendirmeniz için teşekkürler. Önerilerinizi uyguladık; şimdi sizden metinleri ve görüşleri alacağız. Toplam 4 mesaj göndereceğim,
bu birincisi. Önceki brifingdeki bazı bilgiler eskiydi; aşağıdakiler 7 Aralık 2026 itibarıyla kod ve veritabanından doğrulanmış gerçek durumdur.

GENEL
- Influmatch: influencer / UGC içerik üreticisi ile markaları eşleştiren platform (web + test aşamasında mobil uygulama, mağazada değil).
  362 kullanıcı (77 marka). Şirket henüz kurulmadı (1 Ocak 2027'de kurulacak); bugün platformu bir gerçek kişi işletiyor.
- Platform işbirliklerinden komisyon almaz; marka-influencer ödemesi platformdan geçmez, platform para tutmaz.
  Ücretli paket (Spotlight aboneliği, iyzico) kodu hazır ama satış kapalı; Ocak ortası-sonu açılacak.
- Gerçek yapay zekâ kullanılmıyor. Vergi levhası hiçbir dış servise / yapay zekâya gönderilmez, kendi sunucumuzda okunur.

TOPLANAN VERİLER (yalnızca bunlar)
1. Hesap: e-posta, şifre (özet/hash), ad veya marka adı, kullanıcı adı, rol, kayıt anında onaylanan metin sürümü.
2. Profil (giriş yapmış tüm kullanıcılara görünür; giriş yapmayanlara ve arama motorlarına kapalı): fotoğraf, biyografi, şehir,
   kategori, sosyal medya hesapları ve herkese açık istatistikleri (takipçi, etkileşim), rozetler, müsaitlik, tamamlanan iş sayısı.
3. Telefon numarası: influencer, UGC ve markadan ZORUNLU. Amaç: acil durumda platformun kullanıcıya ulaşması (ör. iş birliğinde yazışmayla
   ulaşılamadığında). Formda bu amaç ve "yalnızca Influmatch ekibi görür" yazıyor. Hiçbir kullanıcıya (markaya da) gösterilmez, hiçbir dış servise
   gitmez. Yalnızca yönetici "Telefonu göster" ile görür; her görüntüleme kayda geçer. Bugün tek yönetici hesabı var. SMS doğrulaması henüz yok,
   ileride gelecek. Pazarlama SMS/arama izni ayrı, isteğe bağlı, varsayılan kapalı; şu an hiç pazarlama iletisi gönderilmiyor.
4. Barter (takas) teslimat adresi: YALNIZCA barter iş birliğinde, o iş birliğinin sayfasında istenir (kayıtta / profilde adres yok).
   Alıcı adı, telefon, açık adres, ilçe, il, posta kodu, not. Ev adresi olmak zorunda değil (formda yazıyor). Adres girilmeden önce şu not
   gösterilir: hangi markanın, hangi iş birliği için göreceği; ne zaman açılıp kapanacağı.
   Markaya açılma kuralı (sunucuda uygulanır): iki taraf anlaşma özetini onaylamışsa + iş birliği sürüyorsa + marka "Ürünü gönderdim"
   demediyse. Gönderildi işaretlenince, iş birliği tamamlanınca veya iptal edilince adres markaya artık hiç gönderilmez. Yeniden gönderim
   gerekirse influencer adresi yeniden paylaşır. Adres e-posta ve bildirim metinlerine girmez. Influencer'ın adresi sonraki barter iş
   birliklerinde ona hazır gelir (yeniden yazmasın diye); markaya ancak influencer o iş birliği için "Bu adresi paylaş" deyince açılır.
   Influencer kayıtlı adreslerini Ayarlar'dan silebilir (gönderimi süren iş birliğinin adresi ürün gönderilene kadar kalır).
5. Vergi levhası (yalnızca markalar): dosya + ondan okunan vergi no (şahıs şirketinde TCKN olabilir), unvan, vergi dairesi. Sahibin kararı:
   belge SÜRESİZ saklanır (hesap silinene kadar); yalnızca yükleyen marka hesabı ve platform yöneticisi görür, başka hiçbir kullanıcı göremez.
   Her açılış kayda geçer.
6. 18 yaş: influencer, UGC ve marka panele girmeden önce bir kez doğum yılı seçer + "18 yaşından büyük olduğumu beyan ederim" kutusunu
   işaretler. 18'den küçük yıl seçilirse devam edemez. Doğum yılı SAKLANMAZ; yalnızca onay, sürüm ve zaman kaydedilir. Kimlik istenmez.
7. Teklif, ilan, başvuru, iş birliği, anlaşma özeti, teslimatlar, ödeme teyidi (tarafların "ödedim / aldım" beyanı), kampanyalar, gönderi ölçümleri.
8. Mesajlar ve sohbet görselleri: yalnızca iki taraf görür. Yönetici sohbetleri OKUYAMAZ; yalnızca (a) şikâyet edilen mesajın kopyasını,
   (b) ödeme / teslim anlaşmazlığında iş birliği kaydını (anlaşma, teslimat, odadaki mesajlar) görür; her açılış kayda geçer.
   Önceki brifingdeki message_logs tablosu (sohbetin ikinci kopyası) 9 Ekim 2026'da silindi.
9. Destek talepleri, geri bildirim, şikâyet, engelleme, bildirimler, görev kanıtları, davet kodları.
10. Davranış: son görülme (yalnızca yöneticide), profil görüntüleme (görüntüleyenin kimliği gösterilmez; Spotlight sahibine yalnızca sayı),
    okundu bilgisi (sohbette karşı tarafa görünür).
11. Rıza kayıtları (kayıt onayı, çerez tercihi, pazarlama e-posta / SMS izni, 18 yaş beyanı) ve hassas erişim günlüğü (yönetici telefon / vergi
    levhası / ek görüntüleme, veri indirme).
12. Uygulama IP saklamaz; Supabase Auth ve Vercel'in kendi kayıtlarında IP var.
ALINMAYANLAR: doğum tarihi (yalnızca yıl, saklanmadan), T.C. kimlik no formu, IBAN / banka, kimlik kopyası, kart bilgisi (iyzico satış açılınca kart
yalnızca iyzico'nun formunda girilir).

OTOMATİK DEĞERLENDİRMELER: güven skoru, mavi tik kuralı, keşif sıralaması, keşif çarkı (satış açılınca), gönderisi olmayan sosyal hesabın
doğrulanmaması, eksik profili 14 gün içinde tamamlamayan bekleyen hesabın reddi (neden yazılır, itiraz hakkı var), vergi levhası ön kontrolü
(otomatik onay kapalı, son kararı yönetici verir). Yönetici retlerinde gerekçe zorunlu, karar başına bir itiraz hakkı var.

KULLANICI HAKLARI (teknik): "Verilerimi indir" (JSON), profil düzeltme, kayıtlı adresleri silme, hesabı silme (web + mobil; şifre tekrar sorulur;
tüm veriler ve dosyalar silinir). KVKK başvurusu için ayrı kanal yok; destek@influmatch.net ve destek formu var.

VERİ İŞLEYENLER / YURT DIŞI
- Supabase (veritabanı, giriş, dosya, gerçek zamanlı): TÜM veriler (telefon, adres, vergi levhası dahil) ve yedekleri. Sunucu Singapur
  (ap-southeast-1). Frankfurt'a taşıma planlı, henüz yapılmadı. Sözleşme tarafı Supabase Inc. (ABD).
- Vercel (barındırma, sunucu fonksiyonları, zamanlanmış görevler): her istek (IP, adres, çerez) ve sunucu kayıtları; fonksiyonlar Singapur'da,
  şirket ABD. Telefon / adres istekte geçer, uygulama kayıtlarına yazılmaz.
- Cloudflare R2: sohbet görselleri ve teslimat dosyaları (gizli, kısa ömürlü bağlantıyla).
- Resend (e-posta, ABD): alıcı e-postası, bildirim metni, doğrulama kodu. Telefon / adres / mesaj içeriği gitmez.
- Expo → Apple APNs / Google FCM (push, ABD): cihaz anahtarı, bildirim başlığı ve kısa metni. Mobil henüz mağazada değil.
- Apify (sosyal medya ölçümü): kullanıcının bağladığı Instagram / TikTok kullanıcı adı ve gönderi bağlantısı; dönüşte herkese açık istatistik.
- Vercel Speed Insights: yalnızca çerez bandında "Tümünü kabul et" sonrası, çerez bırakmaz.
- iyzico (Türkiye) ve App Store / Google Play: satış açılınca.
- Google Analytics, reklam pikseli, Stripe: YOK.
Hiçbiri için standart sözleşme imzalanmadı ve Kurul'a bildirim yapılmadı. Sağlayıcıların kendi DPA'ları var (imzalanıp indirilecek).

BU MESAJDAN İSTEDİĞİMİZ
1. Yurt dışı aktarım: her sağlayıcı için hangi yol (yeterlilik kararı yok varsayımıyla standart sözleşme mi), sözleşmenin tarafları
   (şirket kurulmadan gerçek kişi olarak imzalanabilir mi), Kurul'a bildirimin adım adım nasıl yapılacağı, Singapur→Frankfurt taşımasının
   bunu değiştirip değiştirmediği. Standart sözleşme imzalanana kadar ne yapmalıyız (akışları durdurmak mümkün değil; tüm hizmet bu altyapıda).
2. Şirket kurulana kadar veri sorumlusu nasıl yazılmalı (ad soyad, adres, iletişim) ve şirkete geçişte hangi adımlar gerekir.
3. VERBİS kaydı gerekiyor mu (bugün ve şirket kurulunca).
4. Yukarıdaki saklama kararları (telefon hesap silinene kadar; vergi levhası süresiz, hesap silinene kadar; adres kullanıcı silene ya da hesap
   silinene kadar; mesajlar hesap silinene kadar) KVKK m. 4 ve 7 ile uyumlu mu; değilse önerdiğiniz süreler.
Cevabınızı madde numaralarıyla verin. Sonraki mesajda ekranları ve metin ihtiyacımızı göndereceğim.
```

---

## Mesaj 2 — Ekranlar ve aydınlatma / rıza metinleri

```
İkinci mesaj. Ekran görüntüsü yerine ekranlardaki metinleri ve akışı aynen yazıyorum (kişisel veri yok).

1. KAYIT FORMU: Hesap türü (Marka / Influencer / UGC), ad, e-posta, şifre, isteğe bağlı davet kodu. Tek zorunlu kutu:
   "Kullanım Koşulları ve Gizlilik Politikası'nı okudum ve kabul ediyorum." (iki bağlantı). Kutu işaretlenmeden kayıt olunmaz.
   Onaylanan metin sürümü ve zamanı kaydedilir. Google ile kayıtta aynı onay profil tamamlama adımında alınır.
2. TELEFON (profil tamamlamada; eski hesaplara panele girerken bir kez): "Telefon numarası" alanı, altında:
   "Acil durumda (ör. iş birliğinde yazarak ulaşılamadığında) sana ulaşabilmemiz için. Numaranı yalnızca Influmatch ekibi görür; diğer
   kullanıcılar göremez." Ayrı, işaretsiz kutu: "Kampanya ve duyurular için SMS / arama ile ulaşılmasına izin veriyorum (isteğe bağlı)."
3. YAŞ (panele girmeden bir kez): "Doğum yılı" seçimi, altında "Influmatch 18 yaşından büyükler içindir. Doğum yılın yalnızca bu kontrol için
   sorulur, saklanmaz." Zorunlu kutu: "18 yaşından büyük olduğumu beyan ederim." 18'den küçükse: "Influmatch 18 yaşından küçüklere açık
   değil. Hesabını silmek istersen destek@influmatch.net adresine yazabilirsin."
4. TEKLİF KABULÜ: Marka influencer'a teklif gönderir (başlık, açıklama, bütçe veya barter). Influencer "Kabul et" / "Reddet" / "Markayla görüş"
   düğmelerini görür; teklif 7 gün yanıtlanmazsa düşer. "Kabul et" tek tıklamadır; sonuçları: iki taraf arasında sohbet açılır, bir iş birliği
   kaydı "Anlaşıldı" aşamasıyla başlar, markaya bildirim gider, taraflar birbirinin hesap e-postasını görebilir ("Markanın iletişim bilgileri
   teklifi kabul ettiğinde açılır"). Kabul ekranında bunun bağlayıcı bir sözleşme olduğuna dair bir ifade YOK.
   İlan başvurusunda marka "Başvuru kabul edilsin mi? Sohbet açılır, iş İşler sayfasında 'Anlaşıldı' aşamasıyla başlar ve influencer'a
   bildirim gider." onayını görür.
5. ANLAŞMA ÖZETİ (kabulden sonra, iş birliği sayfasında): bir taraf yazar, diğeri onaylar; değişiklik onayları sıfırlar. Alanlar: teslimatlar
   (tür, adet, teslim tarihi), ücret veya barter, ödeme vadesi, kullanım hakkı (serbest kısa metin), revize sayısı (en fazla 2), not. Hukuki
   metin yok. Marka ilk ilan / teklifinden önce bir kez şu taahhüdü işaretler (geçici metin, onayınızı bekliyor): "Bu iş birliğinin tüm yazışma,
   onay ve teslim kayıtları saklanır. Ödeme yapılmazsa influencer bu kayıtları yasal süreçte kullanabilir; ödeme yapmayan markaların hesabı
   askıya alınır." Kutu: "Okudum, kabul ediyorum." Ödeme taraflar arasında yapılır; taraflar "Ödeme yapıldı / Ödeme alındı" der. Ödeme
   gelmezse influencer anlaşmazlık açar, iki taraf kanıt yükler, karar yöneticinindir, gerekirse markanın hesabı askıya alınır.
6. BARTER ADRES KARTI (influencer): "Bu adresi yalnızca "[Marka]" markası, "[İş birliği]" iş birliği için görür: anlaşma özeti iki tarafça
   onaylandıktan sonra açılır; marka ürünü gönderildi olarak işaretleyince ya da iş birliği tamamlanınca / iptal edilince kapanır. Diğer kullanıcılar
   göremez; adres e-posta ve bildirimlerde yer almaz." + "Ev adresin olmak zorunda değil: iş yeri ya da ürünü teslim alabileceğin başka bir adres de
   girebilirsin." Marka tarafında: onaydan önce "Teslimat adresi, anlaşma özeti iki tarafça onaylandıktan sonra görünür.", açıkken adres +
   "Ürünü gönderdim" düğmesi, sonra "Teslimat adresi artık görünmüyor...".
7. VERGİ LEVHASI (marka): "Belgeniz sadece Influmatch sunucularında kontrol edilir; yapay zeka servislerine veya üçüncü taraflara gönderilmez.
   İnceleme için güvenli bir alanda saklanır." + "Yüklediğim belgeyi görüntüle" düğmesi: "Belgenizi yalnızca siz ve Influmatch ekibi görebilir;
   diğer kullanıcılar göremez."
8. ÇEREZ BANDI (geçici metin): "Yalnızca zorunlu" ve "Tümünü kabul et" eşit düğmeler; isteğe bağlı tek araç Vercel Speed Insights. Kullanılan
   çerezler: oturum çerezleri (sb-*), tercih çerezi im_cookie_consent (12 ay), şifre sıfırlama çerezleri (1 saat / 15 dk).
9. AYARLAR > VERİLERİN: Verilerimi indir, Kayıtlı teslimat adreslerim (sil), Çerez tercihleri, Hesabı sil.

BU MESAJDAN İSTEDİĞİMİZ (lütfen doğrudan kullanılabilir Türkçe metin olarak)
1. KVKK Aydınlatma Metni'nin tamamı (1. mesajdaki veri envanteri ve sağlayıcılarla; veri sorumlusu şirket kurulana kadar gerçek kişi:
   [AD SOYAD], [ADRES], [E-POSTA] yer tutucularıyla).
2. Yukarıdaki 2, 3, 6 ve 7 numaralı ekranlar için alan altı kısa aydınlatma notları (mevcut metinleri düzeltin ya da onaylayın).
3. Kayıt formu kutuları: kaç kutu, her birinin metni (sözleşme kabulü / aydınlatmayı okudum ayrımı); pazarlama SMS ve e-posta açık rıza metni.
4. Marka taahhüt metninin (5) son hali.
5. Teklif kabulü ekranına (4) eklenmesi gereken bir bilgilendirme var mı; kabulü bağlayıcı sözleşme olarak mı, görüşme başlangıcı olarak mı
   kurgulamamız 6563 bakımından daha uygun?
6. Çerez politikası ve bant metni.
7. Saklama ve imha politikası tablosu ve KVKK başvuru usulü metni.
```

---

## Mesaj 3 — Mevcut yasal metinler ve sözleşme

```
Üçüncü mesaj. Sitedeki mevcut yasal metinler aşağıda (1 Ocak 2026 tarihli, gerçeğe uymayan kısımlar var: ödeme / fatura / IBAN / doğum
tarihi / Google Analytics gibi). Bunları ilk iki mesajdaki gerçek duruma göre yeniden yazmanızı istiyoruz.

--- KULLANICI SÖZLEŞMESİ (mevcut) ---
Kullanıcı Sözleşmesi
Yürürlük Tarihi: 1 Ocak 2026
İşbu Kullanıcı Sözleşmesi ("Sözleşme"), Influmatch ("Platform") ile Platform'a üye olan gerçek veya tüzel kişi ("Kullanıcı") arasında akdedilmiştir.
Platform'a kayıt olarak, bu sözleşmenin tüm hükümlerini okuduğunuzu, anladığınızı ve kabul ettiğinizi beyan edersiniz.
1. Tanımlar
Platform: Influmatch mobil uygulaması ve web sitesi.
Marka: Ürün veya hizmetlerini tanıtmak amacıyla Influencer arayan kullanıcı.
Influencer: Sosyal medya hesapları üzerinden içerik üreterek tanıtım hizmeti sunan kullanıcı.
İşbirliği: Marka ve Influencer arasında Platform üzerinden kurulan hizmet ilişkisi.
2. Üyelik Şartları
Üyelik, Platform üzerindeki kayıt formunun doldurulması ve e-posta doğrulamasının yapılmasıyla başlar.
Kullanıcı, 18 yaşından büyük olduğunu ve yasal ehliyete sahip olduğunu beyan eder.
Kullanıcı, profilinde beyan ettiği tüm bilgilerin (takipçi sayısı, etkileşim oranı vb.) doğruluğundan sorumludur. Yanıltıcı beyanlar üyeliğin iptaline sebep olur.
3. Tarafların Hak ve Yükümlülükleri
3.1. Influencer'ın Yükümlülükleri:
Anlaşılan İşbirliği şartlarına (zamanlama, içerik formatı) tam olarak uymak.
İçeriklerde ilgili yasal düzenlemelere (Reklam Kurulu kararları, #reklam etiketi kullanımı vb.) riayet etmek.
İçeriği anlaşılan süre boyunca sosyal medya hesabında yayında tutmak.
3.2. Marka'nın Yükümlülükleri:
İşbirliği bedelini zamanında ve eksiksiz ödemek.
Influencer'a gerekli materyalleri (brief, görsel vb.) zamanında sağlamak.
Genel ahlaka ve yasalara aykırı tanıtım taleplerinde bulunmamak.
4. Platformun Rolü ve Sorumluluk Reddi
Influmatch, Marka ve Influencer'ı bir araya getiren bir yer sağlayıcıdır.
İşbirliklerinin içeriğinden, ürünlerin kalitesinden veya Influencer'ın performansından Platform sorumlu tutulamaz.
Taraflar arasındaki ticari ve hukuki ilişki, tarafların kendi sorumluluğundadır.
Platform yalnızca tarafları bir araya getirir; işbirliği süreçlerinin yürütülmesinden ve güvenliğinden, taraflarca
paylaşılan içeriklerden ve bunlardan doğabilecek hukuki uyuşmazlıklardan sorumlu tutulamaz. Marka ve Influencer kendi
haklarını korumakla yükümlüdür.
5. Ödeme ve Komisyon
Platform, Marka ile Influencer arasındaki işbirliklerinden komisyon veya hizmet bedeli almaz.
İşbirliği bedeli, ödeme yöntemi ve zamanlaması taraflar arasında belirlenir; ödemeler Platform üzerinden yapılmaz. Platform'daki ödeme teyidi yalnızca tarafların kendi beyanlarının kaydıdır.
6. Fesih
Kullanıcı, dilediği zaman hesabını kapatabilir. Ancak, devam eden bir İşbirliği varsa, bu yükümlülük tamamlanmadan hesap kapatılamaz.
Influmatch, kuralları ihlal eden kullanıcıların hesaplarını tazminatsız olarak kapatma hakkını saklı tutar.
7. Yetkili Mahkeme
İşbu Sözleşme Türkiye Cumhuriyeti kanunlarına tabidir. İhtilaf halinde İstanbul (Çağlayan) Mahkemeleri yetkilidir.

--- GİZLİLİK VE KVKK (mevcut) ---
Gizlilik Politikası ve KVKK Aydınlatma Metni
Son Güncelleme: 1 Ocak 2026
Veri Sorumlusu: Influmatch Teknoloji ve Medya Hizmetleri
İşbu Aydınlatma Metni, 6698 sayılı Kişisel Verilerin Korunması Kanunu ("KVKK") uyarınca,
Influmatch platformunun kullanıcılarına ait kişisel verilerin toplanması, işlenmesi, aktarılması ve korunması süreçlerini şeffaflıkla açıklamak üzere hazırlanmıştır.
1. İşlenen Kişisel Veriler
Platform üzerinden sunduğumuz hizmetlerin doğası gereği, aşağıdaki veri kategorileri işlenmektedir:
Kimlik Verileri: Ad, soyad, doğum tarihi, T.C. kimlik numarası (fatura/ödeme işlemleri için).
İletişim Verileri: E-posta adresi, telefon numarası, ikamet adresi.
Mesleki Veriler: Sosyal medya hesapları, takipçi istatistikleri, içerik kategorileri, marka işbirlikleri geçmişi.
Finansal Veriler: IBAN, banka hesap bilgileri, vergi numarası.
İşletme Doğrulama Verileri: Markaların yüklediği vergi levhası belgesi ve bu belgeden okunan bilgiler (vergi numarası, unvan, vergi dairesi).
İşlem Güvenliği: IP adresleri, giriş-çıkış logları, cihaz bilgileri.
2. Veri İşleme Amaçları
Kişisel verileriniz aşağıdaki amaçlarla işlenmektedir:
Üyelik işlemlerinin gerçekleştirilmesi ve hesap güvenliğinin sağlanması.
Marka ve Influencer arasındaki eşleşme algoritmasının çalıştırılması (Spotlight vb.).
İşbirliği süreçlerinin yönetimi, tekliflerin iletilmesi.
Ödeme hizmetlerinin sağlanması ve finansal mutabakatların yapılması.
Yasal mevzuattan kaynaklanan yükümlülüklerin yerine getirilmesi (Fatura kesimi, vergi bildirimi vb.).
3. Veri Aktarımı
Kişisel verileriniz, açık rızanız olmaksızın üçüncü kişilerle paylaşılmaz. Ancak aşağıdaki durumlarda paylaşım yapılabilir:
Markalar/Influencerlar ile: Bir işbirliği teklifi kabul edildiğinde, ilgili tarafın iletişim bilgileri karşı tarafla paylaşılabilir.
Hizmet Sağlayıcılar: Ödeme altyapısı (örn. Iyzico, Stripe), bulut sunucu hizmetleri.
Yasal Kurumlar: Mahkemeler, icra daireleri ve yetkili kamu kurumlarının yasal talepleri doğrultusunda.
4. Haklarınız
KVKK Madde 11 uyarınca, destek@influmatch.net adresine başvurarak:
Verilerinizin işlenip işlenmediğini öğrenebilir,
İşlenen verilerinizin düzeltilmesini veya silinmesini talep edebilir,
Aleyhinize çıkan otomatik analiz sonuçlarına itiraz edebilirsiniz.

--- ÇEREZ POLİTİKASI (mevcut) ---
Çerez Politikası
Influmatch olarak, web sitemizdeki deneyiminizi kişiselleştirmek ve geliştirmek amacıyla çerezler (cookies) kullanmaktayız.
1. Çerez Nedir?
Tarayıcınız aracılığıyla cihazınıza kaydedilen ve siteyi tekrar ziyaret ettiğinizde sizi hatırlamamıza yarayan küçük veri dosyalarıdır.
2. Hangi Çerezleri Kullanıyoruz?
Zorunlu Çerezler: Oturum açma, güvenli form gönderme gibi temel işlevler için gereklidir. Kapatılamaz.
Analitik Çerezler: Ziyaretçi sayıları, en çok gezilen sayfalar gibi istatistikleri tutar (Google Analytics vb.).
Pazarlama Çerezleri: İlgi alanlarınıza uygun reklamlar göstermek için kullanılır.
3. Çerez Yönetimi
Tarayıcınızın ayarlarından çerezleri dilediğiniz zaman silebilir veya engelleyebilirsiniz. Ancak, zorunlu çerezlerin engellenmesi sitenin çalışmasını bozabilir.

SAHİBİN KARARLARI (metinler bunlara uymalı)
- Platform işbirliklerinden komisyon almaz; ödemeler taraflar arasında, platform üzerinden yapılmaz, platform para tutmaz.
- Platform tarafları bir araya getirir; işbirliğinin yürütülmesinden, ürünün gönderimi / teslimatından, tarafların edimlerinden ve
  paylaşılan içerikten doğan uyuşmazlıklardan sorumlu değildir. (Önceki görüşünüze göre kendi platform ve veri güvenliği yükümlülüklerimizi
  dışlamadan yazılmalı.)
- Güven: kayıtlar saklanır, hatırlatmalar gider, ödeme yapmayan markanın hesabı yönetici kararıyla askıya alınabilir (itiraz hakkı var).
- Hesap her zaman silinebilir (devam eden işbirliği engellemiyor). Silinince kullanıcının teklif, sohbet ve iş birliği kayıtları karşı taraf için
  de silinir. Mevcut sözleşmedeki "devam eden işbirliği varken hesap kapatılamaz" maddesi bu yüzden gerçeğe uymuyor.
- 18 yaş altı kabul edilmez (2. mesajdaki kontrol).
- Barter adresi yalnızca gönderim için; markanın pazarlamada kullanmasını ve taşıyıcı dışında paylaşmasını yasaklamak istiyoruz.
- Kullanıcı içerikleri (profil, ilan, mesaj) platformda barındırılıyor; şikâyet ve kaldırma mekanizması var.

BU MESAJDAN İSTEDİĞİMİZ
1. Kullanıcı Sözleşmesi'nin tamamı (tanımlar, üyelik ve 18 yaş, platformun rolü ve sınırlı sorumluluk, kullanıcı yükümlülükleri, içerik ve
   şikâyet / kaldırma (5651), hesap askıya alma ve itiraz, hesap silme ve sonuçları, uyuşmazlık / yetki).
2. Ayrı "İş Birliği ve Takas (Barter) Koşulları": adresin kullanımı, gönderim masrafı, teslim edilememe / iade, içerik teslimi ve revize, reklam
   açıklaması, içeriğin kullanım hakkı (nerede, ne kadar süre, ücretli reklamda kullanım), ödeme taraflar arasında. Anlaşma özeti formuna
   eklememiz gereken alanları da listeleyin.
3. Platformun 5651 kapsamındaki rolü (yer sağlayıcı?) ve bizden beklenen yükümlülükler (trafik kaydı, kaldırma süreci).
```

Mevcut metinler `app/legal/page.tsx`'ten (2026-12-07 hâli) aynen alındı.

---

## Mesaj 4 — Ücretli paket satışı, mağaza, İYS, şirket

```
Son mesaj. Ocak ortası-sonunda ücretli paketler satılacak ve mobil uygulama mağazaya çıkacak.

SATIŞ
- Ürün: Spotlight aboneliği (aylık / yıllık, otomatik yenilenir). Fiyatlar KDV HARİÇ (sahip kararı 2026-12-07; KDV ödeme sırasında eklenir): Influencer Basic 149 / 1.490 TL,
  Pro 299 / 2.990 TL; Marka Basic 990 / 9.900 TL, Pro 2.490 / 24.900 TL.
- Ödeme: web'de iyzico (kart yalnızca iyzico'nun formunda), mobilde App Store / Google Play uygulama içi satın alma.
- İptal: dönem sonunda biter, kalan süre kullanılır. Ödeme alınamazsa 3 gün ek süre. Yıllıkta yenilemeden 7 gün önce hatırlatma.
- Alıcılar: markalar çoğunlukla işletme (vergi levhalı); influencer'lar çoğunlukla bireysel (tüketici olabilir).
- Satıştan önce herkese 0 TL kampanya (Aralık son haftası); bitince ilk ay %50 indirim.
- Influcash adlı puan sistemi kodda var ama kapalı ve ilk etapta açılmayacak (puan paraya çevrilemez, devredilemez).
- Kullanıcılar arası ödemeyi platform üzerinden alma / emanet tutma YOK; ileride lisanslı kuruluş üzerinden isteğe bağlı "güvenli ödeme"
  düşünülüyor, sizin ve mali müşavirin görüşünden sonra.

PAZARLAMA İLETİSİ
- Bugün hiç pazarlama e-postası / SMS gönderilmiyor. Bildirim e-postaları (yeni teklif, teklif yanıtı, başvuru sonucu, destek yanıtı,
  saatlik mesaj özeti) kullanıcının tercihleriyle gidiyor. İleride haftalık özet e-postası ve kampanya duyurusu düşünülüyor.

MAĞAZA
- App Store gizlilik etiketi ve Google Play "Veri güvenliği" formu 1. mesajdaki envanterle doldurulacak. Uygulama içinde hesap silme var;
  Google Play girişsiz hesap silme bağlantısı da istiyor.

ŞİRKET
- 1 Ocak 2027'de şirket kurulacak; satış şirket üzerinden yapılacak.

BU MESAJDAN İSTEDİĞİMİZ
1. Mesafeli Satış Sözleşmesi, Ön Bilgilendirme Formu, Abonelik ve İptal Koşulları metinleri (işletme / tüketici ayrımı; dijital hizmette cayma
   hakkı ve istisnası; yenileme, iptal, iade; 0 TL kampanya ve indirim koşulları). Ödeme sayfasında hangi onay kutuları, hangi sırayla?
2. 6563 kapsamında "elektronik ticaret aracı hizmet sağlayıcı" sayılıyor muyuz (2. mesajdaki teklif kabulü akışıyla); ETBİS kaydı gerekli mi,
   ne zaman?
3. Haftalık özet / kampanya duyurusu için İYS kaydı ve onay metni; bildirim e-postalarının hangileri ticari ileti sayılır?
4. Şirkete geçiş kontrol listesi: veri sorumlusu değişikliği, kayıtların devri, sağlayıcı sözleşmelerinin devri, kullanıcılara yeni aydınlatma
   ve sözleşme tarafı değişikliğinin bildirimi (yeniden açık rıza kutusu olmadan).
5. Mağaza beyanlarında dikkat etmemiz gerekenler.
Bu son mesaj; eksik bilgi varsa varsayımınızı yazıp metni yine tamamlayın.
```
