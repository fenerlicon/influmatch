# Influmatch yol haritası (2026-10-10, kullanıcıyla belirlendi)

> Kararlar kullanıcıya ait; tarih/fiyat/kampanya metinleri kullanıcı onayı olmadan arayüze yazılmaz (CLAUDE.md kural 7).
> Bu belge strateji ve takvimin tek kaynağıdır; değişiklik olursa burayı güncelle.

## Hedef

- **Aralık son haftasına kadar** web ve mobil tam hazır; bu sürede kitle yavaş yavaş toplanır. **Akademi POS sonrasına ertelendi** (2026-10-16 kararı; Ocak ötesi).
- **Aralık son hafta:** "Her şey 0₺" yılbaşı kampanyası (Akademi hariç). Ayrıntılar aşağıda ("0₺ kampanyası", 2026-10-15 kararları).
- **Şirket 1 Ocak'ta açılır** (şahıs şirketi; vergi dönemi avantajı için daha önce açılmayacak — kesin karar).
  POS başvurusu şirketle birlikte → **satış Ocak ortası–sonu**. Öneri: 0₺ kampanyası POS açılana kadar uzatılır, ücretsiz
  dönem bitişi = satış başlangıcı (bitişten önce "üyeliğin bitiyor" bildirimi + e-postası kurulmalı).
- Sonra gelir ve büyüme. Üst katman: **Influmatch Sponsorluk** (2026-12-14, yönetilen kampanya + büyük sponsorluk, Ocak'ta elle başlar; aşağıda). Süreç ileride **InfluAct**'e varacak (acelesi yok).

## Takvim

| Dönem | Kod (Claude) | Kullanıcı |
|---|---|---|
| Ekim sonu | Açık liste biter; çok hesaplı toplu test | Çok hesaplı manuel toplu test (`docs/TOPLU_TEST.md`) |
| Kasım | **Supabase Frankfurt taşıması** (2026-10-26 kararı, plan `docs/REGION_MOVE.md`; ardından Vercel `fra1`), **R2 "Drive"** (görseller, UGC portföy videoları, teslim kilidi), toplu test düzeltmeleri, mağaza hazırlığı. Akademi POS sonrasına ertelendi | Video çekimi/kurgu; **5 Kasım:** Cloudflare hesabı, **bireysel** Apple/Google geliştirici hesapları, `eas init` + FCM; Frankfurt taşıması için yeni Supabase projesi + plan/maliyet kontrolü, bakım penceresi |
| Aralık 1–2. hafta | Mağazaya gönderim, kampanya altyapısı, üyelik bitiş hatırlatmaları | Kampanya ayrıntıları, POS sağlayıcı seçimi ve evrak hazırlığı, **5 Aralık: Resend ücretli plan** (ücretsiz plan günde 100 e-posta; kampanya bunu aşar) |
| Aralık son hafta | 0₺ kampanyası yayında | İlk program sponsorluğu (ajans vesilesiyle), deneyim olarak belgelenir |
| 1 Ocak | | Şirket kuruluşu, POS başvurusu, D-U-N-S başvurusu; muhasebeciye Influmatch Sponsorluk fatura akışı (alış + satış) |
| Ocak ortası–sonu | POS entegrasyonu canlı (test ortamında önceden hazırlanır), satış başlar. **2026-11-23: iyzico abonelik + mağaza içi satın alma kodu hazır (sandbox, bayrak kapalı), `docs/PAYMENTS.md`** | Avukattan yasal metinler (mesafeli satış, ön bilgilendirme, iptal/iade, KVKK) şirket bilgisiyle; iyzico üye işyeri başvurusu, canlı anahtarlar, e-Arşiv sağlayıcısı; **Influmatch Sponsorluk elle satışı başlar** |
| Şubat–Mart | Influmatch Sponsorluk talep formu + admin talep listesi (süreç netleşince) | Avukata yönetilen hizmet sözleşmesi |
| Şirket + D-U-N-S sonrası | Uygulamalar bireysel hesaptan şirket hesabına taşınır (Apple ve Google destekliyor, kullanıcı/yorum korunur) | Şirket geliştirici hesapları |

## 0₺ kampanyası (2026-10-15, kullanıcı kararı)

- **Kapsam:** **herkese Spotlight Pro** (marka ve influencer/UGC; Akademi hariç). Mevcut kullanıcılar ve kampanyada kayıt olanlar, **herkes**.
- **Bitiş:** **POS açılıp satış başladığı gün.** Bitişten **7 gün önce** "üyeliğin bitiyor" bildirimi + e-postası (Resend ücretli plan 5 Aralık'ta).
- **Geçiş avantajı:** 0₺ döneminde Pro kullananlara satış başlayınca **ilk ay %50 indirim** ("kurucu üye").
- Bayrak (`free_brand_limits_enabled`) satış günü açılır; kampanya süresince kapalı kalır.
- Kod işi (Aralık 1–2. hafta): toplu Pro verme ve süre sonu, bitiş hatırlatmaları, ilk ay indirimi (POS entegrasyonuyla).
  ✅ 2026-11-23 (`claude/payments`, SYSTEM_MAP 4.7): 0₺ anahtarı açık + `/admin/billing` "0₺ Spotlight bitişi" girilince doğrulanmış herkese bitişe kadar Pro
  (saatlik görev + "Şimdi dağıt"), 7 gün önce bildirim + e-posta, bitişte kapanır; ilk ay %50 (aylık plan, ilk ücretli abonelik) ve görev kodu (birleşmez, büyük olan).
- **Ödeme (2026-11-23 sahip kararı):** sağlayıcı **iyzico**, Spotlight planları aylık / yıllık otomatik yenilenen kartlı abonelik; mobilde App Store / Google Play
  aboneliği (ortak abonelik modeli, tek abonelik kuralı). Satış `payments_enabled` bayrağıyla açılır (yasal metinler + canlı anahtarlar sonrası). Ayrıntı `docs/PAYMENTS.md`.

## 0₺ döneminde Spotlight'ın değeri (2026-10-16, kullanıcı yönü; ayrıntı onay bekliyor)

- **Liyakatli listeleme:** ücretsiz Spotlight döneminde keşif sıralaması Spotlight'a göre değil, performans / güven / tamamlanan iş /
  profil doluluğuna göre yapılır. ✅ 2026-10-19 (SYSTEM_MAP 3.21-N1; 0₺ dönemi anahtarıyla).
- **Mavi tik:** Spotlight şartı kalır ama 0₺ döneminde verilen Spotlight tek başına yetmez; ek (zorlu) şartlar gerekir.
  Örneğin admin görevlerinden en az birini tamamlamak (aşağıda). Ücretli Spotlight'ta mevcut kural.
- **Kurucu Üye rozeti (✅ 2026-10-26 kararı ve kodu, SYSTEM_MAP 3.21-N3):** hesabı 0₺ kampanyası **başlamadan önce** doğrulanan her influencer, UGC ve marka
  hesabına kalıcı rozet (geri alınmaz). Son tarih admin `/admin/tasks`'tan kampanya başlangıcı olarak girilir; başlamadan hemen önce "Şimdi dağıt".
  0₺ döneminde gelenler bunu almaz (onlara satışta ilk ay %50).
- **Mavi tik (0₺ döneminde, 2026-10-18 kararı):** mevcut şartlar (takipçi, güven, tazelik, doğrulama) + **bir tanıtım görevi + en az 1 tamamlanan iş birliği**.
  Not: güven skoru Spotlight'a +10 veriyor (`utils/matching.ts`); 0₺ döneminde verilen Spotlight bu puanı ve keşif önceliğini kazandırmamalı.
- **Görevler (2026-10-18 kararları; ✅ kodlandı 2026-10-19, SYSTEM_MAP 3.21 — liyakatli listeleme 2026-10-19, Kurucu Üye 2026-10-26):** admin herkese ya da seçili kullanıcılara görev açar. Kullanıcı gönderiyi/kanıtı girer,
  sistem ölçer, **admin onaylar**, ödül hesaba işlenir. Her görev **kişi başı bir kez** (davet görevi en fazla 3 tur); yeni dönemde admin yeni görev açar.
  Ödül miktarları admin panelinden değiştirilebilir; aşağıdakiler başlangıç değerleri.

  | Kim | Görev | Kontrol | Ödül |
  |---|---|---|---|
  | Influencer/UGC | Influmatch tanıtım Reels/TikTok videosu (#reklam veya #işbirliği etiketi, en az 7 gün yayında) | 7. gün Apify: izlenme ≥ takipçinin %10'u (en az 500) + admin onayı | **+1 ay Pro** |
  | Influencer/UGC | Davet bağlantılı story | Ekran görüntüsü + admin onayı (story Apify ile ölçülemiyor) | **%20 indirim kodu** |
  | Influencer/UGC | 3 doğrulanmış davet (kişiye özel davet kodu; davetli kaydolup hesabını doğrulayınca sayılır) | Otomatik | **+1 ay Basic** (en fazla 3 kez) |
  | Influencer/UGC | Profil %100 + ilk tamamlanan iş birliği | Otomatik | **%20 indirim kodu** |
  | Marka | İlk ilan + 3 teklif gönder | Otomatik | **%20 indirim kodu** |
  | Marka | İlk tamamlanan iş birliği | Otomatik | **+1 ay Basic** |

  - **Ödül türleri:** yalnızca **satış sonrası Spotlight süresi** ve **indirim kodu** (rozet ödülü yok). POS açılana kadar ödüller hesapta
    "bekleyen ödül" olarak durur; satış günü süreler hesaba eklenir, kodlar kullanılabilir olur.
  - **İndirim kodu + ilk ay %50 birleşmez:** büyük olan geçer; kod 2. aydan itibaren ya da yıllık planda kullanılır.
  - Ödüllü paylaşımda reklam etiketi zorunlu (Reklam Kurulu sosyal medya etkileyicileri kılavuzu); görev kurallarında yazılır.
  - Sahte etkileşime karşı admin onayı her zaman kalır. Davet kodu yol haritasındaki "davet kodu" maddesiyle birleşir.

## Akademi (kararlar; 2026-10-16: POS açıldıktan sonra yapılır)

- **Kime:** yalnızca **hesabını doğrulamış influencer/UGC'ler** satın alabilir.
- **İçerik:** temel taktik ve eğitim videoları; ayrıca işinde iyi UGC/influencer'larla kısa görüşmeler (tanıtım/vitrin içeriği
  olarak ücretsiz kullanılabilir). Metinleri kullanıcı yazar, bir eğitmen anlatır, kurguyu kullanıcı yapar.
- **Satış:** **tek seferlik, ömür boyu** erişim (abonelik yok). 0₺ kampanyasına dahil değil.
- **Fiyat (2026-10-15):** **1.490 ₺**. Üniversite öğrencisi influencer/UGC (**25 yaşına kadar**) **yarı fiyat (745 ₺)**.
  Öğrencilik **öğrenci belgesi yüklemeyle** (e-Devlet belgesi; doğum tarihi belgeden), **admin elle onaylar**. Belge özel dosya
  (imzalı bağlantı, vergi levhası gibi kendi altyapımızda). İndirim hakkı onaydan sonra satın almada uygulanır; fiyatlar admin panelinden değiştirilebilir.
- **İzleme:** **sıralı** — bir video bitmeden ve bölüm sonu testi geçilmeden sonraki açılmaz.
- **Final sınavı:** geçme notu **%80**, **sınırsız hak**, denemeler arası **24 saat**; sorular havuzdan karışık gelir.
  Değerler admin panelinden değiştirilebilir olsun.
- **Mezuniyet:** profilde "Influmatch Akademi Mezunu" rozeti + indirilebilir sertifika. InfluAct seçiminde kullanılacak.
- **Admin:** kurs/bölüm/video ekleme, video yükleme, soru havuzu, sonuçlar.
- **Video barındırma:** Cloudflare R2 (çıkış trafiği ücretsiz). Yalnızca satın almış ve giriş yapmış kullanıcıya kısa süreli
  imzalı bağlantı. Not: ekran kaydı hiçbir sistemle tamamen engellenemez; rastgele paylaşım ve doğrudan indirme engellenir.
  Google Drive kullanılmaz (görüntüleme kotası, kolay indirme/paylaşım).

## R2 "Drive" (8.9-N1 ile birleşik)

- Akademi videoları + görseller (avatar, logo, ilan kapağı, sohbet ekleri) Cloudflare R2'ye taşınır; görseller yüklemede
  küçültülür (ör. WebP, en fazla 1080 px). Gizli dosyalar imzalı bağlantıyla. Supabase Storage trafik sınırı aşılmaz.
- Vergi belgeleri kural 1 gereği kendi altyapımızda kalır (R2 de bizim depomuz; üçüncü taraf işleme yok).

## InfluAct (ileride)

- Influmatch "buluşturma platformu"; InfluAct "parayı verin, sürecinizi biz yönetelim" yönetilen hizmet (ajanslardan farklı).
- Elit Influmatch üyeleri alınır, özellikle Akademi mezunları. Seçim verisi: Akademi mezuniyeti/sınav puanı, tamamlanan iş
  birlikleri, (yayından sonra gelecek) 5 Yıldız puanları. Acelesi yok.

## Influmatch Sponsorluk (2026-12-14, kullanıcı kararı)

**Neden:** sahibin ajansının bir müşteri markası, Influmatch çalışması sırasında kurulan bağlantıyla bir YouTube programına sponsor oldu;
ajans yalnızca aracılıkla gelir elde etti (anlaşma ayrıntıları herkese açık repoya yazılmaz). Program ekibi bu tür iş birliklerini doğrudan Influmatch
ile yapmaya açık. Platformun ilk amacı değişmiyor: alt ve orta-alt segmentte ücretsiz iş birliği → bilinirlik ve güven. Bu güvenle
üst katmanda işi **kendimiz yönetip** gelir elde etmek hedefin ikinci yarısı.

**İsim:** Influmatch Sponsorluk (tek marka; "Premium" yok, Spotlight paketleriyle karışmasın; ayrı marka yok).

**Gelir merdiveni:**

| Basamak | Ne | Sıklık | Gelir |
|---|---|---|---|
| 1 | Ücretsiz eşleştirme (alt, orta-alt segment) | Sürekli | Yok; bilinirlik ve güven |
| 2 | Spotlight abonelikleri | Aylık | Küçük, düzenli |
| 3 | **Yönetilen kampanya** (Influmatch Sponsorluk): markanın UGC / influencer işini baştan sona biz yürütürüz | Ayda birkaç | Orta, tekrarlayan; asıl gelir |
| 4 | **Büyük sponsorluk** (program / yayın sponsorluğu) | Fırsat çıktıkça | Büyük, düzensiz |

- Büyük sponsorluk "yılda bir" olarak kalmasın: sponsor arayan içerik programları (YouTube programları, podcast'ler, yayıncılar)
  sistemli toplanır; bir tarafta satılabilecek reklam alanları, öbür tarafta bütçeli markalar. İlk vaka: bu program sponsorluğu
  (tarafların izniyle belgelenir).
- Fark: platformdaki güven kayıtları (zamanında teslim / ödeme, rozetler, sonuç raporları) markaya hazır, güvenilir aday listesi
  çıkarmayı sağlar.
- Platformun "komisyon almaz, ödeme taraflar arasında" ilkesi (2026-10-15) kendi kendine çalışan eşleştirme için **aynen kalır**.
  Gelir yalnızca bizim yönettiğimiz Influmatch Sponsorluk hizmetinden gelir; ayrı hizmet sözleşmesiyle, faturayı şirket keser.
- InfluAct ile ilişki: InfluAct "parayı verin, sürecinizi biz yönetelim" fikriydi; Influmatch Sponsorluk onun erken ve elle yürüyen
  hali olarak başlar. İleride birleşip birleşmeyeceği sahip kararı.

**Kararlar (2026-12-14, sahip):**
- **Ajans sınırı:** programlara sponsor bulmak **Influmatch'in işi**. İlk anlaşma ajans vesilesiyle oldu ve deneyim olarak kaldı;
  ajansta bu tür talepler sürekli olmayacak. Bundan sonra, ajans müşterisinin talebi değilse, program sponsorlukları
  **doğrudan Influmatch** üzerinden yürür.
- **Ücret:** program sponsorluğunda Influmatch anlaşma başına **sahibin belirlediği sabit kâr payını** koyar (tutar herkese açık repoya yazılmaz) (markaya verilen fiyat = programın bedeli +
  Influmatch payı). İçerik üreticiden ücret alınmaz. Arayüze yazılmaz (kural 7).
- Not: bu modelde para şirketten geçer (markaya fatura, programdan alış faturası); platformdaki "ödeme taraflar arasında" ilkesi
  kendi kendine eşleştirme için geçerli kalır. Faturalama şirketle (1 Ocak) başlar; vergi / fatura akışı muhasebeciye, hizmet
  sözleşmesi avukata sorulur.
- Yönetilen UGC / influencer kampanyası (basamak 3) ücret modeli henüz belirlenmedi.

**Sıra:**
1. **Aralık:** 0₺ kampanyası ve tabanı büyütme aynen sürer. İlk program sponsorluğu ajans üzerinden kapandı; deneyim olarak belgelenir.
2. **Ocak (şirket + satış):** Influmatch Sponsorluk **elle** satılır (form yok, sahip görüşür); birkaç anlaşmayla fiyat ve süreç oturur.
   Sponsor arayan program listesi tutulmaya başlanır.
3. **Şubat–Mart (kod):** süreç netleşince: sitede "Kampanyamı yönetin / Sponsor arıyorum" talep formu + admin talep listesi;
   sonra güven kayıtlarından aday listesi; sonra yazışma ve anlaşma takibi.
4. **Avukata (Ocak–Şubat):** yönetilen hizmet / aracılık sözleşmesi, influencer reklamında açıklama kuralları, platform
   sözleşmesiyle (aracı olmayan platform) ayrımın metinlerde nasıl yazılacağı.

**Riskler:** odak (yönetilen iş zaman alır; ücretsiz taban, üst katmanın beslendiği yer, durmamalı); itibar (yönetilen bir işin kötü
gitmesi platform güvenini etkiler; ilk anlaşmalar özenle seçilir).

## Buluşturmayı kolaylaştıran özellikler (2026-10-10, kullanıcı hepsini seçti)

Sıra (birbirine bağlı): **1 → 2 → 3 → 4**. Çok hesaplı toplu test 1. aşamadan **sonra** yapılmalı (akışlar değişiyor).

1. **Tek iş birliği akışı + fiyat kartı** (Ekim sonu – Kasım başı)
   - Teklif ve ilan başvurusu kabul edildiğinde ortak bir **iş birliği** (`collaborations`) kaydı açılır; iki kaynak da aynı
     aşamalardan geçer: `agreed` (anlaşıldı) → `in_progress` (içerik hazırlanıyor) → `published` (yayın linki girildi) →
     `completed` / `cancelled`. Teklif ve başvuru tabloları kaynak olarak kalır (geçmiş bozulmaz).
   - **Tamamlama:** influencer yayın linkini girer, marka onaylar; marka **7 gün** yanıt vermezse otomatik tamamlanır
     (saatlik görev). Tamamlanan iş birliği sayısı profilde görünür (ileride puanlama ve InfluAct seçimi buna dayanır).
   - **Fiyat kartı:** her teslimat türü (story, reel, gönderi, UGC video, paket) için **"₺X'ten başlayan"** başlangıç fiyatı +
     "pazarlığa açık". Yalnızca **doğrulanmış markalar** görür (influencer'lar birbirininkini göremez; sunucuda/RLS ile).
     Keşfette bütçeye göre filtre.
   - Her iki rol için tek **"İş Birlikleri"** sayfası (web + mobil).
2. **İş birliği takip alanı + anlaşma özeti** (Kasım)
   - Teslimatlar listesi, tarihler, taslak yükleme, marka onayı / revize isteği, yayın linki.
   - **Revize hakkı anlaşmada belirlenir** (ör. 2); sistem sayar ve sınırı gösterir.
   - Anlaşma özeti: teslimatlar, ücret, tarihler, kullanım hakkı, revize sayısı; iki taraf uygulamada onaylar.
     **Şablon/hukuki metin avukattan** gelir; o gelene kadar yalnızca alanların özeti ve iki tarafın onay kaydı.
   - ✅ 2026-10-10 yapıldı (SYSTEM_MAP 3.18): anlaşma özeti + onaylar, teslimat takibi (taslak linki, revize sayacı, yayın linki), ödeme teyidi,
     "Ödeme alamadım" bildirimi, marka güvenilirliği satırı. Taslak dosyası yükleme ve teslim kilidi R2 ile (Kasım).
3. **UGC portföyü + sonuç raporu** (Kasım sonu; R2'ye bağlı)
   - Profilde örnek videolar (R2, imzalı bağlantı). Yayın linkinden Apify ile beğeni/izlenme/yorum → markaya kampanya raporu.
   - ✅ **Sonuç raporu** 2026-10-14 yapıldı (R2 gerekmedi; SYSTEM_MAP 3.20, `claude/results-report`): yayınlanan teslimatların herkese açık beğeni / yorum / izlenme
     ölçümü (Apify, yayından ~1, 7, 30 gün sonra; marka 6 saatte bir elle günceller), iş birliği detayında iki tarafa (web + mobil), kampanya panosunda toplamlar +
     profil satırları + nakit ücrete göre 1000 izlenme / etkileşim başı maliyet, yazdırılabilir rapor (tarayıcıdan PDF) ve CSV sütunları. Kampanya düzeyindeki rapor
     bayrak açıkken yalnızca Marka Pro. **UGC portföyü (örnek videolar) R2'yi bekliyor.**
   - ✅ **Portföyde sonuç raporları** (2026-10-14, 4.3-S7, SYSTEM_MAP 3.20-N6, `claude/portfolio-results`): influencer profilinde "Sonuçlar", başkalarına yalnızca
     Influencer Pro; marka adı yalnızca markanın izniyle (varsayılan kapalı). Influencer Pro listesine eklendi.
   - **Haftalık özette detaylı istatistik** (3.20-N7): veri fonksiyonu + admin önizlemesi hazır; **gönderim Resend ücretli planı bekliyor** (sonra Pro listesine eklenir).
4. **Kampanya sihirbazı + müsaitlik** (Aralık başı)
   - Marka kısa brief → uygun profiller (`lib/discovery/category-map.ts` + fiyat kartı + müsaitlik) → toplu davet.
   - Influencer "iş alıyorum / dolu" durumu; doluyken keşifte alt sırada, teklif butonu uyarı gösterir.
   - ✅ 2026-10-14 yapıldı, kullanıcı onayıyla Aralık'tan öne çekildi (SYSTEM_MAP 3.19, `claude/campaigns`): kampanya (brief, hedef, bütçe, tarihler, varsayılan
     teslimatlar), sihirbaz + önerilen profiller + toplu davet (her davet ayrı teklif, kota geçerli), kampanya panosu + CSV, teklif / ilan bağlama, davetliye brief;
     müsaitlik (ayarlar, keşif sırası ve filtresi, teklif uyarısı). Web + mobil. Sihirbaz önerileri ve toplu davet bayrak açıkken yalnızca Marka Pro (tabloyla aynı).

## 2026-10-10 (3. tur) kararları

- **Cevapsız teklif:** 7 gün yanıtlanmayan teklif "süresi doldu" olur, marka bilgilendirilir.
- **Ücretsiz marka sınırları** (3.13'teki "şimdilik açık" kararının yerine geçer). **Altyapı Aralık'a kadar hazırlanır ama kapalı durur;
  satış başlayınca (POS açılınca) açılır** — 0₺ kampanyasında herkes Spotlight. Değerler admin panelinden değiştirilebilir:
  - **Keşif çarkı:** ücretsiz marka tüm influencer/UGC listesini göremez. Günde bir kez "çark" çevirir; kategorisine uygun
    **10 doğrulanmış profil 24 saat** görünür, sonra yerini başka profillere bırakır (aynı profiller arka arkaya gelmez).
    Spotlight markalar herkesi görür.
  - **Teklif:** ücretsiz markada **günde 3, ayda 15**. Spotlight Basic daha yüksek, Pro sınırsız (değerler paket içeriğiyle).
  - **İlan:** ücretsiz markada **1 aktif ilan**. Spotlight'ta daha fazla.
  - **Favoriler ve listeler (Inflist):** ücretsiz markada yok, yalnızca Spotlight (Basic/Pro). Kayıtlı olanlar silinmez, Spotlight ile geri gelir.
  - **Satış başlarken (bayrak `free_brand_limits_enabled` açıldığı anda) yapılacaklar:** "Kampanya sihirbazı ve toplu davet" Marka Pro paket
    listesine eklenir (`lib/spotlight/spotlight-plans.ts` + mobil `constants/spotlightPlans.js`, SSS; 2026-10-14 kararı, SYSTEM_MAP 3.19-N8).
- **Teklif şablonu:** marka bir teklifi şablon olarak kaydeder / son teklifini kopyalayıp başka influencer'a gönderir.
- **Kaydedilen ilanlar + ilan alarmı:** influencer ilanı kaydeder; kategori/bütçe/platform alarmı kurar, yeni uygun ilan çıkınca
  bildirim (+ e-posta tercihine göre).
- **Haftalık e-postalar:** kişisel özet (takipçi değişimi, profil görüntülenmesi) + eşleşme özeti (influencer: uygun yeni ilanlar;
  marka: sektöründe yeni doğrulanmış profiller). **Resend ücretli plana geçilecek** (kullanıcı onayladı; kampanyadan önce).
- **Ekip hesabı:** bir marka hesabına birden çok kişi; ileride **ajanslara özel** bir yapı da geliştirilebilir (InfluAct'e zemin). **2026-10-15: satıştan sonra.**
- **Ödeme teyidi + teslim kilidi + marka güvenilirliği, davet kodu (Spotlight günü), admin metrik paneli:** kabul edildi (önceki tur).
- **İlk adımlar kontrol listesi:** kabul edildi 2026-10-10 (web + mobil panelde yapıldı, SYSTEM_MAP 3.16).
- **Spotlight paketleri:** karşılığı olmayan maddeler kaldırıldı (PR #50). Boşalan yerler **yalnızca çalışan özelliklerle** doldurulur;
  bir özellik canlıya çıkınca `lib/spotlight/spotlight-plans.ts`'teki listeye eklenir. Önerilen dağılım (sayılar kullanıcı onayıyla).
  2026-10-14: influencer "uyum skoru analizi" ve "profil koçu" çalışmadığı için paketlerden çıktı (SYSTEM_MAP 4.3-S6); bugün influencer
  Basic ve Pro listesi aynı (rozet/çerçeve, öncelikli listeleme, profil görüntülenmeleri; 4.3-S7):

2026-10-15 kararı: fiyatlar (aylık / yıllık) Influencer Basic 149 / 1.490 ₺, Pro 299 / 2.990 ₺; Marka Basic 990 / 9.900 ₺, Pro 2.490 / 24.900 ₺
(satıştan önce son kez gözden geçirilir). Marka Basic sınırı: günde 10 / ayda 60 teklif, 3 aktif ilan (ücretsiz 3 / 15 / 1, Pro sınırsız; bayrak açılınca).
Kampanya ROI analizi Marka Pro listesinde.

| | Basic | Pro |
|---|---|---|
| Influencer | Rozet/çerçeve, öncelikli listeleme, profil görüntülenmeleri, **anlık ilan alarmı** (✅ 2026-10-15, listede) | Basic + **portföyde sonuç raporları** (✅ 2026-10-14, listede), haftalık özette detaylı istatistik (veri hazır, gönderim Resend ücretli planla), (ileride, çalışınca) profil koçu |
| Marka | **Keşif çarkı yok (herkesi görür)**, daha yüksek teklif ve ilan sınırı, akıllı eşleştirme, uyum skoru, benzer profil keşfi, öne çıkan ilanlar | Basic + **sınırsız teklif/ilan**, **kampanya sihirbazı + toplu davet**, **sonuç raporları**, **haftalık eşleşme e-postası**, (ileride) **ekip hesabı** |

### Güncel iş sırası (Aralık sonuna kadar)
1. ✅ İş birliği akışı + fiyat kartı (PR #51)
2. Cevapsız teklif süresi, teklif şablonu, kaydedilen ilanlar + ilan alarmı
3. ✅ Ücretsiz marka sınırları + keşif çarkı (kapalı bayrakla), teklif/ilan sayaçları (SYSTEM_MAP 3.17; bayrak `/admin/limits`'ten satış başlayınca açılır); aynı bayrakla ücretsiz markada favori ve liste yok, yalnızca Spotlight (3.17-N5)
4. ✅ İş birliği takip alanı (teslimatlar, revize, anlaşma özeti) + ödeme teyidi + marka güvenilirliği (SYSTEM_MAP 3.18, `claude/collab-workspace`). **Teslim kilidi bekliyor** (R2 ile Kasım'da; veri modeli hazır, 3.18-N4)
5. Supabase Frankfurt taşıması (Kasım, `docs/REGION_MOVE.md`) + R2 "Drive" (Kasım). Akademi POS sonrasına ertelendi (2026-10-16)
6. ✅ Sonuç raporu (2026-10-14, SYSTEM_MAP 3.20) + ✅ Influencer Pro "portföyde sonuç raporları" (4.3-S7). Haftalık özette detaylı istatistik: veri + önizleme hazır, gönderim Resend ücretli planla. UGC portföyü (örnek videolar) R2 ile
7. ✅ Kampanya sihirbazı + müsaitlik (2026-10-14, öne çekildi, SYSTEM_MAP 3.19); kalan: davet kodu, admin metrik paneli, haftalık e-postalar (Resend ücretli)
8. Ekip hesabı / ajans yapısı (2026-10-15 kararı: satış başladıktan sonra)
9. ✅ Güvenli iş birliği (taahhüt, ödeme vadesi, hatırlatmalar, anlaşmazlık + admin kararı, kayıt indirme, Zamanında Ödeme / Teslim rozetleri) ve Influcash puanı
   (2026-11-23, SYSTEM_MAP 15–16; SQL'ler canlıda değil, Influcash bayrağı kapalı; **2026-11-24 kararı: ilk etapta açılmaz**, 0₺ kampanyası ve satış başlangıcında kapalı kalır, sonraki bir aşamada açılır). İş ortağı kuponları satış / iş ortaklığıyla.
