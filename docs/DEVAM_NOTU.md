# Influmatch — devam notu

> **Her oturum (yerel, bulut, hangi hesap olursa) işe bu dosyayı okuyarak başlar ve bitirirken günceller.**
> Bu dosya "şu an neredeyiz, sırada ne var" sorusunun tek cevabıdır. Kalıcı kurallar `CLAUDE.md`'de, paralel oturum
> kilitleri `docs/REDESIGN.md` → "Paralel oturumlar"da, numaralı sorunlar `docs/SYSTEM_MAP.md`'de, strateji `docs/ROADMAP.md`'de.
>
> Güncelleme kuralı: bir iş bitince "Son durum"u ve ilgili listeyi düzelt, en alttaki "Günlük"e tarihli tek satır ekle.
> Yalnızca main'deki hâli geçerlidir: notu değiştiren her oturum küçük bir PR ile main'e birleştirir.

Son güncelleme: **2026-12-17**

## Son durum (tek bakışta)

- Çalışma dalı **`claude/redesign-phase5-premium`** (GitHub'da var, **main'e birleşmedi**). Worktree: `C:\projeler\influmatch-premium`.
  Bu dalda biriken ve henüz canlıda olmayan işler aşağıda "Yapıldı (dalda, canlıda değil)" listesinde.
- Canlı veritabanında iki yeni SQL **çalıştırıldı** (2026-12-17, doğrulandı): `20261217000010_admin_staff.sql`, `20261217000020_sponsorship_requests.sql`.
  Tablolar var, canlı site (eski kod) henüz kullanmıyor.
- Sıradaki iş: dalı PR → Vercel önizlemesi READY → main'e birleştir (kullanıcı onayıyla). Ardından panel iç tasarımı.

## Yerelde çalıştırma

```powershell
cd C:\projeler\influmatch-premium
npm ci            # yalnızca ilk sefer
.\node_modules\.bin\next dev --port 3100
```

`.env.local` ana klondan kopyalanır (commit edilmez). Yerel sunucu **canlı veritabanına** bağlıdır: formdan gönderilen talep ve
eklenen çalışan gerçek kayıt oluşturur, gerçek e-posta gider. Kontroller: `npx tsc --noEmit -p .`, `npx next lint`, `npx next build`
(build öncesi dev sunucusu durdurulur; ikisi aynı `.next`'i kullanır).

## Yapıldı (dalda, canlıda değil)

### Premium tanıtım (OpenDesign "Influmatch Premium Yönleri" → **Yön C · Ürün sahnesi** seçildi)
- Ana sayfa `app/page.tsx` + `components/landing/{landing.css, ProductStageHeader, PremiumFooter, sponsorship.ts}`.
  Başlıklar Instrument Serif, arayüz Geist, glow / ağır gradient yok. Hero'da sponsorluk ayrı blok ("Kampanyanı bize bırak…").
- **Platform adıyla sınırlama kalktı (kullanıcı kararı 2026-12-17):** "Instagram ve TikTok için…" ve "Desteklenen platformlar" ifadeleri
  hiçbir tanıtım sayfasında yok. Yalnızca gerçekten desteklenmeyen bir platform "destekleniyor" diye yazılmaz. (CLAUDE.md 2026-10-10 maddesi bu kararla değişti.)
- `/sponsorluk` (`app/sponsorluk/page.tsx`): ne yapıyoruz, kimler için, süreç (adımlar sol çizgiyle bağlı, ilk geçiş altından şampanyaya),
  platformla farkı tablosu, S.S.S., **görüşme formu** (`components/landing/MeetingForm.tsx`).
- `/spotlight` premium dile taşındı (`app/spotlight/{page,layout}.tsx`); fiyatlar Geist, "KDV hariç" yazıyor. Paneldeki Spotlight kartlarına dokunulmadı.
- Ana sayfa S.S.S. 11 soru ("Influmatch nedir?", komisyon, UGC farkı, görünürlük, Sponsorluk, ücret, şifre istemez…).
- Giriş / kayıt sol paneli: `components/auth/{AuthShell, AuthArt}.tsx` (soyut "eşleşme takımyıldızı" SVG, hareket azaltmada durur). Form akışı aynı.
- Tasarım dosyaları: OpenDesign projesi `influmatch-premium-yonleri`; kopyası `design/premium/` (tarayıcıda `index.html`), ekran görüntüleri `design/premium/ekranlar/`.

### Admin modülleri + çalışan (mini yönetici) hesapları
- 1.416 satırlık `app/admin/actions.ts` silindi → `app/admin/_actions/{users,verification,badges,adverts,instagram}.ts`.
- **Tek yetki kapısı** `lib/admin/access.ts` (`requireAdminPermission`, `requireAdminPage`); yetki kataloğu `lib/admin/permissions.ts`
  (kimlikler admin menüsüyle aynı). Bütün admin sayfaları / işlemleri buradan geçer; çalışan veritabanına yetki kontrolünden sonra service role ile erişir.
- Rol `staff` (users.role). Çalışan `/admin`'den kendi bilgileriyle girer, menüsü yetkilerine göre süzülür; pasif çalışan panele giremez.
- `/admin/staff` (yalnızca yönetici): çalışan ekle (e-postasına şifre belirleme bağlantısı, Resend), bölüm yetkileri, pasife al, bağlantıyı yeniden gönder.
  Var olan influencer / marka hesabı çalışana çevrilemez.

### Influmatch Sponsorluk görüşme talepleri
- Form: sponsor olmak / sponsor bulmak → hizmet → gün + boş 30 dk saat → firma, ad, e-posta, telefon, açıklama → gizlilik onayı.
  Dolu saat ikinci kez seçilemez (benzersiz indeks), e-posta başına günde 3 talep, bot tuzağı.
- Admin `/admin/sponsorluk`: Yaklaşan / Yeni / Geçmiş, ayrıntı (durum, sorumlu, iç not), **Takvim ayarları** (günler, saatler, süre, en erken / en geç, kapalı zamanlar).
- Bildirim: yöneticiler + `sponsorship` yetkili çalışanlar site içi + e-posta; talep edene onay e-postası.
- Kod: `lib/sponsorship/{shared,server}.ts`, `app/sponsorluk/actions.ts`, `app/admin/sponsorluk/*`, `components/admin/sponsorship/*`.
- Kullanıcı kararları (2026-12-17): uygun saatlerden seçim; gizlilik bağlantısı + onay kutusu (avukat metni gelince değişir);
  çalışanlar bütün admin bölümlerinde yetkilendirilebilir; bildirim yetkili çalışanlara + talep edene.
- Sponsorluk işiyle **Damla Hanım** ilgilenecek (ilk çalışan gibi). Arayüze kişi adı yazılmaz.

### SEO / GEO (yapay zekâ aramaları)
- `lib/platform/seo.ts` (tek tanım cümlesi, schema üreticileri, resmi hesaplar: Instagram / LinkedIn / TikTok `influmatchnet`).
- Kök metadata (`app/layout.tsx`), paylaşım görseli `app/opengraph-image.tsx` (Geist, `assets/og/`), sayfa başına canonical,
  JSON-LD (Organization, WebSite, WebPage, FAQPage, Service, Product/Offer, Breadcrumb), `app/robots.ts` (yapay zekâ botları açık), `public/llms.txt`.
- Backlink planı ve kullanıcı işleri: `docs/SEO_GEO.md`.

### Kod yapısı
- `lib/` 17 konu klasörüne bölündü (`lib/README.md`). Yeni dosya konu klasörüne konur; içe aktarma `@/lib/<konu>/<dosya>`.

## Kullanıcının onayını bekleyen metinler (canlıya almadan önce)
- Ana sayfa sponsorluk bloğu: "Kampanyanı bize bırak. Program sponsorluğundan UGC ve influencer işlerine kadar süreci senin yerine biz yürütelim."
- Sponsorluk başlıkları ("Büyük işleri biz yürütürüz.", "Sponsorluğu baştan sona biz yürütürüz.").
- "Ücretli bir hizmettir; kapsam ve bedel görüşmede belirlenir." ve platformla karşılaştırma tablosu (ödeme satırı "Hizmet sözleşmesine göre").
- Sponsorluk süreç adımları, yeni S.S.S. cevapları, formdaki gizlilik onay metni.

## Sırada (öncelik sırasıyla)
1. **Canlıya alma:** `claude/redesign-phase5-premium` → PR → Vercel READY → birleştir. PR açıklamasına "ortak dosya" notu
   (`app/layout.tsx`, `components/shell/*`, `lib/account/viewer-role.ts` vb. değişti). Birleşince `docs/REDESIGN.md` tablosunu güncelle.
2. Canlıya aldıktan sonra kullanıcı: Damla Hanım'ın çalışan hesabını açar; Search Console + Bing doğrulaması (`docs/SEO_GEO.md`).
3. Belgeler: `docs/REDESIGN.md`'ye "Premium tanıtım" bölümü ve kararlar; `docs/ROADMAP.md`'de Sponsorluk formunun Şubat–Mart'tan öne çekildiği.
4. **Panelin iç tasarımı** (kullanıcı isteği): basitleştir, premium ve kullanışlı, insanları yönlendiren arayüz; "Meta Business gibi değil,
   eğitim gerektirmesin". Büyük ekran bileşenleri bu sırada parçalara bölünür (`CollaborationWorkspace` 1.072, `ContentPlanBoard` 845,
   `BrandOffersList` 740, `AdminPanel` 692, `OffersManager` 689, `BrandProfileForm` 637, `ProfileForm` 557 satır). Önce OpenDesign'da yön, kullanıcı onayı, sonra kod.
5. **Logo:** kullanıcı yeni logo dosyalarını gönderecek. İlk taslak ("iki parçalı M") yorumu: fikir iyi, kenetlenme boşluğu küçük boyutta kayboluyor,
   vektörde temiz yeniden çizim ve yazının Geist'e çekilmesi önerildi.
6. Mobil uygulamadaki büyük ekranlar (500–800 satır) mobil oturumuyla bölünür.

## Bilinen eksikler
- Çalışan hesaplarında canlı güncelleme yok: Kullanıcılar, Destek, Raporlanan mesajlar ekranları istemci aboneliğini RLS (`is_admin`) ile alıyor;
  çalışan yeni kaydı sayfayı yenileyince görür. Çözüm: ilgili tablolara yetkili çalışan için okuma politikası (SQL, kullanıcı çalıştırır).
- Yeni Spotlight, kayıt ve admin ekranlarının 375 px kontrolü tamamlanmadı.
- Eski `claude/geo-faq` dalı (Kasım, birleşmedi; `C:\projeler\influmatch-geo`) bu işle aşıldı, kapatılabilir.

## Günlük
- 2026-12-17: Premium tanıtım (Yön C) koda geçti; admin modülleri + çalışan hesapları; Sponsorluk görüşme formu + admin; SEO/GEO; `lib/` konu klasörleri.
  İki SQL canlıda çalıştı. Kilit PR'ları #146, #147 birleşti. Dal push edildi, birleşmedi.
