# KVKK teknik envanteri (2026-10-26)

> **Bu belge hukuki görüş değildir.** Kodun ve veritabanı şemasının okunmasıyla çıkarılmış teknik bir envanterdir: sistem hangi
> kişisel veriyi nerede tutuyor, kime gönderiyor, hangi hakları teknik olarak karşılıyor. Yasal metinleri (aydınlatma, açık rıza,
> çerez politikası, kullanıcı sözleşmesi) **avukat yazar**; Claude yasal metin yazmaz, değiştirmez (CLAUDE.md, tek kaynak `app/legal/page.tsx`).
> Numaralı maddeler `docs/SYSTEM_MAP.md` bölüm 14'te. Canlı veritabanına bu oturumda erişilemedi (Supabase bağlantısı yetkisiz);
> şema bilgisi `supabase/migrations/` dosyalarından.

İlgili mevzuat (kontrol listesi için anıldı): 6698 sayılı KVKK; Aydınlatma Yükümlülüğünün Yerine Getirilmesinde Uyulacak Usul ve Esaslar
Hakkında Tebliğ; Veri Sorumlusuna Başvuru Usul ve Esasları Hakkında Tebliğ; VERBİS (Veri Sorumluları Sicili) Yönetmeliği; KVKK md. 9
(yurt dışına aktarım, 2024 değişikliği: yeterlilik kararı / standart sözleşme + Kurul'a bildirim / bağlayıcı şirket kuralları);
Kişisel Verilerin Silinmesi, Yok Edilmesi veya Anonim Hale Getirilmesi Hakkında Yönetmelik (saklama ve imha politikası);
KVKK Çerez Uygulamaları Hakkında Rehber; 6563 sayılı Elektronik Ticaretin Düzenlenmesi Hakkında Kanun ve Ticari İletişim ve Ticari
Elektronik İletiler Hakkında Yönetmelik (İYS); 5651 sayılı Kanun (yer sağlayıcı trafik bilgisi).

---

## 1. Neler var

### 1.1 Hangi veriyi nerede tutuyoruz

| Veri | Nerede | Kim okuyabilir |
|---|---|---|
| Hesap: e-posta, şifre (hash), son giriş, kayıt metadata'sı (rol, ad, davet kodu, onaylanan metin sürümü) | Supabase Auth (`auth.users`) | Kullanıcı kendisi; sunucu (service role) |
| Profil: ad / marka adı, kullanıcı adı, avatar, biyografi, şehir, kategori, sosyal bağlantılar, rozetler, müsaitlik, Spotlight planı | `public.users` | Giriş yapmış herkes (herkese açık kolonlar); giriş yapmamış ziyaretçi okuyamaz (kural 2) |
| Gizli profil alanları: e-posta kopyası, vergi no (VKN **veya şahıs şirketinde TCKN**), vergi dairesi/il, ticari unvan, kurumsal e-posta, admin notu, push token, e-posta tercihleri | `public.users` (kolon yetkisiyle istemcilere kapalı) | Sahibi kendi satırının bir kısmını; sunucu; admin |
| Vergi levhası dosyası + ondan okunan bilgiler | Storage `tax-documents/{uid}/` (gizli) + `tax_verifications` | Sahibi (2026-12-07'den beri kendi belgesini de açabilir, günlüklü); admin 10 dk imzalı bağlantıyla. Süresiz saklanır (sahip kararı), hesap silmede silinir. Dosya **yerelde** ayrıştırılır, dış servise gitmez (kural 1) |
| Kurumsal e-posta doğrulama kodu | `corporate_email_verifications` (yalnızca hash) | Yalnızca sunucu |
| Sosyal hesaplar (kullanıcı adı, platform kimliği, takipçi, etkileşim, özet istatistik) + geçmiş | `social_accounts`, `social_account_history` | Giriş yapmış kullanıcılar (doğrulanmış hesap kartı); yazım yalnızca sunucu |
| Teklifler, ilanlar, başvurular (ön yazı, yanıtlar), iş birlikleri, anlaşma özeti, teslimatlar, ödeme teyidi, kampanyalar, gönderi ölçümleri | ilgili tablolar | Yalnızca taraflar + admin (RLS); kabul edilen teklifte karşı tarafın **hesap e-postası** açılır (`get_offer_contact_email`) |
| Mesajlar ve sohbet görselleri | `messages`, `rooms`, Storage `chat-attachments/{oda}/{uid}/` (gizli, imzalı bağlantı) | Odanın iki tarafı; şikâyet edilen mesajı admin |
| Destek talepleri, geri bildirimler ve ekleri | `support_tickets`, `feedback_submissions`, Storage `feedback-images` (gizli) | Sahibi + admin |
| Şikâyetler, engellemeler | `message_reports` (şikâyet edilen mesajın kopyası dahil), `user_blocks` | Bildiren + admin / engelleyen |
| Bildirimler | `notifications` | Sahibi |
| Görev kanıtları (story ekran görüntüsü), davet kodları | Storage `task-proofs/{uid}/` (gizli), `task_submissions`, `invite_codes`, `user_invites` | Sunucu + admin |
| Davranış verisi: son görülme, profil görüntüleme (kim kimi, günde bir), ilan görüntüleme olayları, okundu bilgisi | `user_activity`, `profile_views`, `analytics_events`, `room_reads` | Sunucu; profil sahibi yalnızca sayı görür |
| Push token (cihaz) | `users.push_token` | Yalnızca sunucu |
| Rıza kayıtları (yeni) | `consent_records` | Yalnızca sunucu |
| Hassas erişim günlüğü (yeni) | `privacy_audit_log` (2026-11-23: iş birliği kaydı indirme ve kanıt dosyası açma da yazılır) | Yalnızca sunucu |
| Güvenli iş birliği (2026-11-23, SYSTEM_MAP 15): marka taahhüdü (sürüm + zaman), ödeme vadesi, hatırlatma günlüğü, ödeme / teslim anlaşmazlıkları (notlar, yanıt, karar), hesap kısıtları | `collaboration_commitments`, `collaboration_agreements.payment_due_date`, `collaboration_reminders`, `collaboration_disputes`, `account_holds` | Taraflar sunucu üzerinden kendi kayıtlarını; admin. İstemcilere kapalı (taahhüt yalnızca sahibine) |
| Ödeme dekontu / teslim kanıtı (banka adı, tutar, hesap sahibi gibi bilgiler içerebilir) | Storage `payment-proofs/{uid}/{anlaşmazlık}/` (gizli) | Anlaşmazlığın iki tarafı ve admin, 10 dk imzalı bağlantı; her açılış günlükte. Hesap silmede silinir |
| Influcash (2026-11-23, SYSTEM_MAP 16): puan hareketleri (neden, referans, admin notu), bakiye, harcamalar, alınan kodlar | `influcash_ledger`, `influcash_balances`, `influcash_redemptions`, `task_rewards` (kaynak influcash) | Kullanıcı kendi hareket / bakiyesini; admin. "Verilerimi indir"e henüz eklenmedi (16.2-N3) |
| Telefon numarası (2026-11-24; zorunlu, acil durumda platformun ulaşması için) ve pazarlama (SMS / arama) izni | `user_contacts` (istemcilere tamamen kapalı), izin geçmişi `consent_records` `marketing_sms` | Kullanıcı kendisi (sunucu üzerinden); admin "Telefonu göster" ile, her görüntüleme `privacy_audit_log` `contact_view`. Diğer kullanıcılar göremez. "Verilerimi indir"de var, hesap silmede silinir. Hiçbir dış servise gitmez |
| Barter teslimat adresi (2026-11-24): alıcı adı, telefon, açık adres, ilçe, il, posta kodu, not | `collaboration_shipping` (istemcilere kapalı) | Influencer kendisi; marka yalnızca anlaşma özeti iki tarafça onaylandıktan sonra, iş birliği aktifken ve ürünü "gönderildi" işaretleyene kadar (2026-12-07); admin arayüzünde gösterilmiyor. "Verilerimi indir"de var, hesap / iş birliği silinince silinir. Aydınlatma metnine eklenmeli (avukat) |
| Sohbet görselleri ve teslimat dosyaları (R2, 2026-11-24) | Cloudflare R2 (gizli kova; `chat/`, `deliverables/`) | Yalnızca taraflar, kısa ömürlü imzalı bağlantı; hesap silmede silinir. Cloudflare işleyen; aktarım dayanağı avukata (bölüm 5 madde 4). **2026-12-07: yeni yükleme durdu** (`R2_UPLOADS_PAUSED`), sohbet görseli Supabase `chat-attachments`'a, teslimat link ile |
| İş birliği kaydı dışa aktarımı (anlaşma, teslimatlar, ödeme işaretleri, odadaki iki tarafın mesajları) | Kalıcı dosya yok; istekte üretilir | Yalnızca taraflar + admin; indirme günlükte. Karşı tarafın mesajlarını da içerir (yasal süreç amacı, avukata sorulacak) |
| Tarayıcıda | Supabase oturum çerezleri (`sb-*`), `im_cookie_consent` (12 ay), şifre sıfırlama çerezleri (`im_pw_reset_req` 1 saat, `im_pw_recovery` 15 dk), OAuth durum çerezi (kapalı özellik); localStorage: onboarding taslağı, çerez tercihi eşitleme işareti | Kullanıcının tarayıcısı |
| IP adresi | Uygulama **kendi tablosunda IP tutmuyor**. Supabase Auth denetim kayıtları ve Vercel istek kayıtları IP içerir (servis sağlayıcı tarafı). | Servis sağlayıcı panelleri |

Gereksiz veri toplanmıyor: doğum tarihi, IBAN / banka bilgisi, kimlik kartı **alınmıyor**. 2026-11-24'ten beri **telefon** (zorunlu, acil durum iletişimi) ve
**barter teslimat adresi** (yalnızca barter iş birliğinde, o iş birliği için) alınıyor; yukarıdaki satırlara bakın. Vergi levhası görselinde şahıs şirketinde TCKN yer alabilir.

### 1.2 Veri işleyenler ve yurt dışı aktarım

| Sağlayıcı | Ne gidiyor | Konum | Not |
|---|---|---|---|
| **Supabase** (veritabanı, Auth, Storage, Realtime) | Tüm veriler | **Singapur** (ap-southeast-1) | Yurt dışı aktarım. Taşıma kararı bekliyor (3.22-N3, Frankfurt). |
| **Vercel** (barındırma, sunucu fonksiyonları, cron, kayıtlar) | Her istek (IP, URL, oturum çerezi), sunucu kayıtları | Fonksiyonlar `sin1` (Singapur); şirket ABD | Yurt dışı aktarım. |
| ~~Vercel Speed Insights~~ | — | — | **2026-12-07 kaldırıldı** (avukat T1.4). Sitede isteğe bağlı ölçüm aracı yok. |
| **Resend** (e-posta) | Alıcı e-posta adresi, e-posta içeriği (bildirim metni, doğrulama kodu) | ABD | Yurt dışı aktarım. |
| **Expo push → Apple APNs / Google FCM** | Push token, bildirim başlığı ve metni (ör. marka adı, teklif bildirimi; mesaj içeriği gönderilmez) | ABD | Yurt dışı aktarım. Mobil henüz mağazada değil. **2026-12-07: kapalı** (`PUSH_ENABLED=false`, token alınmıyor) — sözleşmeye kadar. |
| **Apify** (kazıma) | Kullanıcının bağladığı Instagram/TikTok **kullanıcı adı**, teslimat / görev gönderi bağlantıları; dönüş herkese açık profil istatistikleri | AB şirketi, altyapı büyük ihtimalle ABD | Kişinin kendi hesabının herkese açık verisi; yine de işleyen sayılır. |
| Google Fonts | — | — | **Gitmiyor**: `next/font` yazı tiplerini derlemede kendi sunucumuzdan veriyor. |
| Analitik / reklam (Google Analytics, Meta Pixel vb.) | — | — | **Yok.** |
| **iyzico** (Spotlight aboneliği, 2026-11-23; satış bayrağı kapalı, canlıda henüz yok) | Ad, soyad, e-posta, cep telefonu, fatura şehri ve adresi, (isteğe bağlı) TCKN; **kart bilgisi yalnızca iyzico'nun formunda girilir, bize gelmez**. Bizde: abonelik / tahsilat kayıtları (`subscriptions`, `payments`), sağlayıcı referans kodları (`payment_events`, en aza indirilmiş) | Türkiye (konum iyzico ile teyit) | Ödeme hizmeti sağlayıcısı; işleyen mi bağımsız veri sorumlusu mu avukata (bölüm 5 madde 13). Kullanıcılar arası iş birliği ödemeleri platformdan geçmez (CLAUDE.md 2026-10-15). |
| **Apple App Store / Google Play** (mobil abonelik, kapalı bayrakla) | Satın alma kullanıcı kimliğiyle (UUID) bağlanır; mağazadan işlem / abonelik durumu okunur. Kart ve kişi bilgisi mağazada kalır | ABD | Mağaza yayınından sonra; App Store gizlilik etiketi ve Play "Veri güvenliği" formuna satın alma eklenir. |
| Diğer ödeme (Stripe vb.) | — | — | **Yok.** |

### 1.3 Haklar (md. 11) — teknik karşılık

- **Erişim / kopya:** bu turda eklendi: "Verilerimi indir" (web Ayarlar → Güvenlik → Verilerin; mobil Ayarlar → Verilerin). Bkz. bölüm 4.
- **Düzeltme:** profil, şirket bilgisi, sosyal bağlantılar, e-posta tercihleri kullanıcı tarafından düzenlenebiliyor (web + mobil).
  Kullanıcı adı ve hesap e-postası değiştirilemiyor (destek talebiyle).
- **Silme:** web Ayarlar'da şifre tekrar sorularak tam silme (`lib/account/account-deletion.ts`: giriş kilidi → dosyalar → profil → giriş kaydı);
  admin de silebiliyor. Mobilde bu turda eklendi.
- **İtiraz / bilgi talebi:** destek talebi formu ve `destek@influmatch.net` var; KVKK başvurusu için ayrı kanal / kayıt / 30 gün takibi yok (bölüm 2).
- **Pazarlama izni:** Ayarlar'da ayrı, **varsayılan kapalı** "Pazarlama iletileri" anahtarı var; şu an hiç pazarlama e-postası gönderilmiyor.
  Bildirim e-postalarının sonunda tercihlerin nereden kapatılacağı yazıyor.

### 1.4 Güvenlik tedbirleri (mevcut)

- RLS bütün tablolarda; yeni tablolar istemci rollerine kapalı doğuyor, yazımlar sunucuda service role ile ve kodda taraf kontrolüyle.
- Service role anahtarı yalnızca sunucu kodunda (istemci bileşeni ve mobil uygulamada yok).
- Gizli kovalar (vergi, sohbet, destek, görev) imzalı kısa süreli bağlantıyla; vergi levhası yalnızca imzalı yükleme adresiyle.
- `users` gizli kolonları kolon yetkisiyle kapalı; `users` Realtime yayınında değil.
- Giriş yapmadan profil yok, profiller arama motorlarına kapalı.
- Kayıtlara (`console.log`) kişisel veri yazılmıyor (8.7-S5).
- Hesap silmede şifre tekrar soruluyor; silinen hesap giriş yapamıyor.
- Vergi levhası dış yapay zekâya / üçüncü tarafa gitmiyor; otomatik onay kapalı.

---

## 2. Neler eksik

| No | Eksik | Durum |
|---|---|---|
| 14.2-S1 | Kullanıcının kendi verisini indirebilmesi (erişim hakkı) | ✅ bu turda |
| 14.5-S1 | Mobilde uygulama içi hesap silme (App Store / Google Play şartı) | ✅ bu turda |
| 14.3-S1 | Rıza kaydı (kim, ne zaman, hangi metin sürümü) | ✅ bu turda (SQL çalıştırılınca kayıt başlar) |
| 14.4-S1 | Admin'in vergi levhası / özel ek açmasının günlüğü | ✅ bu turda |
| 14.3-S4 | Çerez tercihini sonradan değiştirme bağlantısı, reddet = kabul et eşitliği, politika sürümü | ✅ bu turda |
| 14.2-S4 | KVKK başvuruları için kanal + kayıt + 30 gün takibi (Başvuru Tebliği) | Karar / avukat |
| 14.4-S5 | Saklama ve imha süreleri ve bunları uygulayan otomatik işler (bildirimler, mesajlar, profil görüntülemeleri, analitik, süresi geçmiş doğrulama kodları, şikâyet kopyaları, vergi levhası dosyası onaydan sonra, günlükler) | Karar (süreler) |
| 14.4-S2 | Admin hesaplarında iki adımlı doğrulama (Supabase MFA) | Sahibin işi |
| 14.4-S3 | Şifre en az uzunluğu web'de 6, mobilde 8; sızdırılmış şifre koruması kapalı (Pro planda) | Karar + Supabase ayarı |
| 14.6-N9 | Yaş kontrolü yok (sözleşme "18 yaşından büyük" diyor; influencer'lar reşit olmayabilir) | Karar |
| 14.5-S2 | Mobil izin açıklamaları (iOS fotoğraf erişimi vb.) Türkçe değil; App Store gizlilik etiketi ve Play "Veri güvenliği" formu doldurulmadı | Mağaza yayınından önce |
| 14.4-S7 | Admin kullanıcı listesinde gizli alanların (e-posta, vergi no) görüntülenmesi günlüklenmiyor | Açık |
| 14.4-S6 | RLS / güvenlik danışmanı (advisors) bu oturumda çalıştırılamadı | Sonraki oturum |
| — | VERBİS kaydı, işleyen sözleşmeleri (DPA), yurt dışı aktarım için standart sözleşme + Kurul'a bildirim | Sahibin işi (bölüm 6) |

---

## 3. Neler yanlış / tutarsız (yasal metin ↔ sistem)

Metinler **değiştirilmedi**; aşağıdaki liste avukata verilecek. Kaynak: `app/legal/page.tsx` (2026-10-26 hâli).

**Gizlilik / KVKK aydınlatma sekmesi**
1. "İşlenen kişisel veriler" toplanmayanları sayıyor: doğum tarihi, T.C. kimlik numarası (fatura için), telefon, ikamet adresi,
   IBAN / banka hesap bilgisi. Sistem bunları almıyor. **Ancak** şahıs şirketi markada vergi no alanına **TCKN** girilebiliyor
   (vergi levhası doğrulaması bunu kabul ediyor) — bu ayrıca belirtilmeli.
2. "Cihaz bilgileri, IP, giriş-çıkış logları": uygulama IP tutmuyor; servis sağlayıcıların (Supabase Auth, Vercel) kayıtlarında var.
   Push token (cihaz) tutuluyor. Son görülme ve profil görüntüleme kaydı tutuluyor; metinde yok.
3. Amaçlar: "ödeme hizmetlerinin sağlanması, finansal mutabakat" ve "fatura kesimi" — platform ödeme almıyor/aracılık etmiyor
   (kullanıcı sözleşmesi md. 5 de bunu söylüyor). Spotlight ücretli olunca ödeme kuruluşu eklenecek; metin o zaman yazılmalı.
4. "Kişisel verileriniz açık rızanız olmaksızın üçüncü kişilerle paylaşılmaz": veriler işleyenlere ve **yurt dışına** gidiyor
   (Supabase Singapur, Vercel / Resend / Expo-Apple-Google ABD, Apify). Yurt dışı aktarımdan hiç söz edilmiyor.
   "Iyzico, Stripe" anılıyor, kullanılmıyor.
5. Kabul edilen teklifte karşı tarafa hesap e-postası açılıyor (metin "iletişim bilgileri paylaşılabilir" diyor — uyumlu, ama
   hangi bilginin açıldığı netleşmeli). Profil bilgileri (ad, şehir, sosyal hesap, istatistik, rozet, müsaitlik, iş birliği sonuçları)
   giriş yapmış tüm kullanıcılara görünüyor; metinde yok.
6. Veri sorumlusu "Influmatch Teknoloji ve Medya Hizmetleri": şirket henüz kurulmadı (ROADMAP: 1 Ocak). Unvan, adres, MERSİS / VKN,
   iletişim (KEP dahil) yok.
7. Aydınlatma Tebliği'nin istediği bölümler yok ya da eksik: hukuki sebepler (md. 5/6), toplama yöntemi, aktarılan alıcı grupları ve
   amaçları, md. 11 haklarının tamamı (yalnızca 3'ü sayılmış), başvuru yöntemi (Başvuru Tebliği: yazılı, KEP, kayıtlı e-posta, sistemdeki
   e-posta; 30 gün), saklama süresi.
8. "Aleyhinize çıkan otomatik analiz": sistemde otomatik değerlendirmeler var — güven skoru, mavi tik kuralı, liyakat sıralaması,
   keşif çarkı, gönderisiz hesabın doğrulanmaması, vergi levhası ön kontrolü (otomatik onay kapalı). Metinde adlandırılmalı mı, avukata.
9. Gönderi ölçümü (sonuç raporu) ve görev ölçümü için kullanıcının herkese açık gönderi verisi Apify ile alınıyor; portföyde marka adı
   markanın iznine bağlı. Metinde yok.

**Kullanıcı sözleşmesi sekmesi**
10. "Kullanıcı 18 yaşından büyük olduğunu beyan eder": kayıtta yaş sorulmuyor / beyan alınmıyor (tek onay kutusu "Kullanım Koşulları ve
    Gizlilik Politikası'nı okudum ve kabul ediyorum").
11. "Devam eden bir İşbirliği varsa hesap kapatılamaz": sistem bunu engellemiyor; hesap silinince taraf olduğu teklif, sohbet,
    iş birliği kayıtları **karşı taraf için de** siliniyor (veritabanında CASCADE). Ürün kararı + metin uyumu gerekir.
12. Mesaj tablosunda "adli kayıt sebebiyle silinemez" kuralı var (kullanıcı silemez), fakat hesap silinince mesajlar da siliniyor.
    5651 / delil saklama ihtiyacı ile KVKK silme hakkı arasındaki denge avukata.

**Çerez politikası sekmesi**
13. "Analitik çerezler (Google Analytics vb.)" ve "Pazarlama çerezleri": sitede **yok**. Kullanılan tek isteğe bağlı araç Vercel Speed
    Insights (çerez bırakmıyor, onaydan sonra yükleniyor) ve adı geçmiyor. Kullanılan çerezlerin listesi (ad, amaç, süre, taraf) yok:
    bölüm 1.1 "Tarayıcıda" satırı.
14. "Çerez yönetimi: tarayıcı ayarlarından": artık sitede de "Çerez tercihleri" bağlantısı var.

**Kayıt onayı ve çerez bandı**
15. Kayıt formunda aydınlatma, kullanıcı sözleşmesi ve gizlilik **tek kutuda** "okudum ve **kabul ediyorum**". Aydınlatma "kabul"
    edilen bir metin değil, bilgilendirmedir; açık rıza gerekiyorsa (ör. yurt dışı aktarım için standart sözleşme yoksa, pazarlama)
    ayrı, işaretsiz, hizmet şartına bağlanmamış bir kutu olmalı. Teknik altyapı hazır (rıza türü + sürüm kaydı); metin ve kutular avukattan.
16. Çerez bandı metni geçici yazıldı, avukat onayından geçmedi (`components/consent/CookieConsent.tsx`).

---

## 4. Bu turda yapılanlar (`claude/kvkk`)

- **Verilerimi indir** (`lib/account/data-export.ts`): web `POST /api/account/export` (Ayarlar → Güvenlik → **Verilerin** → İndir), mobil
  `POST /api/mobile/account/export` (Ayarlar → Verilerin; paylaşım penceresiyle kaydedilir). Kullanıcı başına 10 dakikada bir, her
  indirme günlüğe yazılır. **Başkasının kişisel verisi girmez:** sohbette yalnızca kullanıcının yazdığı mesajlar (gelenler sayı olarak),
  ilana gelen başvurular / profil görüntüleyenler / davet edilenler yalnızca sayı, karşı taraflar yalnızca kimlik numarasıyla.
  Admin notu, doğrulama kodu hash'i, inceleyen admin kimliği, push token dışarıda.
- **Hesap silme boşlukları kapandı** (`lib/account/account-deletion.ts`): kullanıcının taraf olduğu odaların sohbet görselleri, destek ve
  geri bildirim ekleri, ilan kapakları (`{uid}/` ve eski kök), sosyal hesaplar (giriş kaydı silinemezse de) silinir; dosya listesi
  profil silinmeden önce çıkarılır, depolama listesi sayfalanır.
- **Mobil uygulama içi hesap silme:** Ayarlar → Verilerin → Hesabı sil (şifre tekrar), `POST /api/mobile/account/delete`, web ile aynı kod.
- **Rıza kayıtları** (`consent_records`, `lib/account/consent.ts`): kayıt anında onaylanan metin sürümü (web + mobil metadata `legal_consent_version`,
  `auth.users` tetikleyicisi sunucu saatiyle yazar), çerez tercihi (giriş yapmış kullanıcı, `/api/consent`), pazarlama e-postası izni
  verme / geri alma. Sürüm sabitleri `lib/account/consent-shared.ts` (mobil kopya `mobile-app/constants/consent.js`).
- **Hassas erişim günlüğü** (`privacy_audit_log`, `lib/account/privacy-audit.ts`): admin'in vergi levhası (`app/admin/tax-document-actions.ts`)
  ve özel ek (sohbet / destek / geri bildirim) açması, kullanıcıların veri indirmesi.
- **Çerez bandı:** "Yalnızca zorunlu" ve "Tümünü kabul et" eşit görünümde; alt bilgide ve Ayarlar'da **Çerez tercihleri** bandı yeniden
  açar; izin geri alınınca sayfa yenilenir (yüklenmiş ölçüm betiği kalmaz); çerez değeri politika sürümünü taşır, sürüm değişince yeniden sorulur.
  Bant metni değiştirilmedi.
- **Veritabanı:** `supabase/migrations/20261026000050_kvkk_consent_audit.sql` (iki tablo, istemcilere kapalı, + tetikleyici). Canlıya
  **uygulanmadı** (Supabase bağlantısı yetkisiz); sahibin çalıştıracağı dosya `supabase/manual/2026-10-26_kvkk.sql`. Kod tablolar yokken de
  çalışır (yalnızca kayıt tutulmaz; indirme sınırı bellekte).

---

## 5. Avukata gidecek liste

1. **Aydınlatma metni** (Aydınlatma Tebliği'ne göre): veri sorumlusu kimliği (şirket kurulunca), veri kategorileri (bölüm 1.1 tablosu
   esas alınmalı; toplanmayanlar çıkmalı, TCKN-vergi no durumu), amaçlar (ödeme amaçları çıkmalı ya da ödeme gelince eklenmeli), hukuki
   sebepler, toplama yöntemi (form, mobil uygulama, kazıma ile herkese açık sosyal medya verisi, çerezler), alıcı grupları (diğer kullanıcılar
   — profil ve kabul edilen teklifte e-posta; işleyenler; yetkili kurumlar), yurt dışı aktarım, md. 11 hakları ve başvuru yöntemi, saklama süreleri.
2. **Açık rıza metni(leri):** hangi işlemler için gerekli (yurt dışı aktarım — md. 9'daki standart sözleşme yoluna gidilmezse; pazarlama
   iletisi; varsa diğerleri). Her biri ayrı, işaretsiz, hizmete şart koşulmamış kutu. Teknik altyapı hazır; kutu metinleri ve sayısı avukattan.
   Kayıt formundaki birleşik "okudum ve kabul ediyorum" kutusunun ayrılması (sözleşme kabulü / aydınlatmayı okudum / açık rıza).
2b. **Telefon ve pazarlama izni (2026-11-24):** aydınlatma metnine telefon numarası (amaç: acil durumda iletişim; zorunlu) eklenmeli.
   Pazarlama SMS / araması için kayıttaki "SMS / arama ile ulaşılmasına izin veriyorum" kutusu (isteğe bağlı, işaretsiz, hizmete şart değil)
   geçici metindir, avukat onaylamalı. **Ticari elektronik ileti (SMS / arama) göndermeden önce İYS (İleti Yönetim Sistemi) kaydı ve izinlerin
   İYS'ye işlenmesi gerekir** (6563 sayılı Kanun); bu yapılmadan pazarlama iletisi gönderilmez. Acil durum araması pazarlama sayılmaz.
3. **Çerez politikası:** gerçek çerez listesi (bölüm 1.1), Speed Insights, GA / pazarlama çerezi ibarelerinin kaldırılması, bant metni.
4. **Yurt dışı aktarım (md. 9, 2024):** Supabase (Singapur), Vercel, Resend, Expo / Apple / Google, Apify için aktarım dayanağı
   (standart sözleşme + 5 iş günü içinde Kurul'a bildirim mi, açık rıza mı). Bölge taşıma (Frankfurt) kararı bunu değiştirmez (AB de yurt dışı).
5. **Saklama ve imha politikası:** her veri grubu için süre (hesap silindikten sonra ne kalır; mesajlar, şikâyet kopyaları, vergi levhası
   dosyası, rıza kayıtları — silmeden sonra ispat için tutulmalı mı —, erişim günlükleri, bildirimler, analitik, servis sağlayıcı kayıtları),
   periyodik imha aralığı. Sistemdeki "mesajlar adli kayıt, silinemez" kuralı ile hesap silme çelişkisi; 5651 trafik bilgisi saklama.
6. **VERBİS:** kayıt yükümlülüğü (çalışan sayısı / ciro eşiği, yurt dışı yerleşik değil; ana faaliyet özel nitelikli veri değil) — şirket
   kurulunca değerlendirilmeli.
7. **İşleyen sözleşmeleri:** Supabase, Vercel, Resend, Apify, Expo DPA'ları yeterli mi; Türkçe / KVKK eki gerekli mi.
8. **Kullanıcı sözleşmesi:** 18 yaş beyanı ve doğrulama yöntemi; "devam eden iş birliği varken hesap kapatılamaz" maddesi (sistem uygulamıyor);
   silme sonrası karşı tarafın iş kayıtları.
9. **Ticari elektronik ileti:** pazarlama e-postası ve ileride haftalık özet / kampanya duyurusu gönderilecekse İYS kaydı, onay metni, ret bağlantısı.
   "Platform güncellemeleri" (destek yanıtı, hesap onayı, ilan kaldırma) bilgilendirme sayılır mı.
10. **Otomatik karar:** güven skoru, mavi tik, liyakat sıralaması, keşif çarkı, gönderisiz hesap reddi — md. 11/1-g kapsamında itiraz yolu.
11. **Veri indirme kapsamı:** admin notları (kullanıcı hakkında iç not) erişim hakkına dahil mi (şu an dışarıda); dosyaların kendisi
    (yalnızca adları listeleniyor) verilmeli mi.
12. **Çocuklar:** reşit olmayan influencer'lar için veli onayı gerekip gerekmediği.
13. **Ödeme (2026-11-23, `docs/PAYMENTS.md`):** Mesafeli Satış Sözleşmesi, Ön Bilgilendirme Formu, abonelik / otomatik yenileme / iptal ve iade koşulları
    (dijital hizmette cayma hakkı istisnası dahil), Gizlilik metnine iyzico / Apple / Google (işleyen mi, ayrı veri sorumlusu mu), fatura için
    TCKN / adres işleme amacı ve saklama süresi (ödeme kayıtları vergi mevzuatı gereği), yurt dışı aktarım (Apple, Google). Metinler `/legal`'deki
    boş sekmelere yerleşir; ödeme sayfasındaki zorunlu onay kutuları bu sekmelere bağlı.

---

## 6. Sahibinin karar / iş listesi

**Kararlar (Claude bekliyor, karar gelince uygular)**
- [ ] **Yaş politikası** (14.6-N9): alt sınır kaç (18? 16 + veli onayı?), nasıl sorulacak (doğum tarihi mi, "18 yaşından büyüğüm" kutusu mu).
- [ ] **Saklama süreleri** (14.4-S5): avukatın imha politikası gelince otomatik silme işleri saatlik göreve eklenir.
- [ ] **Hesap silme ve süren iş birliği** (14.2-S3): aktif iş birliği / kabul edilmiş teklif varken silme engellensin mi; karşı tarafın kayıtları
      silinsin mi anonimleştirilsin mi.
- [ ] **KVKK başvuru kanalı** (14.2-S4): destek formuna "KVKK başvurusu" konusu + 30 gün takibi mi, ayrı e-posta mı (`kvkk@`), KEP mi.
- [ ] **Bölge taşıma** (3.22-N3): Supabase'i Frankfurt'a, fonksiyonları `fra1`'e taşıma (yeni proje + veri / depolama / auth taşıma).
- [ ] **Şifre politikası** (14.4-S3): en az 8 karakter her yerde (web 6 diyor) — onay verilirse web formu ve Supabase ayarı birlikte.

**Sahibin kendi işleri**
- [ ] `supabase/manual/2026-10-26_kvkk.sql` dosyasını SQL Editor'de çalıştır (rıza kayıtları ve erişim günlüğü bundan sonra başlar).
- [ ] Avukata bölüm 3 ve 5'i ilet; gelen metinler `app/legal/page.tsx`'e yerleştirilince `lib/account/consent-shared.ts` (+ mobil kopya) sürümleri
      metnin tarihine çekilir.
- [ ] Şirket kurulunca (1 Ocak) veri sorumlusu bilgileri; VERBİS yükümlülüğünü avukatla kontrol et.
- [ ] İşleyen sözleşmeleri (DPA): Supabase, Vercel, Resend, Apify, Expo panellerinden imzala / indir, sakla.
- [ ] Yurt dışı aktarım için standart sözleşme gerekiyorsa imzalandıktan sonra 5 iş günü içinde Kurul'a bildirim.
- [ ] Admin hesaplarında Supabase MFA (iki adımlı doğrulama) aç (14.4-S2).
- [ ] Supabase Pro'ya geçince "Leaked password protection" aç; yedekleme / PITR planı.
- [ ] Mağaza yayınından önce (14.5-S2): App Store gizlilik etiketi, Google Play "Veri güvenliği" formu (bölüm 1.1–1.2 tabloları esas).
      Google Play ayrıca uygulama dışından açılabilen bir hesap silme bağlantısı istiyor: web Ayarlar → Güvenlik girişle açılıyor; girişsiz
      bir talep sayfası gerekip gerekmediğine karar ver.
- [ ] Canlı veritabanı: `claude/kvkk` birleşmeden önce ya da hemen sonra SQL'i çalıştır (14.7-S1).
- [ ] Ödeme (2026-11-23): iyzico ve mağaza DPA / sözleşmeleri; avukat metinleri gelmeden `/admin/billing` "Web satışı" açılmaz (`docs/PAYMENTS.md` bölüm 6).

---

## 7. Hukuk görüşü (2026-12-07) — teknik karşılığı

> Sahip, platformu bir hukuk yapay zekâsına anlattı (6 Kasım brifingi + telefon / adres bilgisi). Aşağıda her bulgunun **sistemdeki gerçek durumu**
> ve yapılanlar. Hukuki görüş değildir; yasal metinler yine avukattan (CLAUDE.md). Görüşteki bazı varsayımlar eskiydi: düzeltmeler "Gerçek durum" sütununda.

| Bulgu | Gerçek durum (2026-12-07) | Yapılan / kime |
|---|---|---|
| Takas adresi: kayıtta değil, gönderim adımında alınmalı | Zaten öyle: adres yalnızca barter iş birliğinin sayfasında, o iş birliği için istenir; kayıtta / profilde adres yok | — |
| Adres girilmeden önce hangi marka, hangi iş birliği için göreceği söylenmeli | Not genel bir cümleydi | ✅ Not marka adı + iş birliği başlığıyla, ne zaman açılıp kapandığını anlatıyor; "ev adresi olmak zorunda değil" ipucu (web + mobil) — 14.8-S2 |
| Marka erişimi iptalde / gönderim ihtiyacı bitince kapanmalı | Marka onaydan sonra adresi süresiz görüyordu (tamamlanan / iptal edilen iş birliğinde de) | ✅ Marka adresi yalnızca iş birliği aktifken (anlaşıldı / hazırlanıyor / yayında) ve "Ürünü gönderdim" diyene kadar görür; kapalıyken adres **sunucudan hiç dönmez**. Influencer adresi yeniden kaydederse (yeniden gönderim) açılır. `shipped_at` kolonu canlıda — 14.8-S1 |
| Adres e-posta / bildirim metnine girmemeli | Girmiyor (bildirimlerde yalnızca "adres eklendi / ürün gönderildi"; `collab_shipping` e-postası kapalı); iş birliği kaydı indirmede adres yok | ✅ Testle sabitlendi — 14.8-S3 |
| Erişim yalnızca ekranda değil sunucuda; markaya telefon, ilgisiz hesaba adres dönmemeli — test edin | `user_contacts` ve `collaboration_shipping` istemcilere tamamen kapalı (2026-12-07 canlıda yeniden doğrulandı: yetki yok, politika yok, RLS açık); okuma yalnızca iki sunucu dosyasından | ✅ Otomatik testler: markaya onay öncesi / gönderim sonrası / tamamlanan / iptal edilen iş birliğinde adres ve telefon dönmüyor, taraf olmayana hiçbir şey dönmüyor; bu tablolara yeni dosya dokunursa test kırılıyor (`tests/shipping.test.ts`) — 14.8-S3 |
| Markanın adresi yalnızca gönderim için kullanması, pazarlamada kullanmaması, taşıyıcı dışında paylaşmaması | Sistemde böyle bir koşul metni yok | Avukat: iş birliği / takas koşullarına (14.8-N4). Arayüze kural 7 gereği yazılmadı |
| Telefon: amaç belirtilmeli; doğrulama için kullanılmıyorsa zorunlu olmamalı | Amaç toplama ekranında yazıyor (acil durum iletişimi, yalnızca Influmatch ekibi görür) | ✅ Sahip kararı (2026-12-07): **zorunlu kalır**, SMS doğrulaması ileride (14.8-N9) |
| Telefonu tüm yöneticiler değil yetkili rol görmeli; erişim kaydedilmeli | Admin "Telefonu göster" ile görür, her görüntüleme `privacy_audit_log` `contact_view` (**2026-12-07'ye kadar kısıt yüzünden yazılamıyordu, düzeltildi: 14.8-S4**). Bugün tek admin hesabı var (canlıda 1); markaya / kullanıcılara hiçbir yerde dönmüyor | Ekip büyürse ayrı yetki gerekir (14.8-N2) |
| `message_logs`'ta sohbetin ikinci kopyası | **Yok**: tablo 2026-10-09'da silindi (`20261009000003`). Admin sohbetleri okuyamıyor; yalnızca şikâyet edilen mesajın kopyası (`message_reports`) ve anlaşmazlıkta iş birliği kaydı indirme (günlüklü) | Avukata bilgi: aydınlatmada "yetkili yönetici şikâyet / anlaşmazlıkta görür" yazılmalı |
| Aydınlatma metni gerçeğe uymuyor (ödeme / analiz / pazarlama araçları, telefon, adres, TCKN) | Doğru; bölüm 3 ve 5'te liste hazır | Avukat (14.6). Telefon ve adres satırları bölüm 1.1'de |
| Kurulmamış şirket bugünkü veri sorumlusu gösterilmemeli; şirkete geçiş planı | Metin "Influmatch Teknoloji ve Medya Hizmetleri" diyor (14.6-N5) | Avukat + sahip (14.8-N5) |
| Yurt dışı aktarım (Supabase, Vercel, Resend, Apify, Expo) | Bölüm 1.2'de sağlayıcı bazında. Telefon ve adres: yalnızca Supabase'te (Singapur) ve onun yedeklerinde; Resend / Expo / Apify'a **gitmiyor** (bildirim metinlerinde yok), Vercel fonksiyonlarından geçer (uygulama kayıtlarına yazılmıyor) | **Şimdi** sahip + avukat: standart sözleşme + 5 iş günü içinde Kurul'a bildirim (14.1-N2) |
| Saklama: telefon, adres, vergi levhası, sohbet eki, iş birliği kaydı için ayrı süreler | Hiçbirinde otomatik silme yok (14.4-S5) | ✅ Sahip kararı (2026-12-07): telefon hesap silinene kadar; adres saklanır (tek tıkla yeniden paylaşılır, markaya yalnızca iki taraflı onay + süren iş birliği + gönderilene kadar), influencer Ayarlar'dan silebilir; vergi levhası süresiz, yalnızca yükleyen marka + yönetici görür. Uygunluğu avukata (`docs/AVUKAT_PAKETI.md` Mesaj 1) |
| Silme hakkı süren iş birliğinde de açık kalmalı | Hesap silme her zaman açık; süren iş birliği engellemiyor (14.2-S3) | Karar bekliyor (14.2-S3) |
| Ziyaretçi kimliği, son görülme, okundu bilgisi için görünürlük ayarı | Profil görüntüleyen **kimliği gösterilmiyor** (yalnızca sayı, Spotlight sahibine); son görülme yalnızca admin panelinde; okundu bilgisi sohbette karşı tarafa görünüyor, kapatma ayarı yok | Eklenmedi: zorunlu değil, sahip "çok elzemse" dedi (14.8-N6) |
| Spotlight / otomatik değerlendirmeye itiraz | Ret kararlarına itiraz var (6.10); mavi tik / güven skoru / sıralama için ayrı itiraz yok | Destek formu yeterli mi avukata (14.6-N7) |
| 18 yaş: yalnızca sözleşme beyanı yetmez, kimlik istemeden ölçülü kontrol | Kayıtta yaş sorulmuyordu | ✅ Panel kapısı: doğum yılı (saklanmaz) + beyan, 18'den küçük reddedilir, yeni ve mevcut herkes bir kez (14.8-S6) |
| Teklif kabulünün hukuki etkisi (6563 aracı hizmet sağlayıcı / ETBİS), 5651 yer sağlayıcı | Kabul bir iş birliği kaydı açar ve anlaşma özeti iki tarafça onaylanır; ödeme platformdan geçmez | Avukat, satıştan önce (14.8-N7) |
| Abonelik satışı: işletme / tüketici ayrımı, cayma, yenileme ve iptal bilgisi | Ödeme akışı kapalı bayrakla hazır; `/legal`'de boş sekmeler (bölüm 5 madde 13) | Avukat, satıştan önce |
| Takas şablonu (gönderim masrafı, iade, revizyon, reklam açıklaması, içerik kullanım hakkı) şimdi belirlenmeli | Anlaşma özetinde teslimat, kullanım hakkı, revize sayısı alanları var; masraf / iade / teslim edilememe alanı yok | Avukat metni + sahibin onayıyla anlaşma özetine alan eklenebilir (14.8-N8) |

Avukata gidecek 4 mesaj ve teslim edilecek belge listesi: `docs/AVUKAT_PAKETI.md`.

### 7.1 Avukatın 2. yanıtı (2026-12-07) — yapılanlar

| Bulgu | Yapılan |
|---|---|
| "Kabul et" sözleşme kurulmuş gibi okunuyor | Düğme "Görüşmeyi başlat", aşama "Görüşülüyor"; bağlayıcı an iki tarafın anlaşma özeti onayı; onaylı sürüm indirilebilir; e-posta otomatik paylaşılmıyor (14.8-S8) |
| Kullanım hakkı yapılandırılmalı | Mecra, süre, ülke, ücretli reklam, düzenleme, üçüncü kişiye kullandırma alanları (14.8-S9) |
| Vergi levhası ekranı "üçüncü taraflara gönderilmez" diyor, yanlış | Metin düzeltildi; dosya karardan 30 gün sonra silinir, sonuç kalır (14.8-S10) |
| Adres "bu iş için paylaş" ile "kaydet" ayrılmalı | Ayrı, varsayılan boş kutu; kaydedilmeyen adres 30 gün sonra silinir (14.8-S11) |
| KVKK başvuru usulü, 30 gün | Destek talebinde KVKK türü + 30 gün sayacı (14.8-S12) |
| Silmeden önce kayıt koruma | Silme penceresinde kayıt indirme + açık anlaşmazlık uyarısı (14.8-S13) |
| Mağaza: girişsiz hesap silme | `/hesap-silme` (14.8-S14) |
| "18 yaşını doldurdum" ifadesi | Onay metni buna göre (14.8-S6) |
| Kalanlar (sahip + avukat) | Yurt dışı aktarım sözleşmesi + bildirim (acil), KDV dahil gösterim, cayma, marka taahhüdü, sözleşme maddeleri, 5651, saklama takvimi, VERBİS (14.8-N12) |

### 7.2 Avukatın 3. tur cevabı (2026-12-07) — yerleştirilenler ve açıklar
Metinler aynen yerleştirildi (SYSTEM_MAP 14.9): Aydınlatma Metni, Kullanıcı Sözleşmesi, İş Birliği ve Takas Koşulları (`app/legal/texts/`), kayıt / yaş / telefon /
adres / vergi / KVKK / hesap silme / iş birliği ekran metinleri. İşletmeci kimliği açık repoda değil, Vercel ortam değişkeninde.
Açık (özet): yurt dışı aktarım standart sözleşmeleri + 5 iş günü bildirim ve imzaya kadar akış durdurma kararı (14.9-N1, acil); BTK yer sağlayıcı ve ETBİS kaydı
(14.9-N3); VERBİS muafiyet belgesi (14.9-N4); lisans belgesi kapısı, anlaşma özeti yeni alanları, 5651 trafik günlüğü, kaldırma kayıt formu (14.9-N5…N9);
hesap silmede kısıtlı saklama (14.9-N10, T4 ile); avukattan yazılamayan bölümler (14.9-N12).
