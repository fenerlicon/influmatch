# Devir notu (bulut oturumundan yerel Claude'a)

> Son güncelleme: 2026-11-24 (güvenli iş birliği + Influcash `claude/trust-influcash`, SYSTEM_MAP 15–16). Önceki: 2026-11-23 (ödemeler ve abonelik `claude/payments`, `docs/PAYMENTS.md`, SYSTEM_MAP 4.7). Önceki: 2026-10-26 (ret nedeni + itiraz `claude/rejection-appeals`; KVKK teknik envanteri + düzeltmeler `claude/kvkk`, ayrıntı `docs/KVKK.md`, SYSTEM_MAP 14; Kurucu Üye rozeti, mobil sohbet görseli, Frankfurt taşıma planı `claude/decisions-oct26`). Önceki: 2026-10-15 (açık iş birliği / kampanya maddeleri `claude/open-collab`: 3.14-S1/S2, 3.17-S4, 3.18-S2…S4, 3.19-S1/S2, 3.20-S2…S4/N8, 10.3-S25; ilan soruları yanıtı, ilan kategorisi listesi, anlık ilan alarmı `claude/open-adverts`). Önceki: 2026-10-14 (portföyde sonuç raporları + haftalık özet verisi `claude/portfolio-results`; sonuç raporu `claude/results-report`; geri çekilen teklifin sohbeti kapanır + Spotlight iddiaları `claude/withdraw-room-claims`; kampanyalar + müsaitlik `claude/campaigns`; marka düzeltmeleri `claude/brand-fixes-a1` ve `claude/brand-fixes-a2`). Önceki: 2026-10-10. `main` canlı (PR #48–#56 dahil). Yol haritası özellik 2 (iş birliği takip alanı) `claude/collab-workspace` dalında (PR açılmadı).
> Kurallar ve kararlar: kökteki `CLAUDE.md`. Numaralı sorun listesi: `docs/SYSTEM_MAP.md` (asıl kaynak).
> Bu belge "nerede kaldık" sorusunun cevabı; yeni oturumda kullanıcıya aynı şeyleri tekrar sorma.

## 1. Şu anki durum (kısa)

- **Yurt dışı aktarım (2026-12-07, avukat 3. tur T1, sahip kararı):** Supabase + Vercel'de kalınıyor, Kurul standart sözleşmesi süreci başladı (talep e-postaları,
  ekler, Kurum üst yazısı: `avukat_gonder/standart_sozlesme_supabase_vercel.md`, repoda değil). Expo push kapalı, Speed Insights kaldırıldı, R2'ye yeni yükleme yok
  (sohbet görseli Supabase, teslimat link). Apify / Resend açık; Google ile kayıt açılıyor — Supabase sağlayıcısı + Vercel env sahipte (SYSTEM_MAP 14.9-N1, N15–N17).
- **Hukuk görüşü (2026-12-07, `claude/influmatch-kvkk-compliance-3qgdtr`):** sahibin hukuk yapay zekâsıyla görüşmesinin teknik karşılığı `docs/KVKK.md` bölüm 7,
  SYSTEM_MAP 14.8. Yapılan: barter adresi markaya yalnızca iş birliği aktifken ve "Ürünü gönderdim"e kadar açık (sunucuda), adres girilmeden önce marka + iş birliği
  adıyla açıklama, adres / telefonun markaya ve ilgisiz hesaba dönmediğini sınayan testler. `shipped_at` canlıda. Karar bekleyen: telefon zorunlu mu (14.8-N1),
  saklama süreleri (14.8-N3), okundu bilgisi ayarı (14.8-N6), yaş (14.6-N9). Yurt dışı aktarım dayanağı sahibin + avukatın acil işi.
  2. tur (aynı gün, sahip kararları): telefon zorunlu kalır, **SMS doğrulaması yapılacaklarda** (14.8-N9); kayıtlı adres tek tıkla paylaşılır + Ayarlar'dan silinir (14.8-S7);
  vergi levhası süresiz, marka kendi belgesini açabilir (14.8-S5); **18 yaş kapısı** web + mobil (14.8-S6); okundu ayarı eklenmedi. Hata: yönetici telefon görüntüleme
  günlüğü kısıt yüzünden yazılmıyordu, düzeltildi (14.8-S4). Avukata 4 mesaj: `docs/AVUKAT_PAKETI.md`.
  3. tur (avukatın 2. yanıtı + sahip seçimleri): teklif "Görüşmeyi başlat" / "Görüşülüyor", onaylı anlaşma sürümü indirilir, e-posta paylaşımı kalktı (14.8-S8);
  lisans alanları (S9); vergi levhası dosyası 30 gün sonra silinir (S10); adres "kaydet" kutusu + 30 gün (S11); KVKK başvuru türü (S12); silmeden önce kayıt indirme (S13);
  girişsiz `/hesap-silme` (S14). Şema `20261207000040` canlıda. Kalan avukat/sahip işleri 14.8-N12.
  4. tur (avukatın 3. tur cevabı, SYSTEM_MAP 14.9): Aydınlatma, Kullanıcı Sözleşmesi, İş Birliği ve Takas Koşulları `/legal`'e aynen yerleşti (işletmeci adı /
  adresi Vercel ortam değişkeninden, repoda yok); kayıt tek sözleşme kutusu; yaş sınır yılda ay + gün; telefon isteğe bağlı; ekran metinleri. Acil sahip işi:
  yurt dışı aktarım standart sözleşmeleri + bildirim (14.9-N1). Kod işleri 14.9-N5…N9; avukattan kalanlar "devam" ile (14.9-N12).

- **Eksik profilin otomatik reddi (2026-11-29, `claude/auto-reject-incomplete`):** 14 gün içinde fotoğraf / logo + sosyal medya eklemeyen
  bekleyen hesaplar saatlik görevde neden + itiraz hakkıyla reddedilir (SYSTEM_MAP 1.8-N1). Telefon numarası erişimi aynı gün denetlendi:
  `user_contacts` ve `collaboration_shipping` anonim erişime kapalı (canlıda denendi, 42501), `users.phone` canlıda yok.

- **Yeni görünüm (2026-10-13'ten beri, asıl iş):** durum, sıra ve hangi oturumun neyi yaptığı `docs/REDESIGN.md`'de
  ("Paralel oturumlar" tablosu + "Aşamalar"). Bu belgenin aşağıdaki kısmı yeni görünümden önceki işleri anlatır.

- **Influencer istekleri (2026-11-24, `claude/inspiring-euler-de8z2n`):** (1) **Google ile giriş** web + mobil, bayrak kapalı (SYSTEM_MAP 1.4-N1;
  kurulum `docs/SETUP.md` "Google ile giriş"; iOS mağazasında Apple ile giriş de gerekecek). (2) **Cloudflare R2** katmanı (`lib/platform/r2.ts`): sohbet görselleri
  (5.1-N1) ve teslimat video / görselleri + teslim kilidi (3.18-N4) R2'de; R2 ortam değişkenleri yoksa eski yol / yalnızca link. Kurulum `docs/SETUP.md`
  "Cloudflare R2" (kova, token, CORS). (3) **Revize en fazla 2** (3.18-N6); DB kısıtı `supabase/manual/2026-11-24_revize_siniri.sql` canlıda (2026-11-24).
  (4) Davet kodu alanı kayıtta zaten vardı (web + mobil); Google ile gelenlere onboarding'de soruluyor. Mobilde yeni paketler: `expo-web-browser`, `expo-linking`
  (`npx expo install --check`), `app.json` `scheme: influmatch`. 2. tur (aynı gün): sohbette önizleme + "İndir" ile tam boy, bağlantı kendiliğinden
  yenilenir (5.1-N2); ödeme teyidi 24 saat + markanın dekontlu başvurusu (3.18-N7, `payment_unconfirmed` canlıda); davet kodu kartı Görevler'de
  influencer / UGC'ye her zaman görünür (kodla kaydolan ve onaylanan sayısı). Ekran kaydı engeli eklenmedi (kullanıcı kararı: gerek yok).
  3. tur: **zorunlu telefon numarası** (yalnızca admin görür, pazarlama izni ayrı; SYSTEM_MAP 1.6-N1, `user_contacts` canlıda). SMS doğrulaması
  sağlayıcı seçilince; pazarlama iletisinden önce İYS + avukat (docs/KVKK.md 2b).
  4. tur: ilan başına başvuru sınırı (ücretsiz 10 / Basic 50 / Pro sınırsız, bayrakla; 3.17-N6), barter teslimat adresi (marka iki onaydan sonra
  görür; 3.18-N8, `collaboration_shipping` canlıda), onaysız marka kilit ekranında fiyat kartı notu (3.14-N3). Google / R2 kurulumu kullanıcıyla topluca yapılacak.

- **Ödemeler (2026-11-23, `claude/payments`, PR açılmadı; ayrıntı `docs/PAYMENTS.md`, SYSTEM_MAP 4.7):** sahip kararı iyzico + Spotlight aylık / yıllık otomatik
  yenilenen abonelik; mobilde App Store / Google Play. Kod hazır ve **iyzico sandbox'a** karşı yazıldı, canlıya geçiş yalnızca ortam değişkeni. Spotlight artık
  `subscriptions` kayıtlarından tek fonksiyonla türetiliyor (`lib/payments/subscriptions.ts` `syncUserSpotlight`; kaynaklar iyzico / apple / google / admin / promo / reward);
  admin "Spotlight aç" ve görev süre ödülleri kayıt açıyor. Web: Spotlight "Abone ol" → `/dashboard/billing/checkout` (iyzico formu), Ayarlar > "Üyelik ve ödemeler"
  (iptal dönem sonunda, paket değiştir, kartı güncelle, kodu kullan, geçmiş). Admin `/admin/billing` (satış bayrağı, 0₺ bitişi + dağıtım, iade, elle tanım, bildirim günlüğü).
  Ödeme alınamazsa 3 gün ek süre + bildirim / e-posta; yıllıkta 7 gün önce hatırlatma; 0₺ bitişinden 7 gün önce hatırlatma. İndirim: ilk ay %50 (0₺ Pro'lara) ve görev kodu,
  birleşmez. Mobil: sunucu doğrulaması + bildirim uçları hazır, uygulamada satın alma `IAP_ENABLED=false` (expo-iap eklenmedi). **Satış KAPALI** (`payments_enabled`);
  **SQL canlıda değil** (`supabase/manual/2026-11-23_odeme.sql`, MCP izin vermedi; kod tablolar yokken çalışır, ödeme arayüzü gizli). iyzico'ya bu oturumdan ağ erişimi
  yoktu: uç noktalar resmi Node SDK'sıyla karşılaştırıldı ama gerçek istek atılmadı (doğrulanacaklar `docs/PAYMENTS.md` bölüm 5). `/legal`'de üç boş "Avukat metni bekleniyor" sekmesi.
- **Güvenli iş birliği (2026-11-23, `claude/trust-influcash`, PR açılmadı; SYSTEM_MAP 15):** emanet yok. Marka taahhüdü (ilk ilan / teklif öncesi, metin **avukat kontrolü bekliyor**),
  anlaşmada ödeme vadesi, ödeme / teyit hatırlatmaları (marka 0/3/7/14, influencer 2/5/10. gün), "Ödeme alamadım" / "Teslim edilmedi" anlaşmazlığı (7 gün kanıt → yoksa hesap incelemede,
  kesin karar admin `/admin/disputes`, askıya alma itiraz sistemine bağlı), iş birliği kaydı indirme (`/api/collaborations/[id]/record`), "Zamanında Ödeme / Teslim" rozetleri,
  profilde geç ödeme / teslim sayısı, mobil uçlar ve ekranlar. **SQL canlıda değil:** `supabase/manual/2026-11-23_guvenli_is_birligi.sql`; çalıştırılana kadar özellik gizli.
- **Influcash (2026-11-23, aynı dal; SYSTEM_MAP 16):** puan defteri + bakiye (çift ödül yok), kazanım kuralları (iş birliği, zamanında teslim / ödeme, günlük giriş + seri,
  görev, profil, doğrulama; admin düzenler), geri alım, katalog + tek işlemde harcama (Spotlight indirim kodu / günü, görev ödülü yolundan), web + admin + mobil ekranlar.
  **Bayrak KAPALI** (`influcash_enabled`), **ilk etapta açılmayacak (2026-11-24 kullanıcı kararı)**; **SQL canlıda değil:** `supabase/manual/2026-11-23_influcash.sql`. Puan paraya çevrilemez, devredilemez.
- **İçerik planı (2026-11-01, `claude/toplanti-planner`):** `/toplanti` yalnızca Damla Dalay'ın hesabına açık (`CONTENT_PLAN_OWNER_ID`, `lib/content-plan/content-plan.ts`; diğer hesaplar 404, admin takip ekranına gider):
  takvim, liste, seri + alt başlıklar, fikirler, video/açıklama metni, çekim ve paylaşım tarihi. Takip `/admin/icerik-plani`'de salt okunur (admin rolündeki her hesap görür, yeni yönetici hesabında ek iş yok).
  Tablolar `content_series`, `content_items` istemcilere kapalı, migration `20261101000010_content_plan.sql`.

- **KVKK (2026-10-26, `claude/kvkk`, PR açılmadı):** teknik envanter ve avukata / sahibe listeler `docs/KVKK.md` (hukuki görüş değil; yasal metinlere
  dokunulmadı). Yapılanlar: "Verilerimi indir" (web Ayarlar → Güvenlik → Verilerin, mobil Ayarlar → Verilerin; `lib/account/data-export.ts`, 10 dk sınır, başkasının verisi yok),
  hesap silmede dosya boşlukları (sohbet ekleri, destek / geri bildirim ekleri, ilan kapakları), **mobil uygulama içi hesap silme**, rıza kayıtları
  (`consent_records`: kayıt onayı sürümüyle, çerez tercihi, pazarlama izni), admin vergi levhası / ek görüntüleme günlüğü (`privacy_audit_log`), çerez bandında
  eşit düğmeler + "Çerez tercihleri" bağlantısı + sürüm. **SQL canlıda değil** (Supabase bağlantısı yetkisizdi): `supabase/manual/2026-10-26_kvkk.sql` sahibin çalıştırması
  gerekiyor; kod tablolar yokken de çalışır. Karar bekleyenler: yaş politikası, saklama süreleri, silme ↔ süren iş birliği, KVKK başvuru kanalı, şifre en az 8, bölge taşıma
  (SYSTEM_MAP 14 ve `docs/KVKK.md` bölüm 6). Not: `app/admin/actions.ts` içindeki eski `getTaxDocumentUrl` silinmeli (14.4-S8; dosya başka oturumdaydı).
- **Web:** kararsız yapılabilecek tüm maddeler bitti; 2026-10-09 ürün kararları (bildirimler, doğrudan mesaj, sarı tikler,
  "Markayla görüş", kota, Resend) uygulandı (#37–#40).
- **Mobil (test aşaması, hedef web ile tam uyum):** 6 parça bitti ve birleşti (#41–#46):
  1. Teklifler + ortak mesaj ekranı (`/api/mobile/offers`, `/api/mobile/messages`).
  2. İlanlar + başvurular (`/api/mobile/adverts`, `/api/mobile/applications`, `lib/adverts/adverts.ts`).
  3. Doğrulama: influencer zorunlu sosyal doğrulama kapısı (`mobile-app/lib/routing.js`, `SocialVerifyGate`), marka kurumsal
     kimlik + kurumsal e-posta + vergi levhası (`/api/mobile/brand-verification`, `lib/verification/brand-verification.ts`). Expo paketleri SDK 54'e eşitlendi.
  4. Push: her bildirim push olarak da gider (`lib/notifications/push.ts`, `/api/mobile/push-token`); metin e-postadaki sade metin.
  5. Sahte AI asistan kaldırıldı, mobil şifre sıfırlama (`/api/mobile/forgot-password`, token_hash bağlantısı), içerik üretici türü.
  6. DB sıkılaştırma: `social_accounts.verification_code` istemcilere kapalı, "avatars insert" kaldırıldı.
- **2026-10-10 kararlarıyla yapılanlar (`claude/remaining-decisions`):** okundu bilgisi `room_reads` tablosuna (5.3-S2, canlıda),
  mobilde profil/vitrin/destek/geri bildirim/bildirim okundu yazımları web uçlarına (`/api/mobile/{profile,showcase,support,feedback,notifications}`),
  marka sektörü → influencer kategorisi eşlemesi (3.5-S2, `lib/discovery/category-map.ts`), Gemini tamamen kaldırıldı (6.7-S1),
  gönderisiz Instagram/TikTok hesabı doğrulanmıyor (3.13-N6). Yeni bulgular: 10.3-S18…S23, 5.3-S3, 6.7-S2.
- **Yol haritası özellik 1 (`claude/collab-phase1`):** tek iş birliği akışı + fiyat kartı (SYSTEM_MAP 3.14). Teklif/başvuru kabulünde
  `collaborations` kaydı; aşamalar anlaşıldı → içerik hazırlanıyor → yayın linki → tamamlandı/iptal; marka 7 gün yanıt vermezse saatlik görev
  tamamlar. Web `/dashboard/collaborations` (iki rol, kenar çubuğunda "İş Birlikleri"), mobil `Collaborations` ekranı (Teklifler ekranındaki
  düğmeden), `/api/mobile/collaborations`. Fiyat kartı `rate_cards` (yalnızca sahibi + doğrulanmış marka + admin, RLS), web profil düzenleme ve
  mobil MyProfile'dan; marka profil/detayda görür, keşifte "Bütçem" filtresi (web + mobil). Tamamlanan iş birliği sayısı profilde, keşif kartında,
  mobil detayda. Tablolar canlıda (`20261010000001`), RLS rollback'li denemeyle doğrulandı. **Çok hesaplı toplu test bu aşamadan sonra.**
- **Yol haritası adım 2 (`claude/offers-templates-alerts`, SYSTEM_MAP 3.15):** 7 gün yanıtlanmayan teklif saatlik görevde `expired` olur,
  markaya bildirim; web/mobil "Süresi doldu", yanıt sunucuda ve DB tetikleyicisinde engelli. Teklif şablonu (`offer_templates`, en fazla 20) ve
  "Son teklifimi kopyala" web teklif penceresinde ve mobil teklif formunda (`/api/mobile/offer-templates`). Influencer ilan kaydetme
  (`saved_adverts`) ve ilan alarmı (`advert_alerts`, en fazla 5) web ilanlar sayfasında "Kaydedilenler"/"Alarmlar", mobil İlanlar ekranında;
  eşleştirme saatlik görevde (`advert_alert_runs`). Tablolar canlıda (`20261010000010`), RLS rollback'li denemeyle doğrulandı.
- **`claude/map-cleanup-cookies`:** mobil onboarding web sunucu koduna taşındı (`lib/account/onboarding.ts`, `/api/mobile/onboarding`, 10.3-S23);
  `moveApiKey` tek SQL fonksiyonu `move_api_key` (6.7-S2, canlıda); vergi levhası yalnızca imzalı yükleme adresiyle (3.10-S1);
  web kök layout'ta çerez banner'ı, Speed Insights yalnızca "Tümünü kabul et" sonrası (1.12-S2). **Banner metni avukat onayından geçmeli.**
- **`claude/first-steps-checklist`:** "İlk adımlar" kartı (SYSTEM_MAP 3.16) web influencer/marka panelinde ve mobil iki ana sayfada;
  durum `lib/account/first-steps.ts` (web sayfaları + `/api/mobile/first-steps`), "Gizle" web'de çerez, mobilde AsyncStorage. Şema değişikliği yok.
- **Yol haritası adım 3 (`claude/free-brand-limits`, SYSTEM_MAP 3.17):** ücretsiz marka sınırları + keşif çarkı **kapalı bayrakla**.
  Ayarlar `platform_settings` (yalnızca service role), admin `/admin/limits` (panelde "Marka Sınırları"): bayrak, çark 10 profil / 24 saat,
  ücretsiz teklif günde 3 / ayda 15, 1 aktif ilan; Basic günde 10 / ayda 60 teklif, 3 aktif ilan (2026-10-15 kararı, canlıda `20261015000010`), Pro sınırsız. Bayrak açılınca ücretsiz
  marka keşifte (web + mobil) yalnızca çarktaki profilleri görür, profil sayfası çark/ilişki dışında kapalı; teklif ve ilan sınırları `lib/offers/offers.ts`,
  `lib/adverts/adverts.ts` ve DB tetikleyicileriyle. **Bayrak KAPALI; satış (POS) başlayınca admin açar.** 3.17-S2 (profil okuma daraltması) canlıda. Tablolar canlıda (`20261010000020`), rollback'li denemeyle doğrulandı.
- **`claude/free-brand-favorites` (SYSTEM_MAP 3.17-N5, 3.13-N5):** aynı bayrakla ücretsiz markada favori ve liste (Inflist) kilitli, yalnızca Spotlight
  Basic/Pro. Ortak `lib/discovery/favorites.ts`; mobil favori yazımı `/api/mobile/favorites` ucuna taşındı. Kayıtlar silinmez, gizlenir; Spotlight ile geri gelir.
  DB yedeği `enforce_brand_favorites_lock` tetikleyicileri (`20261010000030`, canlıda, rollback'li denemeyle doğrulandı). Bayrak hâlâ KAPALI.
- **3.17-S2 (PR #58, birleşti; daraltma canlıda):** başka kullanıcıların profil verisi yalnızca sunucudan (`lib/profile/profile-reads.ts`, service role +
  onay/çark kuralı); mobilde `/api/mobile/discover`, `/api/mobile/profiles/[id]`, `GET /api/mobile/adverts`, `/api/mobile/check-username`.
  İlişkili taraflar için `public.my_related_user_ids()` canlıda (`20261010000050`). `20261010000051` (iki ALTER POLICY) üretim READY olduktan sonra
  2026-10-10'da canlıya uygulandı, `pg_policies` ile doğrulandı.
- **Yol haritası özellik 2 (`claude/collab-workspace`, SYSTEM_MAP 3.18):** iş birliği detay sayfası `/dashboard/collaborations/[id]` (web) ve mobil
  `CollaborationDetail` ekranı (`/api/mobile/collaborations/[id]`), ortak kod `lib/collaborations/collaboration-workspace.ts`. Anlaşma özeti (teslimatlar, ücret + nakit/barter,
  teslim tarihleri, kullanım hakkı, revize sayısı; bir taraf yazar, diğeri onaylar, değişiklik onayları sıfırlar; hukuki metin yok), teslimat takibi (taslak linki,
  revize sayacı "X / Y", teslimat başına yayın linki; hepsi yayınlanınca iş birliği `published` → mevcut 7 gün kuralı), ödeme teyidi (marka "Ödeme yapıldı",
  influencer "Ödeme alındı"), tamamlanmadan 14 gün sonra "Ödeme alamadım" → `support_tickets` (Ödeme Sorunu / Acil, admin `/admin/support`) + markaya bildirim.
  Marka güvenilirliği "X iş birliği, Y ödeme teyitli" marka profilinde, iş birliği detayında ve mobil teklif detayında. Tablolar canlıda (`20261010000040`),
  rollback'li RLS denemesiyle doğrulandı. **Teslim kilidi R2 ile Kasım'da** (`collaboration_submissions.file_key/file_locked` hazır). 3.18-S1 kararı (2026-10-11): yayın linki kuralı UGC'de de olduğu gibi kalır; doğan boşluk 3.18-S5.
- **`claude/brand-fixes-a1` (2026-10-14, marka tarafı düzeltmeleri, şema değişikliği yok):** Marka Pro paketinden karşılığı olmayan "Profil koçu"
  çıktı, yerine Pro keşif filtreleri (4.3-S4); analiz seviyesi markada da gerçek plana göre — **"Kampanya ROI" artık yalnızca Marka Pro'da** (4.3-S5);
  benzer profiller sunucuda Spotlight ister (4.4-S2); hesap onayı/reddi bildirimi + e-posta (5.4-S3); yeni başvuru markaya e-posta (saatte en fazla bir, 5.4-S4);
  "Ödeme alamadım" bütün teslimatlar onaylandıktan 14 gün sonra da açılır (3.18-S5); keşifte şehir, takipçi ve etkileşim aralığı filtreleri, mobil Keşfet
  web'e eşit (platform, üretici türü, sıralama, Pro filtreleri; sunucuda `lib/discovery/discover-filters.ts`, 3.2-N1). Karar bekleyen yeni bulgu: 4.3-S6
  (influencer paketlerindeki uyum skoru / profil koçu düğmeleri "Çok yakında"; ROI metinlerinde kaynaksız iddialar).
- **`claude/brand-fixes-a2` (2026-10-14):** marka bekleyen teklifini **geri çekebilir** (`withdrawn`, 3.6-N1) ve **düzenleyebilir** (`edited_at`, "düzenlendi"
  etiketi, 3.6-N2); ortak kod `lib/offers/offers.ts`, web İşler > teklif ayrıntısı, mobil İşler ekranı (`/api/mobile/offers/[id]`). Influencer'a site içi + push.
  Düzenleme 7 günlük süreyi uzatmaz, kotaya sayılmaz; geri çekilen teklif kotadan düşmez. Marka düzenledikten sonra eski ekranla gelen kabul reddedilir
  (`seenEditedAt`). DB yedeği (3.6-S7): istemci `offers`'ta yalnızca `status`'u, yalnızca alıcı influencer olarak `accepted`/`rejected` yapabilir.
  Mobil ilan formu web'e eşit (10.3-S31); `saveAdvertAs` soruları/listeleri doğruluyor, "Diğer" ödeme türü artık korunuyor (3.7-S7/S8).
  Migration `20261014000020` canlıda, rollback'li denemeyle doğrulandı.
- **Yol haritası özellik 4 (`claude/campaigns`, SYSTEM_MAP 3.19; 2026-10-14 kullanıcı onayıyla Aralık'tan öne çekildi):** marka **kampanyaları**
  (brief, hedef, toplam bütçe, tarihler, varsayılan teslimatlar, durum taslak / aktif / tamamlandı / arşiv). Web `/dashboard/brand/campaigns` (menüde "Kampanyalar"):
  sihirbaz brief → hedef → önerilen profiller → **toplu davet** (her profile ayrı teklif, `createOfferAs`; kota / doğrulama / süre / bildirim aynen, teklif hakkı
  dolunca durur ve kalanları bildirir), kampanya panosu (teklif, iş birliği, teslimat, ücret, ödeme, bütçe özeti, CSV), mevcut teklif / ilan bağlama; profil
  sayfasındaki teklif penceresinde kampanya seçimi. Davetli influencer brief'i teklifte ve iş birliği detayında salt okunur görür (yalnızca sunucudan); anlaşma
  formu kampanyanın varsayılan teslimatlarıyla dolar. **Kapı:** bayrak (`free_brand_limits_enabled`) açıkken öneriler ve çoklu davet yalnızca Spotlight Pro; bayrak
  kapalı (bugün) herkes kullanır. Influencer **müsaitliği** ("İş alıyorum / Şu an dolu", not, bitiş tarihi): ayarlar (web + mobil), keşif kartı ve profil çipi,
  doluyken keşifte sonda, "Yalnızca iş alanlar" filtresi, teklif penceresinde uyarı. Mobil: Kampanyalar + pano + oluşturma + davet (`/api/mobile/campaigns`),
  Ayarlar'da müsaitlik (`/api/mobile/availability`). Migration `20261014000030` canlıda, rollback'li RLS denemesiyle doğrulandı. Kararlar (2026-10-14):
  3.19-N8 "Kampanya sihirbazı ve toplu davet" satış başlarken (bayrak açıldığı anda) Marka Pro listesine eklenir (ROADMAP'te not); 3.19-N9 kampanya silme yok, yalnızca arşiv.
- **`claude/withdraw-room-claims` (2026-10-14):** marka teklifini geri çekince "Markayla görüş" odası kapanır (3.6-S8): `rooms.closed_at/closed_reason`,
  "Marka teklifini geri çekti." sistem mesajı (`messages.is_system`), web + mobil sohbet salt okunur (banner, yazma alanı kapalı), web birleşik sohbette yeni
  mesaj en son **açık** odaya gider. Kapanış `lib/messaging/room-close.ts` (service role); DB yedeği tetikleyicilerle (migration `20261014000050`, canlıda, rollback'li
  denemeyle doğrulandı). Reddedilen teklifin odası bilerek açık kalır. Influencer Spotlight paketlerinden çalışmayan "Uyum skoru analizi" / "Profil koçu"
  çıktı, düğmeleri ve analiz modülleri kaldırıldı; "Kampanya ROI" yalnızca profilin kendi ölçümleri; web + mobilde kaynaksız iddialar temizlendi (4.3-S6).
  Karar bekleyen yeni bulgu: 4.3-S7 (Influencer Basic ile Pro listesi artık aynı).
- **Yol haritası özellik 3'ün rapor kısmı (`claude/results-report`, SYSTEM_MAP 3.20; R2 gerekmedi):** yayın linki girilen her teslimat için gönderi ölçümü
  (`lib/collaborations/post-metrics.ts`): saatlik görevde Apify ile herkese açık beğeni / yorum / izlenme, yayından ~1, 7, 30 gün sonra, sonra durur; marka "Şimdi güncelle"
  ile teslimat başına 6 saatte bir. Gönderiye 3 kez ulaşılamazsa "ulaşılamıyor" ve durur. Story ve YouTube ölçülmüyor. İş birliği detayında (web + mobil) iki taraf
  son ölçümü, geçmişi ve etkileşimi (izlenmeye ya da yayın anındaki takipçiye göre, etikette yazar) görür. Kampanya panosunda "Sonuçlar" (toplamlar, profil satırları,
  nakit ücrete göre 1000 izlenme / etkileşim başı maliyet), yazdırılabilir rapor `/dashboard/brand/campaigns/[id]/report` (tarayıcıdan PDF), CSV ölçüm sütunları,
  mobil kampanya ekranında aynı. Kampanya düzeyi rapor bayrak açıkken yalnızca Marka Pro (`campaignFeaturesFor().results`). Migration `20261014000070` canlıda,
  rollback'li RLS denemesiyle doğrulandı. **Apify aktörleri bu oturumda canlı denenemedi (3.20-S1):** ilk gerçek yayından sonra ölçüm kontrol edilmeli.
  Karar (2026-10-14, 4.3-S7): sıradaki adım Influencer Pro "portföyde sonuç raporları", sonra haftalık özette detaylı istatistik (Resend ücretli).
- **`claude/portfolio-results` (2026-10-14, 4.3-S7 ✅, SYSTEM_MAP 3.20-N6…N8):** influencer profilinde (web + mobil) **"Sonuçlar"**: tamamlanan iş birliklerinin
  teslimat türleri, yayın tarihi, son ölçümleri (sonuç raporuyla aynı etiketler). Başkalarına **yalnızca Influencer Pro** (onaylı + aktif Spotlight + `ipro`, sunucuda;
  bayrağa bağlı değil); sahibi her zaman görür (influencer Ayarlar, kendi profili, mobil Profil → Sonuçlar), Pro değilse fiyatsız kilit notu. Influencer kayıtları tek tek
  gizler; marka adı + gönderi bağlantısı yalnızca marka izin verirse (marka Ayarlar "İş birliği sonuçlarımda markamın adı görünsün", **varsayılan kapalı**), yoksa
  "Bir marka" + sektör. Kod `lib/collaborations/portfolio-results.ts`, mobil `/api/mobile/portfolio`. Influencer Pro listesine (web + mobil + SSS) "Portföyde iş birliği sonuçları"
  eklendi. **Haftalık özet:** `lib/notifications/weekly-summary.ts` (veri + e-posta HTML/metin) ve admin `/admin/weekly-preview?user=`; **gönderim / cron yok, Resend ücretli plan
  bekleniyor** (o zamana kadar paket listesinde yok). Migration `20261014000090` (iki tablo, istemcilere tamamen kapalı) canlıda, rollback'li denemeyle doğrulandı.
  Canlıda tamamlanmış iş birliği olmadığından gerçek veriyle denenmedi (3.20-S6).
- **`claude/open-collab` (2026-10-15, PR açılmadı):** teklif / başvuru listelerinde iş birliği aşaması + detay bağlantısı (web + mobil, 3.14-S1);
  web influencer teklif ayrıntısında marka güvenilirliği (3.18-S4); mobil keşif bütçe filtresi sunucuda (`?budget=`, profilde `min_price`, 3.14-S2);
  çark çevirme `create_discovery_spin` ve teklif / ilan sınırı tetikleyicilerinde marka başına danışma kilidi (3.17-S4); yeniden açılan iş birliği temiz başlar
  (3.18-S2) ve anlaşma + teslimatlar tek işlemde (3.18-S3); kampanyada kişi başı bütçe / planlanan profil (3.19-S1); mobil uygulama içi tarih seçici
  `components/ui/DateField.js` (3.19-S2); teslimatsız iş birliğinin yayın linki de ölçülür (3.20-S2); mobil profil analizi `/api/mobile/analysis` (10.3-S25).
  Migration `20261015000040`: kolonlar, `create_discovery_spin` ve tetikleyici kilitleri canlıda (rollback'li denemeyle doğrulandı).
- **`claude/open-adverts` (2026-10-15, PR açılmadı):** ilan özel soruları artık başvuruda yanıtlanıyor (3.7-S6; `advert_applications.answers`, doğrulama
  `validateAnswers`, marka listesinde web + mobil). İlan kategorisi `INFLUENCER_CATEGORIES` + "Genel" seçicisi (3.7-S5), alarmda kategori seçimi + anahtar kelime
  (3.15-S2), influencer ana sayfasında "Kategorine uygun ilanlar" (web + mobil). **Anlık ilan alarmı** Influencer Spotlight Basic/Pro (3.15-S1; yayın anında arka
  planda, `lib/platform/background.ts`), paket listelerine eklendi; ücretsiz hesap saatlik. Saatlik görev artık alıcı başına kayıt tutuyor, yarım kalan ilan sonraki saatte
  tamamlanıyor, çift bildirim yok (3.15-S3, `advert_alert_deliveries`). Yeni bulgular düzeltildi: mobil marka başvuru listesi boştu (3.8-S6), marka başvuru metnini
  değiştirebiliyordu (3.8-S7, kolon yetkisi), mobil influencer ana sayfa ilanları boştu (10.3-S32). Migration `20261015000020` canlıda, rollback'li denemeyle doğrulandı.
- **`claude/rejection-appeals` (2026-10-26, PR açılmadı; SYSTEM_MAP 6.10, 1.8-S5, 3.21-S3):** admin reddi (hesap onayı, vergi levhası, görev gönderimi) hazır neden +
  açıklama olmadan verilemez (`components/admin/RejectReasonDialog.tsx`); karar `moderation_decisions`'a yazılır, kullanıcı nedeni bildirimde (site içi + push + e-posta) ve
  ilgili yerde görür, karar başına **bir** itiraz (metin + isteğe bağlı PDF/görsel, `appeal-files` kovası). Web: ret ekranı, marka vergi levhası kartı, Görevler;
  mobil: yeni `Rejected` ekranı (reddedilen hesap artık oturumu kapatılmadan buraya gider), İşletme doğrulama, Görevler (`/api/mobile/appeals`). Admin `/admin/appeals`
  (menüde açık itiraz sayısı): kabulde kayıt yeniden incelemeye alınır (hesap → Bekleyen, levha → İnceleme gerekli, görev → İncelemede), retle yanıt zorunlu.
  Kod `lib/moderation/moderation.ts` + `lib/moderation/moderation-shared.ts`. **Tablolar canlıda yok** (bu oturumda Supabase bağlantısı izin vermedi): `supabase/manual/2026-10-26_ret_nedeni_itiraz.sql`
  çalıştırılmalı; çalıştırılana kadar kod çökmez, itiraz gizli kalır. KVKK oturumu için: hesap silmede `appeal-files/{uid}/` dosyaları da silinmeli (6.10-S5).
- **Canlı SQL (2026-11-24):** `supabase/manual/BEKLEYEN_HEPSI_2026-11-24.sql` sahip tarafından çalıştırıldı ve canlıda doğrulandı (iş birliği RPC, ret/itiraz, KVKK, Kurucu Üye, ödemeler — 12 admin Spotlight aktarıldı —, güvenli iş birliği). **Tek bekleyen:** `supabase/manual/2026-11-23_influcash.sql` (Influcash ertelendi). Eski not: `supabase/manual/2026-11-23_influcash.sql` (görev ve ödeme SQL'lerinden sonra), `supabase/manual/2026-11-23_guvenli_is_birligi.sql` (güvenli iş birliği; ret/itiraz ve KVKK SQL'lerinden sonra). `supabase/manual/2026-11-23_odeme.sql` (ödemeler ve abonelik, eklemeli, tekrar çalıştırılabilir; mevcut admin Spotlight üyeliklerini aktarır). `supabase/manual/2026-10-26_ret_nedeni_itiraz.sql` (ret kararı + itiraz tabloları ve kovası; eklemeli, tekrar çalıştırılabilir).
  `supabase/manual/2026-10-15_is_birligi_rpc.sql` (`reopen_collaboration`, `save_collaboration_agreement`; eklemeli,
  sıra / yayın bağımsız; MCP onayında zaman aşımı, 3.18-S6). Çalıştırılana kadar kod eski sıralı yolla çalışır.
  `20261015000021_advert_category_mapping.sql` PR #94 yayına girdikten sonra 2026-10-15'te canlıya uygulandı (general 4, fashion 2, beauty 1).
  `20261015000040` (kampanya kolonları, `create_discovery_spin`, sınır tetikleyicisi kilitleri) canlıda. `20261010000000` (room_reads), `…01` (iş birlikleri + fiyat kartı), `…02` (move_api_key),
  `…03` (vergi yükleme politikası; PR #53 yayına girdikten sonra uygulandı), `…10` (teklif süresi, şablonlar, ilan alarmı), `…20` (ücretsiz marka sınırları, bayrak kapalı), `…30` (favori/liste kilidi), `…40` (iş birliği takip alanı), `…50` (`my_related_user_ids`), `…51` (profil okuma daraltması), `20261014000020` (teklif geri çekme/düzenleme + `offers` güncelleme koruması), `20261014000030` (kampanyalar + müsaitlik), `20261014000050` (teklif odası kapanışı), `20261014000070` (sonuç raporu ölçüm tabloları), `20261014000090` (portföy gizleme + marka adı tercihi) canlıda ve doğrulandı.
  5.3-S3 eski metadata anahtarları ve 10.3-S21 eski kategori değerleri silindi/düzeltildi. İsteğe bağlı: 6.7-S1 gemini satırı hâlâ canlıda
  (`DELETE FROM public.api_keys WHERE provider = 'gemini';`). 2026-10-08/09 dosyalarının hepsi (`supabase/manual/`) kullanıcı tarafından çalıştırıldı.
- **`claude/decisions-oct26` (2026-10-26 kararları, PR açılmadı):** **Kurucu Üye** rozeti (3.21-N3): 0₺ kampanyası başlamadan önce hesabı doğrulanan
  her influencer / UGC / marka kalıcı rozet alır (`lib/badges/founder-badge.ts`, kural `lib/badges/founder-badge-shared.ts`); son tarih `platform_settings.founder_badge_cutoff`
  (null = belirlenmemiş), admin `/admin/tasks` kartı + "Şimdi dağıt"; onayda ve saatlik görevde verilir, geri alınmaz, bir kez site içi + push bildirimi.
  **Admin, kampanya başlangıç tarihini karta girmeli ve başlamadan hemen önce "Şimdi dağıt"a basmalı** (3.21-S2). İsteğe bağlı SQL
  `supabase/manual/2026-10-26_kurucu_uye.sql` (Supabase MCP bu oturumda izin vermedi; kod satırsız çalışır). Eski kuralla verilmiş, doğrulanmamış rozet
  sahipleri kararı 3.21-N4. **Mobil sohbette görsel gönderme** (3.22-N2): `expo-image-manipulator` ~14.0.8 eklendi (mobilde `npm install` gerekir),
  `/api/mobile/messages/upload-url` (`lib/messaging/chat-upload.ts`), `sendMessageAs` görsel yolunu doğruluyor. Fiyat kartı bütün doğrulanmış markalara açık kalır
  (3.14-N1, 3.17-S5 karar). **Frankfurt taşıması Kasım'da**, plan `docs/REGION_MOVE.md` (3.22-N3; storage kopyalama betiği `scripts/storage-copy.mjs`).
- Kullanıcı liste bitince çok hesapla toplu test yapacak (web + mobil). Ara testler istemiyor.

## 2. Sıradaki işler

> Strateji ve takvim: `docs/ROADMAP.md` (Akademi, R2 Drive, kampanya, şirket/POS). Kasım'ın ana işi Akademi + R2.

1. **Kullanıcı adımları (mobil push):** Expo hesabında `eas init` (app.json'a `extra.eas.projectId` yazar) ve Android için
   FCM kimlik bilgisi. Bunlar olmadan cihaz push token alamaz; kod hazır. `npx expo install --check` ile paketler kurulmalı.
2. **Uygulama adı kararı verildi (2026-10-10):** "Influmatch", paket kimliği `net.influmatch.app`; `mobile-app/app.json`'a yazıldı
   (slug `influmatch`). `eas init` bu ayarlardan sonra çalıştırılmalı.
3. **Mobil onboarding** web koduna taşındı (10.3-S23, 2026-10-10). Favoriler de `/api/mobile/favorites` ucunda (3.17-N5).
4. **OAuth (karar 2026-10-10): mağaza yayınından sonra** açılacak: 2.3-S2, 2.3-S3, 2.3-S4 ve 3.13 kod/OAuth ayrımı.
5. **Takip panosu:** bulut oturumları (claude.ai/code) panoya yazabiliyor. Yerel hesap (hello@socialartajans.com) erişemiyordu; erişimi olmayan
   oturum haritayı günceller, ilk erişimli oturum `scripts/tracker_sync.py` ile eşitler.
6. **Kuyruğun en sonu:** bölüm 8 ("ne kaldı" sorulunca hatırlat).
7. Kullanıcı daha sonra **strateji** konuşmak istiyor.
8. **SMS doğrulaması** (14.8-N9): sağlayıcı seçilince telefon kodla doğrulanır.
9. **Avukat paketi** (`docs/AVUKAT_PAKETI.md`): gelen metinler `app/legal/page.tsx`'e.

## 3. Kullanıcının verdiği kararlar (kronolojik, 6–7 Ekim 2026)

| Konu | Karar |
|---|---|
| Vergi levhası | Markalar için otomatik vergi levhası doğrulayıcı ilk öncelikti. Uygulandı: VKN/TCKN checksum, levha yerelde ayrıştırılıyor, admin inceleme ekranı var. **Dış yapay zekâ yok** (Gemini ücretsiz katmanı veriyi eğitimde kullanıyor; reddedildi). Otomatik onay **kapalı** (`TAX_AUTO_APPROVE`). |
| Influencer/UGC doğrulama | Kayıt aşamasında hesabı doğrulatmak (bio kodu) zorunlu. Uygulandı. |
| Mavi tik | Yeni kural: Spotlight × performans × güven eşiği (`lib/badges/blue-tick-rules.ts`). Saatlik görev yeniden değerlendiriyor. |
| Çoklu API anahtarı | Apify (ve anahtar sağlığı için Gemini; Gemini 10 Ekim'de kaldırıldı) çoklu anahtar havuzu kuruldu. Biten anahtarın yerine otomatik olarak diğeri geçiyor. Takip ekranı `/admin/api-keys`. Her saat kontrol edilip sorun varsa admin'e özet e-posta gidiyor. |
| Resend | Vercel'e eklendi. Günlük 100 / aylık 3000 e-posta sınırı "riskli" kategorisinde (8.4-S1). Durumu admin panelinde izleniyor. `EMAIL_FROM` gönderici adresidir (ör. `Influmatch <dogrulama@influmatch.net>`). Resend'de influmatch.net alan adı doğrulanmış olmalı, yoksa e-postalar yalnızca hesap sahibine gider. Kayıt e-postaları gidiyor (kullanıcı onayladı). |
| Kurumsal e-posta | Şirketler için sarı tik almak, şirket alan adıyla uyumlu bir e-postayı kodla doğrulamaya bağlı. Kayıt e-postası farklı olabilir. Uygulandı. |
| Sistem haritası | Tüm sistem numaralı haritaya döküldü (`docs/SYSTEM_MAP.md`). Takip panosu artifact'ta (CLAUDE.md'de link). |
| RocketAPI anahtarı | Repodan silindi. Anahtar rocketapi.io'ya ait ve git geçmişinde duruyor. Kullanıcı hesabı nereden aldığını hatırlamıyor. Uygulama artık kullanmıyor. 2026-10-15: kullanıcı kararıyla yok sayıldı (8.7-S1). |
| Supabase ayarları | Passkeys açıldı. "Leaked password protection" ayarı Free planda görünmüyor, büyük ihtimalle Pro özelliği. Pro'ya geçilince açılacak. |
| Doğrudan mesaj (5.1-S1) | "Şimdilik kalsın, mantığını birlikte oturturuz." Bekliyor. |
| Profiller | **Giriş yapmadan görünmesin** (kesin). Site haritasında yok, robots engelliyor. |
| Arama motorları | Profiller indekslenmesin (yukarıdaki karar). |
| Bildirimler (5.4) | "Sayfaların yapısı değişirse yönlendirme uçları da değişir." Web düzenlemesi bitene kadar ertelendi. |
| Inflist | Ayrı bir proje değil, favoriler sayfasındaki adlandırılmış listeler. **Favorilerle aynı sayfada** kalacak (yapıldı). Şimdilik ücretsiz; ileride Spotlight'a dahil edilecek (3.13-N5). |
| Kodla doğrulayanlar (3.13) | OAuth yerine kodla doğrulayanların bazı verileri çekilemiyor; bu hesaplar dezavantajlı olmalı. Ücret ödemeyen markalar yalnızca kodla doğrulanmış hesaplara ulaşmalı ve tüm listeyi görmemeli. Sistem ihtiyaca göre belli oranda profil önermeli. **Tasarım/karar bekliyor**, kod yok. |
| Gönderisi olmayan hesaplar | İleride doğrulamada kabul edilmeyecek (3.13-N6). 10 Ekim'de uygulandı. |
| Drive yapısı | Görsel/dosya maliyeti için Drive benzeri depolama kurulacak (8.9-N1). Not alındı, iş başlamadı. |
| `@testermobilapp` | Mobil testleri için tutulan marka hesabı; silinmeyecek. |
| Mobil | Dondurma kararı (2026-10-07). Web bitince hatırlatılacak. PR #22'deki mobil düzeltmeler bir sonraki mobil sürümle çıkar. |
| Canlı DB | Risksiz düzeltmeleri Claude doğrudan uygular. Riskliler en sonda sırasıyla toplu SQL olarak verilir. Daha önce yapılan üç canlı değişiklik (shortlisted/paused CHECK'leri, favoriler tekil indeksi) kalıyor. |
| @supabase/ssr | Geçiş önerisi kabul edildi; yapıldı (PR #27). Giriş sorunsuz. |
| Test | Liste bitince toplu test. Ara testler istenmiyor. |
| Yetki (8 Ekim) | "Bana sormadan düzenleyebileceğin her şeyi düzenle, en iyi haliyle; parça parça yapabilirsin. Bana yalnızca soracağın işler kalsın." Ardından strateji konuşulacak. |
| Milyon Kulübü (8 Ekim) | Doğrulanmış hesapta 1 milyon+ takipçi. Uygulandı (saatlik görev). |
| Profil görüntülenme (8 Ekim) | Sayı kaydedilsin; yalnızca Spotlight sahibi influencer/UGC görür. Uygulandı. |
| Rozet eşikleri (8 Ekim) | Kabul: Hızlı Dönüş (mesaj yanıtı ort. < 2 saat), Jet Onay (başvuruya ort. ≤ 24 saat), Marka Elçisi (aynı markayla ≥ 3 kabul edilmiş iş), Elit Bütçe (≥ 50.000 TL). Trend Belirleyici, Dönüşüm Sihirbazı, Global, İletişim Uzmanı, Sadık Partner "yakında" kalır. |
| 5 Yıldız (8 Ekim) | İleriki bir güncellemede gelecek; **şimdilik dokunma**. |
| Doğru olmayan arayüz iddiaları + KVKK (8 Ekim) | Kuyruğun **en sonuna**. "Ne kaldı" sorulduğunda hatırlat (bölüm 8). |
| Bildirimler (9 Ekim) | Site içi + önemli olaylarda e-posta; mesaj e-postası saatte bir özet; kullanıcı tercihleri uygulanır. |
| Doğrudan mesaj (9 Ekim) | Açılmayacak; teklifsiz sohbet yolları kaldırılır. |
| Eski sarı tikler (9 Ekim) | Kurala uymayanınki geri alınır, markaya bildirim gider (33 markanın hiçbirinde kurumsal e-posta doğrulaması yoktu). |
| Beklet (9 Ekim) | Davranış aynı, buton "Markayla görüş". |
| Ücretsiz marka kotası (9 Ekim) | Şimdilik açık; yalnızca sayfalama. **10 Ekim (3. tur) kararıyla değişti:** keşif çarkı + teklif/ilan sınırları satış başlayınca açılır; altyapı kapalı bayrakla hazır (3.17). |
| Resend (9 Ekim) | Ücretsiz planda kal; doğrulama e-postaları öncelikli, %80 kotada bildirim e-postaları durur. |
| Mobil (9 Ekim) | Bu kararlar uygulanınca başlanır. |
| OAuth (10 Ekim) | Mobil uygulama mağazada yayınlandıktan **sonra** açılacak (2.3-S2/S3/S4, 3.13 kod/OAuth ayrımı). |
| 5 Yıldız (10 Ekim) | Mağaza yayınından sonra. |
| Okundu bilgisi (10 Ekim) | `room_reads` tablosuna taşındı; eski metadata anahtarlarının silinmesi sonra (5.3-S3). |
| Mobil yazımlar (10 Ekim) | Profil, destek, geri bildirim, bildirim okundu web sunucu uçlarına taşındı. |
| Kategori eşlemesi (10 Ekim) | Listeler değişmez; marka sektörü → influencer kategorileri eşlemesi (`lib/discovery/category-map.ts`). |
| Gemini (10 Ekim) | Tamamen kaldırıldı (havuz yalnızca Apify). |
| Gönderisiz hesaplar (10 Ekim) | Yeni doğrulamada reddediliyor (3.13-N6); doğrulanmış hesaplar kalır. |
| Çerez banner'ı (10 Ekim) | "Şimdi ekle." Yalnızca web; zorunlu / tümü seçimi, 12 ay çerez. Metin avukata gösterilecek. |
| Çevrimiçi / son görülme (8 Ekim) | Admin panelinde her kullanıcı için. Uygulandı (dakikalık sinyal + son giriş zamanı). |
| Takvim (15 Ekim) | Cloudflare, bireysel Apple/Google geliştirici hesapları, `eas init` + FCM: **5 Kasım**. Resend ücretli plan: **5 Aralık**. |
| 0₺ kampanyası (15 Ekim) | Herkese (mevcut + yeni) Spotlight Pro; POS açılınca biter, 7 gün önce hatırlatma; geçenlere ilk ay %50 indirim. Ayrıntı `docs/ROADMAP.md`. |
| Akademi fiyatı (15 Ekim) | 1.490 ₺ tek seferlik; 25 yaş altı üniversite öğrencisi yarı fiyat, öğrenci belgesi yükleme + admin onayı. |
| Ekip hesabı (15 Ekim) | Satış başladıktan sonra. |
| Akademi (16 Ekim) | POS açıldıktan sonra (Ocak ötesi). Kasım işi R2 + toplu test düzeltmeleri. |
| Aracı platform (16 Ekim) | Influmatch yalnızca aracı; ödeme taraflar arasında. Emanet ödeme/yaptırım yok; sorumluluk sınırı kullanıcı sözleşmesinde (avukat). |
| "Kampanyalar" (16 Ekim) | Marka menüsünde bu adla kalır (REDESIGN terim istisnası). |
| 0₺ döneminde Spotlight (16 Ekim) | Liyakatli listeleme; mavi tik için ek şart; Kurucu Üye rozeti 0₺ öncesi gelenlere; admin görevleri fikri. Ayrıntı `docs/ROADMAP.md`, onay bekliyor. |
| Test (16 Ekim) | Claude otomatik testleri yazar ve çalıştırır; manuel toplu testi kullanıcı yapar. |
| Kararlar (26 Ekim) | Kurucu Üye rozeti: 0₺ öncesi doğrulanan herkese (influencer, UGC, marka), kalıcı. Mobil sohbette görsel: evet. Fiyat kartı satıştan sonra da bütün doğrulanmış markalara açık. Supabase Frankfurt taşıması Kasım'da (`docs/REGION_MOVE.md`). |
| Görevler (18 Ekim) | Ödül yalnızca satış sonrası Spotlight süresi + indirim kodu; 4 influencer + 2 marka görevi, kişi başı bir kez, admin onaylı. 0₺ döneminde mavi tik = mevcut şartlar + tanıtım görevi + 1 tamamlanan iş. Tablo `docs/ROADMAP.md`. 19 Ekim'de kodlandı (SYSTEM_MAP 3.21); SQL `20261018000010_tasks_module.sql` kullanıcı çalıştırır. Görevler KAPALI gelir, admin `/admin/tasks`'tan açar. |

## 4. Karar bekleyenler

Hepsi 2026-10-09'da karara bağlandı (bölüm 3 ve CLAUDE.md kural 6). Kuyruğun en sonundakiler bölüm 8'de.

## 5. PR geçmişi (hepsi main'e birleşti)

| PR | Başlık |
|---|---|
| #1 | Install Vercel Speed Insights |
| #2 | Security hardening: privilege escalation, verification bypass, private data exposure |
| #3 | Verification hardening, API key pool, corporate email and live-data fixes |
| #4 | Fix dashboard crash for admin accounts after login |
| #5 | Defer broken accounts instead of stalling the stats refresh queue |
| #6 | Fix advert editing, brand social links, stats page, trust card, similar profiles |
| #7 | Web password reset, all-or-nothing account deletion, admin message removal |
| #8 | Unread badges, advert application rules, upload paths, dead links |
| #9 | Instagram verification fallback, sitemap without profiles |
| #10 | Server-side Spotlight checks, signup role and rate-limit fixes |
| #11 | Lists on the favorites page (free), Spotlight upsell, parallel stats refresh |
| #12 | Fix password reset on www, faster Instagram verification |
| #13 | Inbox query limits, verified account code regeneration, TikTok history, onboarding draft |
| #14 | Restrict image hosts, cache optimized images, remove dead code and unused deps |
| #15 | Normalize TikTok usernames before scraping |
| #16 | Harden server functions and RPCs, fix welcome message and admin redirect |
| #17 | Central brand verification lock, locked verified social links, chosen badges |
| #18 | Discovery requires a verified account, per-application chat rooms |
| #19 | Storage limits, chat attachment checks, verification card refresh |
| #20 | Open feedback and support attachments with signed URLs |
| #21 | Fix dashboard/onboarding loop, chat reloads and username check |
| #22 | Fix mobile data writes and close unfinished OAuth entry points |
| #23 | RLS for applications, advert policy cleanup, safe chat images, real TikTok engagement |
| #24 | Consistent trust score, safer favorites, shortlist fix, schema drift sync |
| #25 | Admin feedback role, function execute hardening, avatar policy cleanup plan |
| #26 | Idempotent migrations, email confirmation, FK indexes, small public-facing fixes |
| #27 | Move from auth-helpers-nextjs to @supabase/ssr without logging anyone out |
| #28 | Realtime for UI tables, external call timeouts, dead code removal |
| #29 | Clear a batch of small issues from the system map |
| #30 | Web fixes: delete re-auth, list validation, avatar URL check, realtime cleanup |
| #31–#36 | Web fix batches (badges, presence, profile views, cleanup, schema baseline) |
| #37–#40 | 2026-10-09 decisions: notifications, offer "Markayla görüş", yellow ticks, paging, offer payment type, cron budget |
| #41 | Mobile part 1: offers, shared messaging, influencer detail |
| #42 | Mobile part 2: adverts and applications |
| #43 | Mobile part 3: brand and creator verification |
| #44 | Mobile part 4: push notifications |
| #45 | Mobile part 5: fake screens, password reset, creator type |
| #46 | Mobile part 6: database hardening |

Canlı şemanın temeli `supabase/migrations/20261009000000_schema_baseline.sql`; önceki migration'lar `supabase/migrations/_archive/` altında; ne zaman, nasıl uygulandıkları SYSTEM_MAP 11.3'te.
Saatlik görev Supabase pg_cron ile çalışıyor. `supabase/cron/hourly_jobs.sql` repoda yer tutucuyla duruyor; gerçek secret yalnızca Supabase'de.

## 6. Açık maddeler (SYSTEM_MAP'ten, 2026-10-09)

Ayrıntı için haritadaki satıra bak. Bunların hiçbiri kendi başına yapılacak kod işi değil.

| ID | Seviye | Durum |
|---|---|---|
| 8.7-S1 | KRİTİK | Dosya silindi; 2026-10-15 kullanıcı kararıyla yok sayıldı. |
| 2.3-S2, 2.3-S3, 2.3-S4 | YÜKSEK/ORTA/DÜŞÜK | OAuth kapalı; mağaza yayınından sonra açılacak. |
| 10.3-S23, 5.3-S3, 6.7-S2, 3.10-S1, 1.12-S2 | — | 2026-10-10'da yapıldı (3.10-S1 politikası canlıda). |
| 2.9-S1, 3.5-S2, 5.3-S2, 6.7-S1, 3.13-N6, 9.1-S2, 9.1-S3 | — | 2026-10-10'da yapıldı. |

## 7. Teknik notlar (tekrar keşfetmemek için)

- **Otomatik testler (2026-10-16):** `npm test` (vitest, `tests/`), `npm run typecheck`, `npm run lint:check`. GitHub Actions `CI` her PR'da üçünü çalıştırır. Testler saf iş kurallarını (`lib/*-shared.ts`, vergi no, kurumsal e-posta, mavi tik, keşif filtreleri, ilan alarmı, platform ayarları) ve **web ↔ mobil sabit eşitliğini** (`tests/mobile-parity.test.ts`) denetler; web'de bir sabit değişince mobil kopyası da değişmezse CI kırılır. Yeni saf kural ekleyen oturum testini de ekler.

- **Supabase:**
  - MCP `execute_sql` çoklu ifadede yalnızca son sonucu döndürür.
  - `storage.objects` üzerinde politika oluşturma, silme ve yeniden adlandırma yetkisi yok ("must be owner"). ALTER POLICY ... WITH CHECK/USING ise çalışıyor.
  - DROP POLICY gerekirse kullanıcıya SQL olarak ver.
- **Realtime yayını:**
  - Yayındaki tablolar: messages, offers, advert_applications, rooms, dismissed_offers, notifications, support_tickets, message_reports, user_badges, collaborations,
    collaboration_agreements, collaboration_deliverables, collaboration_payments.
  - `users` bilerek dışarıda (gizli kolonlar var).
- **`users` gizli kolonları:** tax_id gibi kolonlar istemci rolüne okunamaz. Bu yüzden onboarding upsert yerine ayrı update/insert yapıyor. Gizli alanları sunucu, admin istemcisiyle yazar.
- **Okunmamış mesaj sayısı:** `components/dashboard/useUnreadMessageCount.ts` içinde tek kanaldan izleniyor. Okundu bilgisi `room_reads`
  tablosunda (`lib/messaging/room-reads.ts`; `markRoomsRead` tarayıcıda `influmatch:room-read` olayı yayınlar, sayaç onunla yenilenir).
- **Arka plan işi (2026-10-15):** Next 14'te `after()` yok; `lib/platform/background.ts` `runInBackground` Vercel istek bağlamının `waitUntil`'ini kullanır
  (bağlam yoksa bekler). İş kendi süre bütçesiyle sınırlı olmalı (Hobby). İlk kullanım: anlık ilan alarmı.
- **`advert_applications` yazma yetkisi (2026-10-15):** istemci yalnızca `status` güncelleyebilir (kolon yetkisi); yeni kolonu istemci güncelleyecekse ayrıca GRANT gerekir.
  Ekleme tablo düzeyinde (RLS: yalnızca onaylı influencer, açık ilan).
- **İlan kategorisi:** `advert_projects.category` influencer kategori anahtarı ya da `general`; gösterim `advertCategoryLabel` (web `utils/categories.ts`, mobil
  `constants/categories.js`, ikisi aynı tutulur).
- **Dış çağrılar:** `lib/platform/api-keys.ts` `fetchExternal` 50 sn zaman aşımıyla çalışıyor. Apify çağrıları `?timeout=45`, Resend 15 sn.
- **Apify aktörleri ve maliyet:** profil istatistiği `apify~instagram-profile-scraper` (yedek `apify~instagram-scraper`) ve `clockworks~tiktok-profile-scraper`;
  sonuç raporu (3.20) gönderi ölçümü `apify~instagram-scraper` (`directUrls` + `resultsType: details`) ve `clockworks~tiktok-scraper` (`postURLs`). İkisi de sonuç
  başına ücretli (Apify mağaza fiyatı, kabaca 1000 sonuç başına 2–4 $ civarı; kesin fiyat Apify panelinde): bir teslimat 3 otomatik ölçüm + en fazla 6 saatte bir elle
  ölçüm. Saatlik görevde ölçüm tek koşu (en fazla 10 gönderi, tek platform) ve istatistik yenilemesiyle paralel başlar; eşzamanlı koşu 3 → en fazla 4 (3.20-S3).
  Kullanım `/admin/api-keys` kredi satırlarından izlenir.
- **Hesap silme:** `lib/account/account-deletion.ts` `deleteAccountCompletely` storage dosyalarını da siliyor. Kullanıcıdan şifre tekrar isteniyor.
- **Avatar/logo adresi:** sunucuda `lib/profile/avatar-url.ts` ile doğrulanıyor. Yalnızca `avatars/{uid}/` altındaki ya da zaten kayıtlı olan adres kabul ediliyor.
- **Ortak sunucu kodu deseni:** `lib/offers/offers.ts`, `lib/messaging/messages.ts`, `lib/adverts/adverts.ts`, `lib/verification/brand-verification.ts` fonksiyonları
  `(supabase, userId, ...)` alır. Web server action'ları çerez istemcisiyle, mobil `/api/mobile/*` uçları `getBearerContext(request)`
  (RLS'li, mobil JWT) ile aynı fonksiyonu çağırır. Mobil tarafta `mobile-app/lib/api.js` `apiRequest(path, {method, body})`.
  Başka kullanıcıların profil satırları istemci oturumuyla okunmaz (3.17-S2): `lib/profile/profile-reads.ts` (`profileReader`, `listDiscoverProfiles`,
  `getProfileForViewer`, `getAdvertOwnerCards`, `isUsernameTaken`). İstemcide yalnızca kendi satırı + ilişkili taraflar (`my_related_user_ids`) okunur.
  Aynı desende: `lib/collaborations/collaborations.ts` ve `lib/collaborations/collaboration-workspace.ts` (yazımlar service role, taraf kontrolü kodda), `lib/offers/offer-templates.ts`, `lib/adverts/advert-alerts.ts`, `lib/profile/rate-card.ts`, `lib/profile/profile-update.ts`, `lib/discovery/showcase.ts`, `lib/moderation/support.ts`, `lib/moderation/feedback.ts`, `lib/notifications/notification-reads.ts`, `lib/messaging/room-reads.ts`, `lib/account/onboarding.ts`.
- **Platform ayarları / bayraklar:** `platform_settings` (anahtar/değer) yalnızca service role; okuma `lib/platform/platform-settings.ts` (hata olursa
  varsayılan = bayrak kapalı). Sınır kuralı iki yerde: `lib/discovery/brand-limits.ts` ve DB `brand_limit_for()` + tetikleyiciler; ikisi birlikte değişir.
  Tetikleyici `CREATE OR REPLACE TRIGGER` ile (DROP gerekmez).
- **Vergi levhası yükleme:** istemci kovaya doğrudan yüklemez; `createTaxUploadUrlAs` imzalı adres verir (`uploadToSignedUrl`).
  Mobil kategori listesi `mobile-app/constants/categories.js` web `utils/categories.ts` ile aynı tutulmalı.
- **`users` güncelleme koruması:** `users_before_update_guard` tetikleyicisi istemci güncellemesinde yalnızca beyaz listedeki
  kolonları geçirir (rol, onay, spotlight vb. sessizce düşer); onaylı markanın yasal bilgisi değişirse onay düşer.
- **`offers` güncelleme koruması (2026-10-14):** istemciye yalnızca `UPDATE (status)` yetkisi var; `secure_offers_final` içerik/kimlik/tarih kolonlarını dondurur,
  durumu yalnızca alıcı influencer bekleyen teklifte `accepted`/`rejected` yapar. Geri çekme, düzenleme ve süre dolumu service role ile (`lib/offers/offers.ts`).
  Teklife yeni kolon eklenirse istemci yazmayacaksa ek yetki gerekmez.
- **Kapalı sohbet odası (2026-10-14):** `rooms.closed_at` doluysa oda salt okunur; yalnızca sunucu (service role) kapatır ve `messages.is_system = true`
  sistem mesajı yazar. İstemci oturumunun yazdığı mesajda `is_system` tetikleyiciyle false'a çevrilir. Yeni kapanma nedeni eklenirse
  `rooms_closed_reason_check`, `lib/messaging/room-close.ts` `ROOM_CLOSED_TEXT` ve mobil `MessagesScreen.js` metni birlikte değişir.
- **Kampanyalar (3.19):** `campaigns` istemciye yalnızca sahibine SELECT; brief davetliye yalnızca `lib/campaigns/campaigns.ts` (`briefsForOffers`,
  `campaignBriefForCollaboration`) üzerinden, çağıran tarafın teklif / iş birliği tarafı olduğu RLS'li okumayla doğrulandıktan sonra. `offers.campaign_id` /
  `advert_projects.campaign_id` yazımlarını `enforce_campaign_owner` tetikleyicisi denetler. `createOfferAs` kota hatasında `code: 'quota'` döner (toplu davet bununla durur).
- **Müsaitlik (3.19):** `users.availability_*` kolonları `users_before_update_guard` beyaz listesinde **değil**; istemci yazımı sessizce düşer, yazım `lib/profile/availability.ts`
  (service role). Kolon SELECT yetkisi sahibine verildi; diğer profiller `lib/profile/profile-reads.ts` kart alanlarıyla (`availabilityOf`).
- **Ret kararları ve itiraz (2026-10-26):** kullanıcıyı etkileyen her yeni admin reddi `parseDecisionReason` + `recordDecision` (`lib/moderation/moderation.ts`) kullanmalı;
  yeni tür eklenirse `ModerationSubjectType`, DB `subject_type` CHECK'i, `currentDecisionIds` ve `revertDecision` birlikte değişir. Tablolar istemcilere kapalı.
- **Yeni tablo güvenliği:** Supabase varsayılan yetkileri yeni tabloda anon/authenticated'a tüm yetkileri verir ve RLS kapalı doğar.
  `CREATE TABLE` ile `ENABLE ROW LEVEL SECURITY` + `REVOKE` aynı `execute_sql` çağrısında olmalı (2026-10-10'da çağrı zaman aşımına
  uğrayınca `collaborations` birkaç dakika RLS'siz kaldı; içinde veri yokken kapatıldı). `REVOKE ALL` izin sisteminde reddedilebiliyor;
  `REVOKE INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER` + `REVOKE SELECT ... FROM anon` çalışıyor.
- **MCP'de DROP POLICY:** `execute_sql` içinde `DROP POLICY IF EXISTS` olan çağrı onay bekleyip 60 sn'de zaman aşımına uğruyor ve hiçbir şey
  uygulanmıyor (2026-10-10, iki kez). Canlıda yeni tabloya politika eklerken DROP yazma; migration dosyasında `IF NOT EXISTS (pg_policies)` kontrollü DO bloğu kullan.
- **Canlıya DDL:** 2026-10-10'da `apply_migration` zaman aşımına uğradı, `execute_sql` ile parça parça uygulandı. Daha önce `apply_migration` izin sisteminde engelliydi; SQL `supabase/manual/` altına yazılır, kullanıcı SQL Editor'de
  çalıştırır. SQL Editor uyumu: fonksiyonlarda DECLARE yok, yorumlarda kesme işareti ve soru işareti yok.
- **git push:** düz push sessizce asılı kalabiliyor; `GIT_TERMINAL_PROMPT=0 GCM_INTERACTIVE=never git -c credential.helper=
  -c "credential.helper=!gh auth git-credential" push ...`, sonra `git ls-remote` ile doğrula. Repoda GitHub auto-merge kapalı;
  önizleme yeşilse `gh pr merge <n> --merge`.
- **Mobil sözdizimi kontrolü:** `npx tsc --noEmit --allowJs --checkJs false --jsx preserve --noResolve --skipLibCheck <dosyalar>`
  (mobile-app içinde; node_modules kurulu değil).
- **İş birliği SQL fonksiyonları (2026-10-15):** `reopen_collaboration`, `save_collaboration_agreement`, `create_discovery_spin` yalnızca service role.
  Kod fonksiyon yok hatasında (`PGRST202`) eski sıralı yola düşer. Gövdesinde DELETE olan fonksiyon MCP `execute_sql`/`apply_migration` ile onay beklerken
  zaman aşımına uğruyor; bu tür SQL `supabase/manual/` dosyasıyla kullanıcıya verilir. Rollback'li denemeyi DO bloğu sonunda `RAISE EXCEPTION` ile yap
  (DELETE içeren deneme de onay bekler).
- **Mobil tarih seçici:** `mobile-app/components/ui/DateField.js` (yerel paket yok, değer YYYY-AA-GG). Yeni tarih alanları bunu kullanır.
- **Kurucu Üye rozeti (2026-10-26):** `founder-member` iki rolün kataloğunda aynı nesne (`app/badges/data.ts`, `mobile-app/constants/badges.js`).
  `lib/badges/founder-badge.ts` hiçbir zaman rozet silmez; yeni bir "kurala bağlı rozet" eşitleyicisi (`lib/badges/badge-sync.ts`) bu rozete uygulanmamalı (geri alırdı).
- **Sohbet görseli (2026-10-26):** görsel mesaj `![image](<NEXT_PUBLIC_SUPABASE_URL>/storage/v1/object/public/chat-attachments/{oda}/{gönderen}/{dosya})`;
  `sendMessageAs` yolun aynı oda + gönderen klasöründe olmasını şart koşar. Web doğrudan yükler (storage RLS), mobil imzalı adresle (`lib/messaging/chat-upload.ts`).
  Supabase adresi değişirse (bölge taşıma) eski mesajlardaki adresler SQL ile çevrilir (`docs/REGION_MOVE.md` bölüm 6).
- **Ödemeler (2026-11-23):** `users.spotlight_*` alanlarını doğrudan yazma; `grantSubscription` / `endFreeSubscriptions` / `syncUserSpotlight` (`lib/payments/subscriptions.ts`)
  kullan (tablo yoksa bu fonksiyonlar `missingTable` döner, eski yol yedek). iyzico HTTP yalnızca `lib/payments/iyzico.ts`'te; tutar istemciden alınmaz; webhook / tarayıcı
  dönüşüne güvenilmez, abonelik API'den okunur. Fiyat değişirse `lib/spotlight/spotlight-plans.ts` (gösterim + `SPOTLIGHT_PLAN_AMOUNTS`) + mobil kopya + `scripts/iyzico-sync-plans.mjs`
  (iyzico planı fiyatı değiştirilemez; yeni plan). Mağaza ürün kimlikleri web `STORE_PRODUCT_IDS` = mobil `constants/iap.js` (parite testi).
- **Build:** `next build` için `NEXT_PUBLIC_SUPABASE_URL` ve `NEXT_PUBLIC_SUPABASE_ANON_KEY` gerekli. Route sildikten sonra `rm -rf .next/types` çalıştır.

## 8. Kuyruğun en sonu (kullanıcı kararı — "ne kaldı" sorulunca hatırlat)

- 2026-10-10'da karara bağlanıp yapılanlar: yapay zekâ iddiaları kaldırıldı (2.9-S1, 3.5-S2 metni), ortak logoları →
  "Desteklenen Platformlar" (9.1-S2), sabit rakamlar kaldırıldı (9.1-S3), yasal metin tek kaynak (1.7-S1), ajans sayfası
  kaldırıldı (4.3-S3).
- 2026-10-26: KVKK teknik envanteri çıkarıldı (`docs/KVKK.md`); avukata gidecek kesin liste bölüm 3 ve 5'te, sahibin işleri bölüm 6'da.
- Bekleyen: KVKK / kullanıcı sözleşmesi / açık rıza metinlerinin ve **çerez banner'ı metninin** (`components/consent/CookieConsent.tsx`) hukuki içeriği **avukattan gelecek**; gelince
  `app/legal/page.tsx`'e yerleştirilir (Claude kendisi hukuki metin yazmaz).
- 5 Yıldız rozeti (puanlama sistemi) mağaza yayınından sonra (karar 2026-10-10).
- Ertelenenler: Drive yapısı (8.9-N1, "sonra"), kodla doğrulayanlara sınır (3.13-N2, OAuth açılınca), ücretsiz marka kotası
  (3.13-N3; N4 keşif çarkıyla yapıldı, bayrak satış başlayınca açılır, 3.17).
