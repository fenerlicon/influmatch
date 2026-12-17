# Influmatch Sistem Haritası

> Son güncelleme: 2026-11-23 (4.7 ödemeler ve abonelik: iyzico + App Store / Google Play, `claude/payments`) · önceki: 2026-10-26 (6.10 ret nedeni ve itiraz, 1.8-S5, 3.21-S3 `claude/rejection-appeals`; KVKK teknik envanteri ve düzeltmeleri, yeni bölüm 14, `claude/kvkk`) · önceki: 2026-10-15 (3.14-S1/S2, 3.17-S4, 3.18-S2…S4 + yeni 3.18-S6, 3.19-S1/S2, 3.20-S2…S4/N8, 10.3-S25 `claude/open-collab`; ilanlar: 3.7-S5/S6, 3.8-S6/S7, 3.15-S1…S3, 10.3-S32; 8.7-S1 yok sayıldı, 8.3-S4; 4.3-N1 fiyatlar + Marka Basic sınırları) · önceki: 2026-10-14 (4.3-S7 portföyde sonuç raporları + haftalık özet verisi, 3.20-N6…N8, 3.20-S6; 3.20 sonuç raporu; 3.19 kampanyalar + müsaitlik; 3.2-N1, 3.6-N1/N2/S7/S8, 3.7-S7/S8, 3.18-S5, 4.3-S4…S6, 4.4-S2, 5.4-S3/S4, 10.3-S31) · Çalışma kuralları ve devir notu: kökteki `CLAUDE.md`
>
> Bu belge kontrol‑düzelt sürecinin referansıdır. Her yapı numaralıdır (`3.7`), her sorun da
> yapının numarasıyla kimliklendirilir (`3.7-S2`). Bir düzeltme yapıldığında ilgili satırı
> `~~üstü çizili~~ ✅ (commit)` olarak işaretleyin; yeni bulgu eklerken o yapının son S numarasından devam edin.

## Nasıl okunur

| Etiket | Anlamı |
|---|---|
| **[KRİTİK]** | Güvenlik açığı, veri sızıntısı, para kaybı veya ana akışın tamamen bozuk olması |
| **[YÜKSEK]** | Kullanıcının gördüğü bir özellik çalışmıyor / yanlış çalışıyor |
| **[ORTA]** | Tutarsızlık, performans, yanlış bilgi gösterimi |
| **[DÜŞÜK]** | Temizlik, ölü kod, kozmetik |

Bulgular kodun statik okunmasından çıkarıldı; canlı veritabanı repodaki migration'lardan farklı olabilir
(bkz. 7.6). "Doğrulanmadı" notu olanlar canlıda kontrol edilmeli.

## İçindekiler

0. [Genel mimari](#0-genel-mimari)
1. [Hesap yaşam döngüsü](#1-hesap-yaşam-döngüsü)
2. [Influencer / UGC tarafı](#2-influencer--ugc-tarafı)
3. [Marka tarafı ve pazar yeri](#3-marka-tarafı-ve-pazar-yeri)
4. [Ortak: rozetler, Spotlight, profil](#4-ortak-rozetler-spotlight-profil)
5. [İletişim](#5-iletişim)
6. [Admin](#6-admin)
7. [Veri katmanı (Supabase)](#7-veri-katmanı-supabase)
8. [Altyapı ve entegrasyonlar](#8-altyapı-ve-entegrasyonlar)
9. [Landing ve SEO](#9-landing-ve-seo)
10. [Mobil uygulama](#10-mobil-uygulama)
11. [Ölü kod envanteri](#11-ölü-kod-envanteri)
12. [Öncelik sırası](#12-öncelik-sırası)
13. [Bu dalda tamamlananlar](#13-bu-dalda-tamamlananlar)
14. [KVKK ve kişisel veriler](#14-kvkk-ve-kişisel-veriler-2026-10-26)

---

## 0. Genel mimari

- **Web:** Next.js 14.0.4 (app router, server actions), Tailwind. Vercel Hobby üzerinde.
- **Veri:** Supabase (Postgres + RLS + kolon bazlı yetki + trigger'lar, Auth, Storage, Realtime, pg_cron).
- **Mobil:** `mobile-app/` — Expo SDK 54 / React Native; Supabase'e doğrudan bağlanır.
- **Dış servisler:** Apify (Instagram/TikTok kazıma, anahtar havuzu), Resend (e-posta),
  Meta Graph ve TikTok OAuth. Vergi levhası yerelde işlenir (dış servis yok).
- **Roller:** `influencer` (alt tür `creator_type`: influencer / ugc / both), `brand`, `admin`.
  Yetkili kaynak `public.users.role`'dür; ancak birçok ekran hâlâ kullanıcının değiştirebildiği
  `auth.user_metadata.role` değerini okuyor (bkz. 1.8-S1).

**Temel veri akışı:** kayıt (metadata role) → `handle_new_auth_user` trigger'ı `users` satırını açar →
e-posta doğrulama → `saveOnboardingProfile` → influencer ise `/onboarding/verify` (bio kodu ile hesap
doğrulama) → dashboard layout kapıları → admin `verifyUser` ile `verification_status='verified'`
(markaların kilidi açılır).

---

## 1. Hesap yaşam döngüsü

### 1.1 Middleware (rota koruma)
- **Dosya:** `middleware.ts`
- **İş:** Her istekte oturum çerezini yeniler. Oturumsuz kullanıcıyı `/dashboard`, `/admin`,
  `/onboarding`, `/profile` için `/login`'e; oturumlu kullanıcıyı `/login`, `/signup`, `/signup-role`'dan `/dashboard`'a yollar.
- **Sorunlar:**
  - ✅ ~~**1.1-S1 [YÜKSEK]**~~ (kullanıcı kararı 2026-10-07: profiller yalnızca giriş yapanlara görünür; mevcut davranış doğru) `/profile` korumalı; herkese açık `/profile/[username]` sayfaları anonim ziyaretçiyi ve
    arama motorlarını `/login`'e atıyor. Sitemap ve robots bu sayfaları ilan ediyor → SEO fiilen kırık (bkz. 9.2).
  - ✅ ~~**1.1-S2 [ORTA]**~~ (marka/influencer layout'ları zaten DB rolüne bakıyordu; `app/admin/layout.tsx` eklendi, admin bölümü de merkezi kontrolde. Middleware'e her istekte DB sorgusu eklenmedi) Yalnızca oturum varlığı kontrol ediliyor, rol kontrolü yok; admin/marka/influencer ayrımı sayfalara kalmış.
  - ✅ ~~**1.1-S3 [DÜŞÜK]**~~ (giriş sonrası `redirectedFrom` yalnızca site içi yolsa kullanılıyor) `redirectedFrom` parametresi ekleniyor ama `app/login/page.tsx` okumuyor; giriş hep `/dashboard`'a gider.

### 1.2 Supabase istemcileri
- **Dosyalar:** `utils/supabase/server.ts`, `client.ts`, `admin.ts` (service role, anahtar yoksa `null`),
  `components/providers/AuthProvider.tsx`, `SupabaseProvider.tsx`
- **Sorunlar:**
  - ✅ ~~**1.2-S1 [DÜŞÜK]**~~ (`@supabase/ssr` `createBrowserClient` tarayıcıda tek örnek; AuthProvider ve doğrudan çağıranlar aynı istemciyi paylaşıyor) İki farklı tarayıcı istemci fabrikası; bazı bileşenler her render'da yeni istemci açıyor
    (`SidebarLink.tsx`, `NotificationsPopover.tsx`, `AdvertApplicationsList.tsx`) → ayrı realtime soketleri.
  - ✅ ~~**1.2-S2 [DÜŞÜK]**~~ (admin rozet sıfırlama da `createSupabaseAdminClient` kullanıyor; dinamik importlar statik yapıldı) Service‑role istemcisi farklı yollarla kuruluyor (`createClient(..., SERVICE_ROLE_KEY!)`:
    `app/admin/actions.ts`, `app/dashboard/brand/advert/actions.ts`).
  - ✅ ~~**1.2-S3 [DÜŞÜK]**~~ (ölü `[locale]` layout'u ve `SupabaseProvider` silindi) `SupabaseProvider` yalnızca ölü `app/[locale]/layout.tsx` tarafından kullanılıyor.
  - ✅ ~~**1.2-S4 [ORTA]**~~ (`@supabase/ssr` 0.8: sunucu, middleware ve tarayıcı istemcileri geçirildi; eski dizi biçimli oturum çerezleri middleware'de `lib/supabase/legacy-session-cookie.ts` ile yeni biçime çevriliyor, kimse çıkış yapmıyor. `auth-helpers-react` yalnızca bağlam/kanca olarak kaldı) `@supabase/auth-helpers-nextjs` 0.10 kullanımdan kalkmış paket; `@supabase/ssr`'a geçilmeli.

### 1.3 Kayıt (rol seçimi + form)
- **Dosyalar:** `app/signup-role/page.tsx`, `app/signup/page.tsx`, `hooks/useSupabaseAuth.ts`
- **İş:** Rol seçimi → `auth.signUp` (metadata: role, full_name, creator_type) → `/auth/check-email`.
  `handle_new_auth_user` trigger'ı `users.role`'ü güvenli değere zorlar.
- **Sorunlar:**
  - ✅ ~~**1.3-S1 [ORTA]**~~ (kayıt URL'sinde yalnızca brand/influencer kabul ediliyor; DB tarafı zaten güvenliydi) Rol URL'den geliyor; `/signup?role=admin` metadata'ya `admin` yazar. DB rolü influencer olur
    ama metadata'ya güvenen ekranlarda admin menüsü görünür (bkz. 1.8-S1).
  - ✅ ~~**1.3-S2 [DÜŞÜK]**~~ (hız sınırı artık hata mesajı; check-email'e yönlendirmiyor) Rate‑limit hatası başarı sayılıp check-email'e yönlendiriyor (`signup/page.tsx:91-99`).

### 1.4 Giriş ve şifre
- **Dosya:** `app/login/page.tsx`
- **Sorunlar:**
  - ✅ ~~**1.4-S1 [YÜKSEK]**~~ (web akışı eklendi ve canlıda kullanıcı tarafından doğrulandı: `/forgot-password` → e-posta → `/auth/callback` → `/auth/update-password`; mobil ekran hâlâ hash tabanlı eski adrese gidiyor) Web'de "şifremi unuttum" akışı yok. Mobil `ForgotPasswordScreen.js` var olmayan
    `/auth/update-password` sayfasına yönlendiriyor; `/auth/callback` de her durumda oturumu kapatıyor → şifre sıfırlama kırık.
  - ✅ ~~**1.4-S2 [DÜŞÜK]**~~ (sabit metin gösteriliyor) `?error=rate_limit&message=` URL'deki metni ekrana basıyor (React kaçışlıyor ama içerik saldırgan kontrolünde).
  - ✅ ~~**1.4-S3 [DÜŞÜK]**~~ (silme sonrası `/login?deleted=true` → "Hesabınız ve verileriniz silindi") `account_deleted` dalı ölü; kullanılmayan `supabase` değişkeni.
  - ✅ ~~**1.4-N1**~~ (2026-11-24, kullanıcı isteği: influencer tarafı için Google ile giriş; `claude/inspiring-euler-de8z2n`) Web giriş ve kayıt
    sayfalarında "Google ile devam et / kaydol" (`components/auth/GoogleSignInButton.tsx`, Supabase OAuth PKCE → `/auth/callback`), mobilde
    `mobile-app/lib/googleAuth.js` (uygulama içi tarayıcı, `influmatch://auth/callback`; `app.json` `scheme`, `expo-web-browser` + `expo-linking`).
    Kayıtta yalnızca influencer / UGC için (markalar kurumsal e-postayla); yeni Google hesabı influencer rolüyle açılır. Kullanım Koşulları onayı ve davet kodu
    onboarding'de istenir, onaysız profil kaydedilmez (`lib/account/oauth-signup.ts`, `saveOnboarding`); onay `consent_records`'a, davet `user_invites`'a sunucuda yazılır.
    E-postayla kayıtlı hesap aynı Gmail ile Google'a basarsa Supabase kimliği bağlar, mevcut hesaba girer. **Bayrak kapalı:** web
    `NEXT_PUBLIC_GOOGLE_AUTH_ENABLED=true`, mobil `GOOGLE_AUTH_ENABLED` (lib/googleAuth.js); önce Google Cloud OAuth istemcisi + Supabase Google sağlayıcısı
    + yönlendirme adresleri (`docs/SETUP.md` "Google ile giriş"). Not: iOS mağaza yayınında Google ile giriş varsa Apple ile giriş de istenir (App Store 4.8).

### 1.5 E-posta doğrulama
- **Dosyalar:** `app/auth/check-email/page.tsx` (OTP), `app/auth/callback/route.ts` (bağlantı),
  `app/auth/verify-email/page.tsx` (yetim), `components/dashboard/EmailVerificationBanner.tsx`
- **Sorunlar:**
  - ✅ ~~**1.5-S1 [ORTA]**~~ (PKCE bağlantısı da oturumu açık bırakıp /dashboard'a gidiyor; token_hash/access_token yolları giriş CSRF'ine karşı oturumu kapatmaya devam ediyor) OTP yolu kullanıcıyı oturum açık bırakıp `/onboarding`'e, bağlantı yolu oturumu kapatıp `/login`'e götürüyor; iki farklı son durum.
  - ✅ ~~**1.5-S2 [ORTA]**~~ (tekrar etmiyor: canlıda son 30 günün kayıtları 6 haneli kodla onaylanmış; yorum düzeltildi) Kodda "user gets 8" yorumu var, arayüz 6 hane kabul ediyor. Supabase projesinde OTP uzunluğu 8 ise doğrulama imkânsız (doğrulanmadı).
  - ✅ ~~**1.5-S3 [ORTA]**~~ (tekrar etmiyor: Supabase onayı zorunlu tutuyor; onaysız 20 hesabın hiçbiri giriş yapamamış) E-posta onayı zorunlu değil; dashboard yalnızca banner gösteriyor.
  - ✅ ~~**1.5-S4 [DÜŞÜK]**~~ (yetim sayfa silindi) `/auth/verify-email` hiçbir yerden bağlanmıyor, `alert()` kullanıyor.

### 1.6 Onboarding profil formu
- **Dosyalar:** `app/onboarding/page.tsx`, `app/onboarding/actions.ts` (`saveOnboardingProfile`),
  `components/onboarding/{AvatarUploader,BrandForm,InfluencerForm}.tsx`
- **İş:** Profil + (marka için) vergi bilgileri, web sitesi ve kurumsal e-posta. Taslak localStorage'da.
  Kaydettikten sonra influencer `/onboarding/verify`'a, marka `/dashboard`'a gider. Marka için kurumsal e-postaya kod gönderilir.
- **Sorunlar:**
  - ✅ ~~**1.6-S1 [ORTA]**~~ (taslak yalnızca DB'de boş alanları dolduruyor; varsayılanlar birleştirmeden sonra; DB avatarı öncelikli) localStorage taslağı DB değerlerinin üzerine yazıyor; eski taslak yeni profili ezebilir.
  - ✅ ~~**1.6-S2 [DÜŞÜK]**~~ (sabit 'tech' kaldırıldı; kategori yalnızca seçilince yazılıyor, mevcut değer silinmiyor) Marka kategorisi `'tech'` olarak sabit (`page.tsx`).
  - ✅ ~~**1.6-N1**~~ (2026-11-24, kullanıcı kararı: zorunlu telefon, yalnızca platform görür; isteğe bağlı pazarlama izni) Influencer, UGC ve marka için
    telefon numarası onboarding'de zorunlu (web + mobil); numarası olmayan mevcut hesap panele girerken bir kez `/onboarding/phone`'a (mobilde `PhoneGate`)
    gider. Ayarlar'dan değiştirilir (web `PhoneSettings`, mobil Ayarlar). Tablo `user_contacts` istemcilere tamamen kapalı (canlıda, `20261124000020`);
    yazım / okuma `lib/account/user-contact.ts` (service role), biçim `lib/account/phone-shared.ts` (E.164; mobil kopya `constants/phone.js`). Admin kullanıcı ayrıntısında
    "Telefonu göster" (her görüntüleme `privacy_audit_log` `contact_view`). Pazarlama izni ayrı kutu, varsayılan kapalı; geçmişi `consent_records`
    `marketing_sms`. "Verilerimi indir"de var, hesap silmede cascade. SMS doğrulaması yok (`phone_verified_at` hazır, sağlayıcı seçilince). Pazarlama
    iletisinden önce İYS kaydı ve avukat metni gerekir (docs/KVKK.md bölüm 5 madde 2b).
  - ✅ ~~**1.6-S3 [DÜŞÜK]**~~ (onboarding ve profil kayıtlarında ham DB hata metni yerine genel mesaj; avatar/logo adresi sunucuda `lib/profile/avatar-url.ts` ile yalnızca kullanıcının `avatars/{id}/` klasörü veya mevcut değer olarak kabul ediliyor) RLS hata metni kullanıcıya gösteriliyor; `avatar_url` istemciden gelen herhangi bir string.

### 1.7 Onboarding sosyal doğrulama adımı
- **Dosyalar:** `app/onboarding/verify/page.tsx`, `components/onboarding/SocialVerificationStep.tsx`
- **İş:** Doğrulanmış IG/TikTok hesabı olmayan influencer'ı bio kodu akışına sokar (detay 2.1).
- **Sorunlar:** ✅ ~~**1.7-S1 [DÜŞÜK]**~~ (2026-10-10, kullanıcı kararı: tek kaynak `app/legal/page.tsx`; doğrulama ekranlarındaki "Sözleşmeleri" bağlantısı `/legal?tab=terms`'e gidiyor, kısa kopya `lib/legal-constants.ts` ve `LegalModal` silindi. Metinlerin hukuki içeriği avukat yazınca güncellenecek) Yasal metin iki kopya (`lib/legal-constants.ts` ve `app/legal/page.tsx`).

### 1.8 Dashboard layout kapıları
- **Dosyalar:** `app/dashboard/layout.tsx`, `app/dashboard/page.tsx`,
  `components/dashboard/{RejectedScreen,IncompleteProfileBanner,EmailVerificationBanner,BrandLockScreen}.tsx`
- **İş (sırasıyla):** oturum → `users` satırı (yoksa oluşturur) → reddedilmişse RejectedScreen →
  username/full_name yoksa onboarding (2026-11-29'dan beri retten sonra) → DB rolü influencer ve doğrulanmış hesap yoksa `/onboarding/verify` → bannerlar.
- **Sorunlar:**
  - ✅ ~~**1.8-S1 [KRİTİK]**~~ (rol artık `lib/account/viewer-role.ts` ile DB'den; marka/influencer layout'ları eklendi) Rol kaynağı tutarsız. Sidebar, header ve `/dashboard` yönlendirmesi `user_metadata.role`
    okuyor; kullanıcı bunu `auth.updateUser({data:{role:'brand'}})` ile değiştirebilir. Ayrıca
    `/dashboard/brand/*` ve `/dashboard/influencer/*` altında rol koruması yok: doğrulanmış bir influencer marka
    keşif ekranını ve AI önerilerini açabilir. Etkilenen yerler: `app/dashboard/page.tsx:15`, `layout.tsx:24`,
    `brand/discover/page.tsx`, `brand/ai/page.tsx`, `app/profile/actions.ts:26`, Spotlight plan sayfaları, `feedback/thank-you`.
  - ✅ ~~**1.8-S2 [YÜKSEK]**~~ (silmede giriş kaydı önce kilitleniyor; auth silinemezse kilitli kalıyor, `lib/account/account-deletion.ts`) Silinen hesap geri dönebiliyor: profil satırı yoksa layout yeni satır açıyor; `deleteAccount`
    auth silme hatasını yutuyor (bkz. 1.9-S1).
  - ✅ ~~**1.8-S3 [ORTA]**~~ (sorgu/insert hatasında "Tekrar dene" ekranı; çakışmada satır yeniden okunuyor) Insert hatası her zaman `/onboarding`'e yönlendiriyor → olası döngü.
  - ✅ ~~**1.8-S4 [ORTA]**~~ (kilit marka layout'unda merkezi; doğrulanmamış marka yalnızca ana sayfa, profil, ayarlar, rozetler) Marka kilidi merkezi değil; her sayfa `BrandLockScreen`'i kendisi çiziyor, unutan sayfa kilitsiz kalıyor.
  - ✅ ~~**1.8-S5 [ORTA]**~~ (2026-10-26) Reddedilen hesap ret ekranında nedeni göremiyor, itiraz yalnızca e-postayla; mobilde oturum kapatılıp yalnızca toast gösteriliyordu.
    Artık web `RejectedScreen` ve mobil `Rejected` ekranı nedeni ve itiraz formunu gösteriyor (6.10). Mobilde reddedilmiş hesap bildirime dokununca da başka ekrana gitmez.
  - **1.8-N1** (2026-11-29, kullanıcı kararı) **Eksik profilin otomatik reddi:** kayıttan 14 gün sonra hâlâ "onay bekliyor" olan ve
    profil fotoğrafı / logo ya da sosyal medya hesabı (bağlantı veya bağlı hesap) eksik influencer / UGC / marka hesabı saatlik görevde
    reddedilir (`lib/account/incomplete-profiles.ts`, tur başına 20). Vergi levhası aranmaz; profili tam olup admin onayı bekleyenlere dokunulmaz.
    Ret admin reddiyle aynı yoldan: karar kaydı (`missing_info`, sistem kararı `decided_by` boş) + "Hesabınız onaylanmadı" bildirimi +
    itiraz hakkı; itiraz kabul edilirse hesap tekrar "onay bekliyor" olur. Bekleyen eksik profilde bantta eksikler ve son tarih yazar.
    `@testermobilapp` hariç (kural 10). İlk çalıştırma ön izlemesi: 14 günü geçen 3 bekleyen hesaptan 1'i (14 Kasım kayıtlı marka) reddedilecek.
    Mobilde bekleyen hesap bandına son tarih henüz eklenmedi.

### 1.9 Ayarlar (bildirim tercihi, şifre, hesap silme)
- **Dosyalar:** `app/dashboard/{influencer,brand}/settings/page.tsx` (birebir kopya),
  `app/dashboard/influencer/settings/actions.ts`, `components/settings/*`
- **Sorunlar:**
  - ✅ ~~**1.9-S1 [YÜKSEK]**~~ (`lib/account/account-deletion.ts`: kilit → profil → dosyalar → auth; DB kuralı mesajı kullanıcıya gösteriliyor) `deleteAccount` auth kullanıcısını silemezse yalnızca loglayıp başarı dönüyor; kullanıcı tekrar giriş yapabilir.
  - ✅ ~~**1.9-S2 [ORTA]**~~ (avatars ve tax-documents altındaki `{uid}/` dosyaları ve eski kök avatar siliniyor) Hesap silinince storage dosyaları (avatars, feedback-images, tax-documents) silinmiyor (KVKK).
  - ✅ ~~**1.9-S3 [DÜŞÜK]**~~ (hesap silmede şifre tekrar soruluyor; doğrulama oturum saklamayan ayrı istemciyle) Silme modalı "abonelikleriniz iptal edilecek" diyor, Spotlight iptal edilmiyor; şifre tekrar sorulmuyor.
  - ✅ ~~**1.9-S4 [DÜŞÜK]**~~ (hata türüne göre mesaj) `changePassword` her hatayı "en az 6 karakter" olarak raporluyor.
  - ✅ ~~**1.9-S5 [ORTA]**~~ (bildirim e-postaları `email_notifications` tercihlerine uyuyor (teklif, başvuru, mesaj, güncellemeler)) `email_notifications` tercihleri kaydediliyor ama hiçbir kod bu tercihlere göre e-posta göndermiyor (bkz. 5.4).

### 1.10 Destek talepleri (kullanıcı tarafı)
- **Dosyalar:** `components/settings/{SupportSection,SupportTicketForm,SupportTicketsList}.tsx`,
  `app/dashboard/influencer/settings/support/actions.ts`
- **Sorunlar:**
  - ✅ ~~**1.10-S1 [ORTA]**~~ (admin ekranları 10 dk imzalı bağlantı kullanıyor; kova gizli, herkese okuma kuralının silinmesi elle çalıştırılacak) Ekler herkese açık `feedback-images` bucket'ına gidiyor ve public URL alıyor (gizlilik).
  - ✅ ~~**1.10-S2 [DÜŞÜK]**~~ (kullanıcı ve admin aynı sabit kodu görüyor: talep kimliğinin ilk 8 karakteri, `lib/moderation/support-ticket.ts`) "Talep numarası" kullanıcının talep sayısı + 1; saklanmıyor, yarış durumuna açık.
  - ✅ ~~**1.10-S3 [DÜŞÜK]**~~ (yeni talep anında listeye ekleniyor; seçim değişince kanal yeniden açılmıyor) Yeni talep realtime gelene kadar listede görünmüyor; seçim değişince realtime yeniden aboneleniyor.

### 1.11 Geri bildirim
- **Dosyalar:** `app/feedback/page.tsx`, `app/feedback/actions.ts`, `app/feedback/thank-you/page.tsx`
- **Sorunlar:** ✅ ~~**1.11-S1 [ORTA]**~~ (geri bildirim görseli ve destek eki yalnızca feedback-images kovasındaki `feedback-<uuid>` / `support-ticket-<uuid>` adresiyse kaydediliyor, `lib/platform/attachment-url.ts`; destek talebinde ham DB hata metni artık gösterilmiyor) `imageUrl` istemciden gelen herhangi bir URL; `next/image` her host'u optimize ediyor (bkz. 8.5-S1).

### 1.12 Yasal sayfalar
- **Dosya:** `app/legal/page.tsx` (KVKK, şartlar, çerezler — inline JSX)
- **Sorunlar:**
  - ✅ ~~**1.12-S1 [ORTA]**~~ (footer linki `/legal?tab=privacy`; KVKK metni içeriği ayrı iş) Footer `/legal/privacy`'e bağlanıyor, böyle bir rota yok. Metin `lib/legal-constants.ts` ile ikiye bölünmüş; KVKK metni ince.
  - ✅ ~~**1.12-S2 [ORTA]**~~ (2026-10-10, kullanıcı kararı "şimdi ekle": kök layout'ta `components/consent/CookieConsent.tsx` — "Yalnızca zorunlu" / "Tümünü kabul et" + `/legal?tab=cookies` bağlantısı; tercih `im_cookie_consent` birinci taraf çerezinde 12 ay. Sitede zorunlu olmayan tek araç Vercel Speed Insights; artık yalnızca "Tümünü kabul et" sonrası yükleniyor. Banner metni ve çerez politikası **avukat onayından geçmeli**; çerez politikasındaki "Google Analytics" / "pazarlama çerezleri" ifadeleri sitede kullanılmayan araçları anıyor, avukat metniyle düzeltilmeli. Tercihi sonradan değiştirme bağlantısı yok (çerez silinince banner yeniden çıkar); 2026-10-26: alt bilgi ve Ayarlar'daki "Çerez tercihleri" ile eklendi, düğmeler eşitlendi, rıza kaydı, 14.3-S4) Çerez tercihi alınmıyordu; Speed Insights onaysız yükleniyordu.

---

## 2. Influencer / UGC tarafı

Rotalar: `/dashboard/influencer` (+ `/profile`, `/discover`, `/advert`, `/stats`, `/badges`, `/settings`, `/spotlight`),
`/dashboard/offers` (ortak), `/dashboard/spotlight/*`.

### 2.1 Sosyal hesap doğrulama (bio kodu)
- **Dosyalar:** `components/dashboard/{InstagramConnect,TikTokConnect}.tsx`, `app/actions/social-verification.ts`,
  `lib/profile/social-stats.ts`, `utils/{instagram,tiktok}-service.ts`, `app/api/mobile/verify-{instagram,tiktok}`
- **İş:** `IM-xxxxxx` kodu bio'ya konur → Apify kazıması kodu arar → `social_accounts.is_verified=true`, istatistikler,
  `social_account_history`, profil senkronu, `syncBlueTick`. Tüm yazımlar service role ile.
- **Sorunlar:**
  - ✅ ~~**2.1-S1 [KRİTİK]**~~ (kazıma kilidi + saatte 6 deneme + doğrulanmış hesapta günde 1 kullanıcı yenilemesi; migration 20261007000002) Sunucu tarafında sınır yok: her "doğrula/yenile" çağrısı ücretli Apify koşusu (yeniden denemeyle 3'e kadar).
    7 günlük bekleme yalnızca istemcide ve `updated_at`'e bakıyor. Mobil uç noktalar da sınırsız → Apify kredisi tüketme saldırısı.
  - ✅ ~~**2.1-S2 [ORTA]**~~ (gönderi modu boş/hata dönerse profil "details" moduyla alınıyor; gizli/bulunamadı ayrı mesaj) Gönderisi olmayan Instagram hesabı doğrulanamıyor (scraper gönderi yoksa hata atıyor).
  - ✅ ~~**2.1-S3 [ORTA]**~~ (TikTok yenilemesi `social_account_history` yazıyor: takipçi + yaklaşık etkileşim) TikTok yenilemesi `social_account_history` yazmıyor → TikTok grafikleri boş.
  - ✅ ~~**2.1-S4 [ORTA]**~~ (son videoların ortalama beğeni+yorum+paylaşım / takipçi; veri yoksa null. Örnek sayısı `TIKTOK_VIDEO_SAMPLE`, varsayılan 1 = eski maliyet; Profil ekranlarındaki %4.8/%3.0 yedekleri kaldırıldı; mevcut hesaplar sonraki yenilemede düzelir) TikTok etkileşim oranı uydurma: `(toplam beğeni / takipçi) * 10`, 1.5–18.5 aralığına kırpılıyor.
    Bu sayı güven skorunu ve mavi tiki besliyor.
  - ✅ ~~**2.1-S5 [ORTA]**~~ (Apify `authorMeta.id` varsa `tt-id-<id>` kullanılıyor ve başka kullanıcıyla çakışma kontrol ediliyor; yoksa eski biçim) TikTok `platform_user_id` = `tt-${username}`; kimlik değişebilen kullanıcı adına bağlı, başka kullanıcıyla çakışma kontrolü yok.
  - ✅ ~~**2.1-S6 [DÜŞÜK]**~~ (yanıltıcı "Son 21 Gün" / "Son 6 gönderi" etiketleri kaldırıldı) Analiz penceresi (30 gün / 24 gönderi) ile scraper limiti (15) ve arayüz etiketleri ("Son 21 Gün", "Son 6 gönderi") uyuşmuyor.
  - ✅ ~~**2.1-S7 [ORTA]**~~ (aynı doğrulanmış hesap için yeni kod üretilmiyor, doğrulama düşmüyor; farklı hesaba geçiş bilinçli değişiklik) Doğrulanmış hesapta yeniden kod üretmek hesabı doğrulanmamışa çeviriyor; tek hesapsa kullanıcı dashboard'dan kilitlenir.
  - ✅ ~~**2.1-S8 [DÜŞÜK]**~~ (2026-10-09: mobil `select('*')` okumaları açık kolon listesine çevrildi; kolon yetkisi `2026-10-09_mobil_sikilastirma.sql` ile kapanıyor) (2026-10-08: kolon yetkisiyle kapatılamıyor; yayındaki mobil sürüm `social_accounts`'u `select('*')` ile okuyor, kolon kapatılırsa mobil bozulur. Mobil sürümle birlikte. canlıda kontrol edildi: jeton kolonu yok; okunabilen doğrulama kodu başkasının biyografisine yazılamayacağı için işe yaramaz. Düşük) `social_accounts` SELECT herkese açık (`USING(true)`, tüm kolonlar); `verification_code` okunabilir.

### 2.2 Otomatik istatistik yenileme
- **Dosyalar:** `app/dashboard/influencer/page.tsx:104-109` (`refreshIfStale`, beklenmeden), `lib/profile/social-stats.ts`,
  `app/api/cron/refresh-stats/route.ts` (Vercel cron, her gün 09:00 UTC)
- **Sorunlar:**
  - ✅ ~~**2.2-S1 [KRİTİK]**~~ (dashboard yenilemesi aynı kilidi kullanıyor, eşzamanlı ikinci koşu başlamıyor) Dashboard her render'da kilitsiz "ateşle-unut" yenileme başlatıyor; kazıma sürerken her sayfa yenilemesi yeni ücretli koşu demek.
    Serverless'ta beklenmeyen iş yanıt sonrası öldürülebilir.
  - ✅ ~~**2.2-S2 [YÜKSEK]**~~ (yeni koşu en geç 25. saniyede başlar, `maxDuration=60`; iş saatlik göreve de yayıldı) Cron 100 hesaba kadar sırayla senkron Apify koşusu yapıyor, `maxDuration` yok → birkaç hesaptan sonra zaman aşımı.
  - ✅ ~~**2.2-S3 [ORTA]**~~ (eşik artık 3 günden eski veri) Cron eşiği "bugün 09:00'dan eski", cron da 09:00'da koşuyor → her hesap her gün bayat sayılıyor (3 günlük kuralla çelişiyor).

### 2.3 OAuth ile hesap bağlama (Meta / TikTok)
- **Dosyalar:** `app/api/auth/{instagram,tiktok}/{login,callback}/route.ts`, `utils/meta-service.ts`, `utils/tiktok-service.ts`,
  `lib/account/oauth-state.ts` (CSRF state — sağlam), tetikleyici `components/influencer/ProfileForm.tsx`
- **Karar (2026-10-10):** OAuth mobil uygulamanın mağaza yayınından **sonra** açılacak; 2.3-S2/S3/S4 ve 3.13'teki kod/OAuth ayrımı o zaman.
- **Sorunlar:**
  - ✅ ~~**2.3-S1 [YÜKSEK]**~~ (ProfileForm da "Çok Yakında"; login rotaları `SOCIAL_OAUTH_ENABLED=true` olmadan başlamıyor) Dashboard bu bağlantıları "Çok Yakında" diye kapalı gösteriyor ama ProfileForm canlı link veriyor.
  - **2.3-S2 [YÜKSEK]** (OAuth kapatıldığı için etkisiz; açılmadan önce `user.info.profile` kapsamı + `username` alanı gerekli. Canlıda OAuth ile bağlanmış hesap yok) TikTok OAuth kullanıcı adı yerine `display_name` kaydediyor, `syncBlueTick` çağırmıyor; sonraki yenileme yanlış hesabı kazıyor.
  - **2.3-S3 [ORTA]** Meta yolu `platform_user_id`'yi Graph business id ile yazıyor (Apify IG pk yazıyor) → aynı IG hesabı iki kullanıcıya bağlanabilir.
    `last_scraped_at` set edilmiyor, diğer kullanıcılarla çakışma kontrolü yok.
  - **2.3-S4 [DÜŞÜK]** Token'lar saklanmıyor (OAuth kazımaya göre bir şey katmıyor); `video.list` kapsamı kullanılmıyor.

### 2.4 Mavi tik (`verified-account`)
- **Dosyalar:** `lib/badges/blue-tick-rules.ts`, `lib/badges/blue-tick.ts` (`syncBlueTick`, `sweepBlueTicks`),
  `components/dashboard/BlueTickProgressCard.tsx`, migration `20261006000002_blue_tick_rules.sql`
- **Kural:** aktif Spotlight + doğrulanmış hesap + 30 günden taze istatistik + 10k+ takipçi + güven skoru ≥ 80.
  Admin istisnası `users.blue_tick_override`. Rozet her zaman ilk sırada gösterilir.
- **Sorunlar:**
  - ✅ ~~**2.4-S1 [ORTA]**~~ (kart artık `evaluateBlueTick` sonucunu gösteriyor: aynı hesap, aynı skor, süresi kontrol edilmiş Spotlight) Kural en çok takipçili hesabı (TikTok olabilir) kullanıyor; dashboard TrustScoreCard yalnızca Instagram'ı kullanıyor → iki kart farklı skor gösterebilir.
  - ✅ ~~**2.4-S2 [ORTA]**~~ (4.3-S1 ile: süresi dolan Spotlight saatlik görevde kapanıyor) Spotlight süresi dolanlar `spotlight_active=true` kaldığı için mavi tik kuralını geçmeye devam ediyor (bkz. 4.3-S1).
  - ✅ ~~**2.4-S3 [DÜŞÜK]**~~ (yorumlar güncel kurala göre yazıldı) Eski yorumlar tiki bio doğrulamaya bağlı anlatıyor (`badgeAwarding.ts`, `InfluencerGridCard.tsx`).

### 2.5 Güven skoru ve eşleşme skoru
- **Dosyalar:** `utils/matching.ts`, `components/dashboard/TrustScoreCard.tsx`; mobilde ayrı kopya `mobile-app/utils/calculation.js`
- **Sorunlar:**
  - ✅ ~~**2.5-S1 [YÜKSEK]**~~  `TrustScoreCard.tsx:160-166` yüzde değeri (ör. 3.5) `0.01..0.10` aralığıyla karşılaştırıyor; "Sağlıklı Etkileşim" yalnızca ölü hesaplarda yanıyor.
  - ✅ ~~**2.5-S2 [ORTA]**~~ (Spotlight olmayana öneri verisi hiç gönderilmiyor, yer tutucu kartlar) Spotlight olmayanlarda kart bulanık ama skor istemciye gönderiliyor.
  - ✅ ~~**2.5-S3 [DÜŞÜK]**~~ (skor render başına bir kez) `InfluencerGridCard` skoru her render'da 4 kez hesaplıyor; `verification_status` parametresi yok sayılıyor.

### 2.6 Profil tamamlama
- **Dosyalar:** `utils/profileCompletion.ts`, `components/dashboard/ProfileCompletionCard.tsx`
- **Sorunlar:**
  - ✅ ~~**2.6-S1 [ORTA]**~~ (kullanıcı kendi rozetlerini değerlendirtebiliyor; başkası için admin gerekir) Kart admin‑only `/api/award-badges`'e POST atıyor → kullanıcı hep 403 alıyor, otomatik rozet yolu ölü.
  - ✅ ~~**2.6-S2 [DÜŞÜK]**~~ (2026-10-09: doğrulanan hesap profil linkine yazıldığı için tamamlamada sayılıyor; telefon/e-posta görevi tasarımda yok, eklenmeyecek) Tamamlama doğrulanmış hesapları değil elle girilen `social_links`'i sayıyor; `phone`/`email` görevleri hiç üretilmiyor.

### 2.7 Profil düzenleme
- **Dosyalar:** `components/influencer/ProfileForm.tsx`, `app/dashboard/influencer/profile/actions.ts`,
  `utils/{socialLinkValidation,usernameValidation}.ts`, `/api/check-username`
- **Sorunlar:**
  - ✅ ~~**2.7-S1 [ORTA]**~~ (doğrulanmış Instagram/TikTok linki formda kilitli ve sunucuda doğrulanmış kullanıcı adından yazılıyor) Instagram link alanı hesap doğrulandıktan sonra da düzenlenebilir (TikTok kilitli); `social_links.instagram` doğrulanmış kullanıcı adından sapabilir.
  - ✅ ~~**2.7-S2 [ORTA]**~~ (avatar artık `{uid}/` klasörüne yükleniyor) Avatar bucket köküne rastgele adla yükleniyor; avatars politikası `{uid}/` klasörü istiyor (bkz. 7.5-S1).
  - ✅ ~~**2.7-S3 [DÜŞÜK]**~~ (eksik kolon try/catch'leri ve e-posta ayarlarındaki 42703 dalı silindi) Tüm güncelleme yükü `console.log` ile loglanıyor; eksik kolon için kalıntı try/catch.

### 2.8 Vitrin görünürlüğü (`is_showcase_visible`, "Vitrin Modu")
- **Dosyalar:** `components/dashboard/SpotlightToggleCard.tsx`, `app/dashboard/influencer/actions.ts` (`toggleShowcaseVisibility`)
- **Sorunlar:**
  - ✅ ~~**2.8-S1 [ORTA]**~~ (kolon açılsa bile keşif doğrulanmış hesap şartını sunucuda uyguluyor, 2.8-S2) Kolon istemci beyaz listesinde; kullanıcı REST ile doğrudan açıp aksiyonun kontrollerini atlayabilir.
  - ✅ ~~**2.8-S2 [ORTA]**~~ (keşif listeleri doğrulanmış sosyal hesabı olmayanları göstermiyor; favoriler/listeler göstermeye devam ediyor) Varsayılan `true`; hesap bağlamamış doğrulanmış influencer'lar keşifte görünüyor, kart "Pasif" diyor.
  - ✅ ~~**2.8-S3 [DÜŞÜK]**~~ (bildirim metni vitrin modu için düzeltildi) Her açılışta "Spotlight Üyeliğiniz Aktifleşti!" bildirimi gidiyor (ücretsiz vitrin ile ücretli Spotlight karışmış).

### 2.9 İstatistik kartı ve "AI analiz"
- **Dosyalar:** `components/profile/InfluencerStats.tsx`, `app/actions/ai-analysis.ts`
- **Sorunlar:**
  - ✅ ~~**2.9-S1 [ORTA]**~~ (2026-10-10, kullanıcı kararı "dürüst metin": sahte 800 ms bekleme ve rastgele seçim kaldırıldı, aynı istatistik aynı yorumu verir; arayüzde "AI/yapay zeka" ifadeleri "akıllı eşleştirme / profil analizi" oldu (marka AI sayfası, Spotlight sayfaları, ana sayfa SSS ve özellikler)) "AI analiz" yerel kural motoru + rastgele karıştırma + sahte 800 ms gecikme; LLM yok. Pazarlama dili yanıltıcı.
  - ✅ ~~**2.9-S2 [ORTA]**~~ (seviye tek yerden: `lib/spotlight/subscription-tier.ts` (süre ve onay kontrollü, Pro planı tanıyor; eski `pro`/`elite` eşlemesi kaldırıldı). Markaların ücretsiz BRAND_PRO alması ürün kararı olarak 3.13'te) Her marka ücretsiz BRAND_PRO seviyesini alıyor; seviye eşlemesi dosyalar arasında farklı (`ipro`/`mpro`, eski `pro`/`elite`).
  - ✅ ~~**2.9-S3 [DÜŞÜK]**~~ (`statsPayload.changes` hiçbir ekranda okunmuyor, yazılmaması bir şeyi bozmuyor; `match_score` / `profile_coach` "Çok yakında" ürün kararı. TikTok metni düzeltilmişti) ("TikTok Resmi Entegrasyonu Aktif" → "Herkese açık TikTok profilinden alındı") `match_score` / `profile_coach` "Çok yakında" ile kapalı; `statsPayload.changes` hiç yazılmıyor; "TikTok Resmi Entegrasyonu Aktif" yazısı yanlış.

### 2.10 İstatistik geçmişi
- **Dosyalar:** `app/dashboard/influencer/stats/page.tsx`, `components/dashboard/StatsHistory.tsx`
- **Sorunlar:** ✅ ~~**2.10-S1 [YÜKSEK]**~~  `social_accounts...eq('user_id').single()` platform filtresi yok; IG + TikTok'u olan kullanıcı "Hesap Bulunamadı" görüyor.

### 2.11 Influencer vitrini (diğer influencer'ları gezme)
- **Dosyalar:** `app/dashboard/influencer/discover/page.tsx`, `components/discover/{DiscoverGrid,ProfileCard}.tsx` (yeni görünüm, 2026-10-14)
- **Sorunlar:** ✅ ~~**2.11-S1 [ORTA]**~~ (sayfa marka keşfiyle aynı `getEnrichedInfluencers`'ı kullanıyor: yalnızca doğrulanmış hesap istatistikleri; Spotlight süresi `hasActiveSpotlight` ile; "Vitrinde görünmüyorsun" uyarısı doğrulanmış hesaba bakıyor. Sayfalama 3.2-S2 ile birlikte) İstatistik `userAccounts[0]`'dan, doğrulanmamış olabilir; sayfalama yok; Spotlight süresi kontrol edilmiyor.
  - ✅ ~~**2.11-N1**~~ (2026-10-14, yeni görünüm) "Vitrinde görünmüyorsun" uyarısı kaldırıldı: influencer paneli doğrulanmış sosyal hesabı olmayanı zaten almadığı için hiç görünemiyordu (ölü arayüz, docs/REDESIGN.md).

### 2.12 İlanlara başvuru
- **Dosyalar:** `app/dashboard/influencer/advert/{page,actions}.ts(x)`, `components/dashboard/{InfluencerAdvertTabs,AdvertProjectsList,AdvertApplicationsList}.tsx`
- **Sorunlar:**
  - ✅ ~~**2.12-S1 [ORTA]**~~ (aksiyon rol ve son başvuru gününü kontrol ediyor; DB kuralı `20261007000005`) `applyToAdvert` rol ve son tarih kontrolü yapmıyor.
  - ✅ ~~**2.12-S3 [ORTA]**~~ (2026-10-09, yeni bulgu) Başvuru kartlarında durum (Beklemede / Ön Listede / Kabul / Red) hiç gösterilmiyordu; etiketler tanımlı ama kullanılmıyordu. Kartın sağ üstünde gösteriliyor; yalnızca ölü bir durumu besleyen oda başına mesaj kanalları kaldırıldı.
  - ✅ ~~**2.12-S2 [DÜŞÜK]**~~ (influencer başvuru kartında "Başvuruyu Geri Çek"; yalnızca bekleyen başvuru, DB kuralıyla uyumlu. Açık ilanların sayfalaması 3.2-S2 ile birlikte) `cancelApplication` hiçbir yerden çağrılmıyor; tüm açık ilanlar sayfalamasız yükleniyor.

### 2.13 Gelen teklifler (influencer)
- **Dosyalar:** `app/dashboard/offers/page.tsx`, `components/dashboard/{OffersManager,OfferActivityCard,OfferActionButtons}.tsx`,
  `app/dashboard/influencer/offers/actions.ts` (`updateOfferStatus`), `.../dismiss/actions.ts`
- **Sorunlar:**
  - ✅ ~~**2.13-S1 [ORTA]**~~ (kullanıcı kararı: davranış aynı, buton "Markayla görüş"; sohbet odasını açıp kullanıcıyı oraya götürüyor, markaya bildirim gidiyor) (bilinçli görünüyor: teklif beklemede kalır, görüşmek için sohbet açılır; ürün kararı bekliyor) "Beklet" durumu kaydedilmiyor ama sohbet odası yine açılıyor.
  - ✅ ~~**2.13-S2 [DÜŞÜK]**~~ (gizle/seçim kanalları yeniden açmıyor; oda kanalları oda listesine bağlı; `InfluencerOffersFeed` silindi, tip `OffersManager`'a taşındı) `OffersManager` her "gizle"de realtime'a yeniden aboneleniyor; `undismissOffer` ve `InfluencerOffersFeed` ölü.

---

## 3. Marka tarafı ve pazar yeri

Rotalar: `/dashboard/brand` (+ `/discover`, `/favorites`, `/inflist/[id]`, `/ai`, `/offers`, `/advert`, `/profile`, `/badges`, `/settings`).
Marka layout'u ve rol koruması yok (bkz. 1.8-S1).

### 3.1 Marka ana paneli
- **Dosyalar:** `app/dashboard/brand/page.tsx`, `BrandPipelineCard`, `ProfileCompletionCard`, `InfluencerGridCard`,
  `InflistManager`, `BrandOffersList`, `BrandVerificationCard`
- **Sorunlar:**
  - ✅ ~~**3.1-S1 [ORTA]**~~ (öneriler yalnızca Spotlight markası için hesaplanıyor; diğerlerine boş iskelet, `lib/spotlight/spotlight-access.ts`) Spotlight olmayan markaya AI önerileri hesaplanıp gönderiliyor, yalnızca CSS ile bulanıklaştırılıyor (premium veri DOM'da).
  - ✅ ~~**3.1-S2 [DÜŞÜK]**~~ (users realtime yayınında değil, olay hiç gelmiyordu; sekmeye dönünce durum yeniden okunuyor) `BrandVerificationCard` kolon kısıtlı `users` tablosunu realtime dinliyor; olay sessizce gelmeyebilir (doğrulanmadı).

### 3.2 Keşfet (influencer ızgarası)
- **Dosyalar:** `discover/page.tsx`, `components/discover/{DiscoverGrid,ProfileCard,AddToListModal,SimilarProfilesModal,BrandDiscoverHeader}.tsx`
- **Sorunlar:**
  - ✅ ~~**3.2-S1 [ORTA]**~~ (favoriler ve liste sayfaları aktif Spotlight planını geçiriyor) Favoriler ve Inflist sayfaları `spotlightPlan` geçmiyor → Pro markalarda bile PRO filtreleri kilitli.
  - ✅ ~~**3.2-S2 [ORTA]**~~ (kullanıcı kararı: kota şimdilik yok; keşfet ızgarası 24'er profil, "Daha fazla göster") (ertelendi: <100 influencer; 3.13-N4 "ücretsiz markaya kota" tasarımıyla birlikte yapılacak) Her şey tek seferde yükleniyor (sayfalama yok); "1,2K" gibi metin istatistikler istemcide ayrıştırılıyor.
  - ✅ ~~**3.2-N1 [ÖZELLİK]**~~ (2026-10-14, kullanıcı onayı: ortak kural `lib/discovery/discover-filters.ts` — şehir (`users.city`, il listesi `utils/turkishCities.ts`
    yazımıyla; canlıda değerler temiz), platform, üretici türü, takipçi aralığı, etkileşim oranı aralığı (aralıklar aynı hesapta sağlanmalı; platform
    seçiliyse o platformun hesabı), sıralama (takipçi çok/az, etkileşim; Spotlight profiller önde) ve Spotlight Pro filtreleri ("Verisi olanlar",
    "Mavi tikli"). Mobil liste sunucuda süzülür: `listDiscoverProfiles` (`/api/mobile/discover?city=&platform=&creatorType=&minFollowers=&maxFollowers=&minEngagement=&maxEngagement=&sort=&withData=1&blueTick=1`);
    şehir ve üretici türü SQL'de, diğerleri doğrulanmış hesaplarla; çark açıkken yalnızca çarktaki profiller içinde (küme genişlemez). Pro filtreleri
    sunucuda yalnızca aktif Spotlight Pro izleyicide uygulanır (yanıtta `proFilters`). Web ızgarası yetkili listeyi aynı kuralla süzer (şehir seçici,
    takipçi ve etkileşim min–maks kutuları). Mobil Keşfet web'e eşitlendi: "Filtreler" paneli (platform, üretici türü, şehir, aralıklar, Pro filtreleri
    kilitli/açık), sıralama çipleri. Cinsiyet filtresi yok (veri yok). Şema değişikliği yok; ~150 satırda indeks gerekmedi) Keşifte şehir, takipçi ve etkileşim
    filtresi yoktu; mobil Keşfet'te platform, üretici türü ve sıralama yoktu.

### 3.3 Favoriler
- **Dosyalar:** `app/dashboard/brand/favorites/page.tsx`, `app/actions/favorites.ts`, ortak `lib/discovery/favorites.ts`, mobil `/api/mobile/favorites` (3.17-N5)
- **Sorunlar:** ✅ ~~**3.3-S1 [ORTA]**~~ (toggle tüm eşleşen satırlara bakıyor; tekil indeks `20261007000010` canlıda uygulandı) `favorites` tablosundaki UNIQUE kısıtı bir migration'da düşürülmüş; tekrar varsa `.single()` hata verip
  silmek yerine bir kopya daha ekliyor.

### 3.4 Inflist (adlandırılmış listeler)
- **Karar (7 Ekim):** listeler favoriler sayfasında (`/dashboard/brand/favorites`) favorilerle birlikte yönetilir; marka panelindeki ayrı bölüm kaldırıldı.
- **Dosyalar:** `components/discover/ListsManager.tsx`, `components/discover/AddToListModal.tsx`, `inflist/[id]/page.tsx`, `app/actions/favoriteLists.ts`, ortak `lib/discovery/favorites.ts` (Spotlight kilidi, 3.17-N5)
- **Sorunlar:**
  - ✅ ~~**3.4-S1 [ORTA]**~~ (karar: listeler şimdilik ücretsiz, kilit kaldırıldı; ileride Spotlight, bkz. 3.13-N5) Spotlight kısıtı yalnızca istemcide (aksiyonlar ve detay sayfası kontrol etmiyor).
  - ✅ ~~**3.4-S3 [ORTA]**~~ (2026-10-09, yeni bulgu) Listeye ekleme penceresinde çöp kutusu silinecek listeyi seçiyor ama onay penceresi hiç çizilmediği için liste silinemiyordu. Onay penceresi bağlandı.
  - ✅ ~~**3.4-S2 [DÜŞÜK]**~~ (liste adı sunucuda kırpılıp 1–50 karakter doğrulanıyor; ham hata metni gösterilmiyor; `InflistCard` ve `getLists` silindi. Liste yönetim sayfası ürün kararı olarak açık) "Tümünü Yönet" favoriler sayfasına gidiyor, liste yönetim sayfası yok; isim sunucuda doğrulanmıyor;
    revalidate yanlış yolu hedefliyor; `InflistCard.tsx` ve `getLists` ölü.

### 3.5 AI öneriler (marka)
- **Dosyalar:** `app/dashboard/brand/ai/page.tsx`, `utils/fetchInfluencers.ts` (`getAIRecommendations`), `utils/matching.ts`
- **Sorunlar:**
  - ✅ ~~**3.5-S1 [ORTA]**~~ (Spotlight yoksa sayfa plan ekranına yönlendiriyor; sezgisel skor/LLM yok notu sürüyor) Sayfada Spotlight kontrolü yok (yalnızca link Spotlight'a gösteriliyor); LLM yok, sezgisel skor.
  - ✅ ~~**3.5-S2 [DÜŞÜK]**~~ (2026-10-10: metin düzeltmesi + `lib/discovery/category-map.ts` marka sektörü → birincil ve ilgili influencer kategorileri; öneri sorgusu eşlenen kategorilerle, onaylı/vitrinde/doğrulanmış sosyal hesaplı profillerle ve en fazla 200 adayla çalışıyor (teknoloji markası için aday 1 → 42); puan: birincil 40, ilgili 25; eski mobil etiketleri ("Moda") anahtara çevriliyor; `getEnrichedInfluencers` kimlikleri 100'lük parçalarla sorguluyor; listeler değişmedi) "%95+ uyumlu" sabit iddia; marka ve influencer kategorileri farklı listelerden geldiği için eşleşme genelde boş havuza düşüyor; sınırsız `.in('id', ids)`.

### 3.6 Teklifler (marka → influencer)
- **Dosyalar:** `components/profile/OfferModal.tsx` → `app/profile/actions.ts` (`createOffer`), `brand/offers/page.tsx`,
  `components/dashboard/BrandOffersList.tsx`, `brand/offers/dismiss/actions.ts`; geri çekme / düzenleme (2026-10-14): `lib/offers/offers.ts`
  (`withdrawOfferAs`, `editOfferAs`), `brand/offers/actions.ts`, `/api/mobile/offers/[id]` (PATCH / POST), mobil `JobsScreen`; migration `20261014000020_offer_withdraw_edit.sql`
- **Sorunlar:**
  - ✅ ~~**3.6-S1 [ORTA]**~~ (rol DB'den, `fetchAccountRole`) `createOffer` rol kontrolünü `user_metadata.role` ile yapıyor (DB politikası asıl korumayı sağlıyor),
    bütçe NaN/negatif kontrolü yok, alıcının influencer olduğu kontrol edilmiyor.
  - ✅ ~~**3.6-S2 [YÜKSEK]**~~ (5.4-S1 ile: yeni teklifte site içi bildirim + e-posta) Influencer'a yeni teklif için bildirim veya e-posta gitmiyor (bkz. 5.4-S1).
  - ✅ ~~**3.6-S5 [KRİTİK]**~~ (2026-10-09, yeni bulgu) Teklif penceresi 2026-01-06'dan beri olmayan `payment_type` kolonuna yazıyordu: webden hiçbir teklif kaydedilemedi (son teklif 2026-01-04). Kolon `20261009000004` ile ekleniyor; kod kolon yokken de kaydediyor. Bütçe, kampanya adı ve alıcı rolü sunucuda doğrulanıyor.
  - ✅ ~~**3.6-S6 [DÜŞÜK]**~~ (kolon canlıda; influencer ve marka teklif ekranlarında "Bütçe (nakit)" / "Barter (ürün değeri)") Teklif listelerinde ödeme türü (nakit / barter) gösterilmiyordu.
  - ✅ ~~**3.6-S3 [ORTA]**~~ (sayımlar paralel ve yalnızca `count` dönüyor; okundu bilgisi 5.3-S1 ile metadata'dan) Okunmamış sayıları N+1 sorgu; okundu bilgisi hiç temizlenmiyor (bkz. 5.3).
  - ✅ ~~**3.6-S4 [DÜŞÜK]**~~ (`rooms` kanalı `brand_id` ile filtreli; `undismissInfluencer` ve `'hold'` daha önce kaldırılmıştı) `rooms` INSERT realtime kanalı filtresiz; `undismissInfluencer` için arayüz yok; `'hold'` tipi eksik.
  - ✅ ~~**3.6-N1 [ÖZELLİK]**~~ (2026-10-14, kullanıcı onayı: teklif geri çekme. Yeni durum `withdrawn` (+ `withdrawn_at`), `offers_status_check` genişletildi.
    `withdrawOfferAs` (`lib/offers/offers.ts`): yalnızca marka, yalnızca kendi gönderdiği ve hâlâ bekleyen (süresi dolmamış) teklif; kabul / red / süresi dolmuş
    geri çekilemez. Yazım service role ile, rol + sahiplik kontrolünden sonra ve yalnızca `status = pending` + 7 günü geçmemiş satıra. Influencer'a site içi +
    push bildirim (`offer_withdrawn`, e-posta yok). Influencer listesinde "Tümü"/işlem listesinden çıkar, "Düşen" filtresinde "Marka geri çekti" (web) /
    "Süresi dolan / geri çekilen teklifleri göster" (mobil); yanıt sunucuda reddedilir. **Kota:** geri çekilen teklif ücretsiz marka günlük/aylık hakkından
    düşmez (sayım `lib/discovery/brand-limits.ts` ve `enforce_brand_offer_limits` tetikleyicisinde `created_at` ile, durumdan bağımsız). Web: İşler > teklif
    ayrıntısında "Geri çek" (onay penceresi); mobil: İşler ekranı teklif ayrıntısı, `POST /api/mobile/offers/[id]` `{action:'withdraw'}`) Marka gönderdiği teklifi geri alamıyordu.
  - ✅ ~~**3.6-N2 [ÖZELLİK]**~~ (2026-10-14, kullanıcı onayı: teklif düzenleme. `editOfferAs`: bekleyen teklifte kampanya adı, tür, bütçe, nakit/barter, mesaj;
    doğrulama `validateOfferFields` (yeni teklifle aynı). **7 günlük süre yeniden başlamaz** (`created_at` değişmez), kotaya yeni teklif sayılmaz, `edited_at`
    yazılır, "düzenlendi" etiketi (web influencer listesi/ayrıntısı/ana sayfa, marka ayrıntısı; mobil kart + ayrıntı). Değişiklik yoksa yazım ve bildirim yok.
    Influencer'a site içi + push (`offer_edited`). Eski koşullarla kabulü önlemek için yanıt ekrandaki `edited_at`'i gönderir (`seenEditedAt`); marka o arada
    düzenlediyse kabul "Marka bu teklifi az önce düzenledi" hatasıyla reddedilir ve liste yenilenir. Web: İşler > teklif ayrıntısında "Düzenle" penceresi
    (server action `app/dashboard/brand/offers/actions.ts`); mobil: İşler ekranında "Teklifi düzenle" sayfası, `PATCH /api/mobile/offers/[id]`) Marka teklifini düzeltemiyordu.
  - ✅ ~~**3.6-S7 [ORTA]**~~ (2026-10-14, yeni bulgu; `20261014000020`, canlıda) `offers` güncelleme koruması (`secure_offers_final`) istemci oturumunun
    `created_at` (7 günlük süreyi uzatma), `sender_user_id` / `receiver_user_id` (teklifi başkasına taşıma), `campaign_type` ve `payment_type` değiştirmesine
    izin veriyordu; anon'un da tüm yazma yetkileri vardı. Artık istemci yalnızca `status` kolonunu güncelleyebilir (kolon yetkisi) ve yalnızca alıcı influencer,
    bekleyen teklifte `accepted` / `rejected` yapabilir; içerik, kimlik ve tarih kolonları donuk; `withdrawn` / `expired` yalnızca sunucudan. Geri çekme ve
    düzenleme service role ile. Rollback'li denemeyle doğrulandı (influencer `withdrawn`/`expired` yapamaz, bütçe/tarih yazamaz; marka durum ve mesaj
    değiştiremez; service role geri çeker; geri çekilen teklif kabul edilemez; normal kabul çalışır).
  - ✅ ~~**3.6-S8 [DÜŞÜK]**~~ (2026-10-14, kullanıcı kararı; `20261014000050`, canlıda) "Markayla görüş" ile açılmış teklif odası teklif geri çekilince açık
    kalıyordu. Artık geri çekmede (`withdrawOfferAs` → `lib/messaging/room-close.ts`, service role) oda kapanır (`rooms.closed_at` / `closed_reason = offer_withdrawn`)
    ve odaya "Marka teklifini geri çekti." sistem mesajı (`messages.is_system`) yazılır; geçmiş görünür, iki taraf da yazamaz. Web sohbet (aynı kişiyle
    birleşik görünüm) yeni mesajı en son yazışılan **açık** odaya gönderir; bütün odalar kapalıysa yazma alanı kapalı + açıklama; sistem mesajı ortada.
    Mobil Mesajlar ekranında aynı. `sendMessageAs` kapalı odayı reddeder. DB yedeği: istemci oturumu kapalı odaya mesaj ekleyemez, sistem mesajı yazamaz,
    kapalı oda açamaz, geri çekilmiş teklif için yeni oda açamaz (`enforce_room_open_on_message`, `enforce_room_insert_state`); rooms'ta istemci
    UPDATE politikası zaten yok. Rollback'li denemeyle doğrulandı (kapalı odaya ekleme reddedildi, açık odada mesaj gidiyor ve `is_system` false'a
    çevriliyor, istemci odayı yeniden açamıyor, geri çekilmiş teklife oda açılamıyor). **Not:** reddedilen teklifin odası (Markayla görüş sonrası red)
    bilerek değişmedi, açık kalır.

### 3.7 İlanlar (advert projects / kampanyalar)
- **Dosyalar:** `brand/advert/page.tsx`, `influencer/advert/page.tsx`, `components/adverts/*` (yeni görünüm, 2026-10-14), `lib/adverts/adverts-shared.ts`,
  `components/dashboard/AdvertPerformanceChart.tsx`, `brand/advert/actions.ts`, `app/actions/analytics.ts`
- **Sorunlar:**
  - ✅ ~~**3.7-S1 [YÜKSEK]**~~ (mevcut kapak korunuyor) İlan düzenleme bozuk: düzenlemede `heroImage` boşaltılıyor, kaydetme "Kapak fotoğrafı zorunlu" diye reddediyor.
  - ✅ ~~**3.7-S2 [YÜKSEK]**~~ (payment_type/custom_questions okunuyor, açıklama ezilmiyor) Düzenlemede veri kaybı: sayfa `payment_type`, `custom_questions`, `description` seçmiyor → barter ilan nakde dönüyor, açıklama `''` ile eziliyor.
  - ✅ ~~**3.7-S3 [ORTA]**~~ (`getAnalyticsStats` Spotlight kontrolü yapıyor) Analitik yalnızca istemcide kısıtlı; `getAnalyticsStats` Spotlight kontrolü yapmıyor.
  - ✅ ~~**3.7-S4 [DÜŞÜK]**~~ (brandIsSpotlight süre kontrollü dolduruluyor; kapak silme yolu adresten çıkarılıyor) Topluluk sekmesinde `brandIsSpotlight` hiç set edilmiyor (sıralama işlemiyor); liste sınırsız; silmede dosya yolu `split('/').pop()`.
  - ✅ ~~**3.7-S5 [DÜŞÜK]**~~ (2026-10-15, `claude/open-adverts`: ilan formunda (web `AdvertForm`, mobil `BrandAdvertsScreen`) kategori seçici —
    `INFLUENCER_CATEGORIES` + "Genel (her kategori)"; DB'ye anahtar yazılır (`beauty`, `general`). `saveAdvertAs` listede olmayan değeri reddeder
    (düzenlemede değiştirilmemiş eski metin korunur). Ekranda `advertCategoryLabel` (web `utils/categories.ts`, mobil `constants/categories.js`).
    Influencer ana sayfasında (web + mobil) "Kategorine uygun ilanlar": aynı kategori + Genel ilanlar önce, sonra en yeniler. Eski değerlerin eşlemesi
    (Genel → general, Çanta / Çanta -Cüzdan → fashion, Bakım → beauty; 7 ilan) `20261015000021` dosyasında; PR #94 yayına girdikten sonra
    2026-10-15'te canlıya uygulandı (general 4, fashion 2, beauty 1)) İlan kategorisi serbest metin (`AdvertForm` metin kutusu, varsayılan "Genel"); influencer kategorileriyle
    (`utils/categories.ts`) yapısal eşleşme yok. Bu yüzden influencer ana sayfasında "kategorine uygun ilanlar" yapılamadı ("Yeni ilanlar"
    gösteriliyor); ilan alarmı anahtar kelimeyle çalışıyor. Öneri: ilan formunda kategori seçici (`INFLUENCER_CATEGORIES`), eski değerler için eşleme. (2026-10-14, yeni görünüm çalışması)
  - ✅ ~~**3.7-S6 [DÜŞÜK]**~~ (2026-10-15, `claude/open-adverts`: başvuru formunda (web `AdvertDetail`, mobil `ProposalsScreen`) her soru için alan —
    metin, tek seçim, çoklu seçim; soruya "Yanıt zorunlu" seçeneği (varsayılan açık, eski sorular zorunlu sayılır). `applyToAdvertAs` → `validateAnswers`:
    zorunlu boş olamaz, seçenekler ilandaki listeden, metin en fazla 1000 karakter, ilanda olmayan soru yok sayılır; soru metni yanıtla birlikte
    `advert_applications.answers` (jsonb, dizi, en fazla 10 öğe / 20 KB CHECK) kolonuna yazılır. Marka başvuru listesinde (web `ApplicationsPanel`,
    mobil başvuru kartı) ve influencer'ın kendi başvurusunda yanıtlar görünür. Migration `20261015000020` canlıda, rollback'li denemeyle doğrulandı) İlan "özel soruları" (`custom_questions`) yanıtlanamıyor: marka soru ekleyebiliyor ama başvuru formunda (web + mobil) yanıt alanı ve
    `advert_applications`'ta yanıt kolonu yok. Yeni görünümde sorular ilan ayrıntısında gösteriliyor, influencer'dan yanıtları niyet mesajına eklemesi isteniyor.
    Kalıcı çözüm SQL ister: `advert_applications.answers jsonb` + `applyToAdvertAs` doğrulaması + marka başvuru satırında gösterim. (2026-10-14)
  - ✅ ~~**3.7-S7 [ORTA]**~~ (2026-10-14, yeni bulgu) Web ilan formundaki "Diğer" ödeme türü `saveAdvertAs`'ta nakde çevriliyordu. Artık `cash` / `barter` / `other` korunuyor.
  - ✅ ~~**3.7-S8 [ORTA]**~~ (2026-10-14, yeni bulgu) `saveAdvertAs` istemciden gelen `custom_questions` JSON'unu, platform/teslimat listelerini ve son başvuru
    tarihini olduğu gibi yazıyordu. Artık sorular en fazla 5, bilinen türler (metin / tek seçim / çoklu seçim), seçenekli soruda en az 2 seçenek; listeler
    yalnızca metin (en fazla 15 öğe, 80 karakter); tarih YYYY-AA-GG; para birimi 3 harf. Web ve mobil aynı kod.

### 3.8 Başvuru değerlendirme (marka)
- **Dosyalar:** `components/adverts/ApplicationsPanel.tsx`, `brand/advert/actions.ts` (`getBrandApplicationsAdmin`, `updateApplicationStatus`, `getOrCreateAdvertApplicationRoom`)
- **Sorunlar:**
  - ✅ ~~**3.8-S1 [ORTA]**~~ (okuma ve durum güncelleme oturum istemcisiyle; canlı RLS markaya yalnızca kendi ilanlarının başvurularını açıyor) Okumalar "RLS sorunu için geçici çözüm" olarak service role ile; sahiplik kodda kontrol ediliyor ama RLS devre dışı kalmış.
  - ✅ ~~**3.8-S2 [ORTA]**~~ (yalnızca bu başvurunun odası yeniden kullanılıyor; başvuru durumu artık 'pending'e çekilmiyor) `getOrCreateAdvertApplicationRoom` çift arasındaki herhangi bir odayı yeniden kullanıyor, `rooms` UPDATE politikası olmadığı için
    `advert_application_id` güncellemesi sessizce başarısız; oda açılırken başvuruyu `pending`'e geri çekebiliyor.
  - ✅ ~~**3.8-S4 [YÜKSEK]**~~ (yeni bulundu, canlıda düzeltildi) Canlı CHECK kısıtı `shortlisted` durumunu reddediyordu; "Ön Listeye Al" hiç çalışmamış (canlıda tek bir shortlisted başvuru yok). Kısıt genişletildi, `20261007000011`.
  - ✅ ~~**3.8-S3 [ORTA]**~~ (5.4-S1 ile: ön liste / kabul / red bildirimi + e-posta; marka kanalı filtreli) (marka tarafındaki yeni başvuru kanalı artık kendi ilanlarıyla filtreli; bildirim kısmı 5.4 ile) Başvuru durumu değişince influencer'a bildirim yok; realtime kanal filtresiz ve anon istemciyle farklı join kullanıyor.
  - ✅ ~~**3.8-S5 [ORTA]**~~ (2026-10-14, yeni görünüm: yeni başvuruda sayfa sunucudan yenileniyor; oda bağları sunucuda okunuyor) Yeni başvuru realtime
    işleyicisi `advert_applications`'ta olmayan `room_id, has_messages` kolonlarını seçiyordu: sorgu hata verdiği için yeni başvuru sayfaya canlı düşmüyordu.
    Marka tarafında `room_id` hiç yüklenmediği için başvuru satırındaki okunmamış mesaj sayısı da hiç çalışmamıştı.
  - ✅ ~~**3.8-S6 [YÜKSEK]**~~ (2026-10-15, yeni bulgu) Mobil marka İlanlar ekranındaki başvuru sorguları (`BrandAdvertsScreen`) `advert_applications`'ta
    olmayan `payment_type` kolonunu seçiyordu: sorgu hata verdiği için mobilde marka hiçbir başvuruyu görmüyordu (liste ve ilan ayrıntısı boş). Kolon
    çıkarıldı; teslimat önerisi ve soru yanıtları eklendi.
  - ✅ ~~**3.8-S7 [ORTA]**~~ (2026-10-15, yeni bulgu; `20261015000020`, canlıda) Marka kendi ilanına gelen başvuruda istemci oturumuyla niyet mesajını,
    bütçe beklentisini (ve yeni yanıtları) değiştirebiliyordu (tablo düzeyinde UPDATE yetkisi; tetikleyici yalnızca durumu koruyordu); anon'un da tüm
    yazma yetkileri vardı. Artık istemci yalnızca `status` kolonunu güncelleyebilir; anon yazamaz. Rollback'li denemede marka metin güncellemesi reddedildi,
    durum güncellemesi çalıştı.
  - ✅ ~~**3.8-N1**~~ (2026-10-14) Web marka başvuru listesinde "Kabul et" ve "Ön liste" düğmesi yoktu (yalnızca Reddet + mesaj; mobilde vardı, sunucu destekliyordu).
    Kabul (onay penceresiyle, iş birliği başlatır), ön liste / listeden çıkar ve reddi geri alma eklendi.

### 3.9 Marka profili
- **Dosyalar:** `brand/profile/page.tsx`, `components/brand/BrandProfileForm.tsx`, `brand/profile/actions.ts`
- **Sorunlar:**
  - ✅ ~~**3.9-S1 [YÜKSEK]**~~ (canlıda "avatars insert" kökte yüklemeye izin veriyordu; logo artık `{uid}/` klasörüne yükleniyor) Logo yükleme yolu klasörsüz (`${uuid}.ext`), avatars politikası `{uid}/` istiyor → büyük ihtimalle başarısız (bkz. 7.5-S1).
  - ✅ ~~**3.9-S2 [YÜKSEK]**~~  Sayfa `kick`, `twitter`, `twitch` alanlarını forma geçmiyor → kaydetme bunları null'a çekiyor (ya da 30 günlük kilide takılıyor).
  - ✅ ~~**3.9-S4 [YÜKSEK]**~~ `updateBrandProfile` doğrulama hatasını fırlatıyordu; production'da kullanıcı hata sayfası görüyordu (canlı Vercel kayıtlarında görüldü). Artık mesaj olarak dönüyor.
  - ✅ ~~**3.9-S3 [DÜŞÜK]**~~ (eksik kolon try/catch'leri silindi) Eksik kolon try/catch'i ölü; `brand/profile/badges/actions.ts`, brand settings re-export dosyaları kullanılmıyor.

### 3.10 Vergi levhası doğrulama
- **Dosyalar:** `components/brand/TaxCertificateUpload.tsx`, `brand/profile/tax-actions.ts` (`submitTaxCertificate`),
  `lib/verification/tax-verification.ts`, `lib/verification/tax-certificate-match.ts`, `lib/verification/tax-id.ts`, `components/admin/TaxVerificationReview.tsx`
- **İş:** PDF yerelde `unpdf` ile okunur (dış servis yok), profil ile karşılaştırılır (VKN/TCKN, unvan, vergi dairesi, il, yıl, üretici).
  `TAX_AUTO_APPROVE=true` değilse her kayıt admin onayına düşer. Görsel/taramalar her zaman incelemeye gider.
- **Tablolar:** `tax_verifications`, özel `tax-documents` bucket'ı.
- **Sorunlar:** ✅ ~~**3.10-S1 [DÜŞÜK]**~~ (2026-10-10: yükleme yalnızca sunucunun verdiği imzalı adresle — web `requestTaxUploadUrl`, mobil `/api/mobile/brand-verification` `action: 'upload-url'`, ortak `createTaxUploadUrlAs` (`lib/verification/brand-verification.ts`). Adres verilmeden önce ön koşullar ve günlük sınır kontrol edilir; sınır artık son 24 saatte kovaya yüklenen dosyaları da sayar. Depolama INSERT politikası `WITH CHECK (false)` ile kapatılıyor: `20261010000003_tax_upload_signed_only.sql` = `supabase/manual/2026-10-10_vergi_yukleme.sql`, PR #53 yayına (READY) girdikten sonra 2026-10-10'da canlıya uygulandı ve `pg_policies` ile doğrulandı. Belge dış servise gitmez. Sahipsiz dosya temizliği 8.9-N1 ile) Günlük 5 sınırı `tax_verifications` satırlarını sayıyor; aksiyon çağrılmadan bucket'a doğrudan yükleme sınırsız (yalnızca kendi klasörü, 5 MB).

### 3.11 Kurumsal e-posta ve Resmi İşletme (sarı tik)
- **Dosyalar:** `lib/verification/corporate-email.ts`, `lib/verification/corporate-email-verification.ts`, `lib/badges/official-business.ts`,
  `brand/profile/corporate-email-actions.ts`, `components/brand/CorporateEmailVerification.tsx`,
  migration `20261007000001_corporate_email.sql`
- **İş:** Kayıtta web sitesi + sitenin alan adında kurumsal e-posta zorunlu (Gmail vb. reddedilir). 6 haneli kod ile doğrulanır.
  Sarı tik = vergi onayı + doğrulanmış kurumsal e-posta + alan adı eşleşmesi; tek karar noktası `syncOfficialBusiness`.
  Web sitesi alan adı değişirse doğrulama ve sarı tik düşer (DB guard).
- **Sorunlar:**
  - ✅ ~~**3.11-S1 [ORTA]**~~ (kullanıcı kararı: saatlik `sweepOfficialBusiness` kurala uymayanın tikini geri alıyor ve bildirim gönderiyor; kuralı tamamlayan geri alıyor) Bu kuraldan önce verilmiş sarı tikler otomatik geri alınmadı (karar bekliyor).
  - ✅ ~~**3.11-S2 [ORTA]**~~ (üretimde `EMAIL_FROM` ve `RESEND_API_KEY` tanımlı; kayıt/kod e-postalarının geldiği kullanıcıca doğrulandı) Kod e-postası için Resend'de doğrulanmış alan adı ve `EMAIL_FROM` gerekli; yoksa yalnızca Resend hesap sahibine gider.

### 3.12 Kilit ve doğrulama ekranları
- **Dosyalar:** `components/dashboard/BrandLockScreen.tsx`, `BrandVerificationCard.tsx`
- **Sorunlar:** bkz. 1.8-S4.

### 3.13 Ürün notları: doğrulama yolu ve ücretsiz marka erişimi (karar/tasarım bekliyor)
- **Kaynak:** kullanıcı notları, 7 Ekim. Henüz kod yok.
- **Önkoşul:** OAuth yolu gerçekten çalışmalı (2.3-S1/S2: arayüzde "Çok yakında", TikTok OAuth yanlış kullanıcı adı kaydediyor).
- **Karar (2026-10-10):** OAuth mağaza yayınından sonra açılacak; kod/OAuth ayrımı (N2, N3) o zaman ele alınır.
- **Notlar:**
  - **3.13-N1** Kod (bio) ile doğrulayan Instagram/TikTok hesaplarının belli verileri çekilemiyor: kazıma yalnızca herkese açık
    sayıları verir (takipçi, beğeni, yorum, izlenme). Erişim, gösterim, kaydetme, kitle demografisi yalnızca OAuth ile gelir.
  - **3.13-N2** (2026-10-10, kullanıcı kararı: OAuth açılana kadar bekle; bugün herkes kodla doğruladığı için fark konmuyor) OAuth yerine kod ile doğrulayanlar dezavantajlı olmalı. Seçenekler: güven skorunda tavan, mavi tik/rozet yok,
    keşifte alt sıra, "resmi veri" etiketi yok, Spotlight sınırı.
  - **3.13-N3** Ücret ödemeyen markalar yalnızca kod ile doğrulanmış influencer/UGC'lere ulaşabilsin; OAuth ile bağlanmış
    profiller ücretli markalara ayrılsın.
  - ✅ ~~**3.13-N4**~~ (2026-10-10, 3. tur kararıyla: keşif çarkı + teklif/ilan sınırları kapalı bayrakla yapıldı, bkz. 3.17) Ücret ödemeyen markalar tüm listeyi göremesin. Sistem markanın ihtiyacını (kategori, bütçe, ilanlar, hedef kitle)
    analiz edip ücretsiz olarak belli oranda/kotada profil önersin. Kısıt sunucuda uygulanmalı (bugün premium veri istemciye
    gidip yalnızca CSS ile bulanıklaştırılıyor, bkz. 3.1-S1).
  - ✅ ~~**3.13-N5**~~ (2026-10-10 kararı: ücretsiz markada favori ve liste yok, yalnızca Spotlight; aynı kapalı bayrakla, bkz. 3.17-N5) Listeler (Inflist) şimdilik tüm doğrulanmış markalara ücretsiz; ileride Spotlight'a dahil edilecek
    (o zaman `createList` / `toggleInList` sunucuda da kontrol etmeli).
  - ✅ ~~**3.13-N6**~~ (2026-10-10: `lib/profile/social-stats.ts` yeni doğrulamada gönderi/video sayısı 0 ve son gönderi/video yoksa
    "Gönderisi olmayan Instagram hesapları doğrulanamıyor..." / "Videosu olmayan TikTok hesapları..." mesajıyla reddediyor (kod `no_posts`);
    web ve mobil aynı kod. Doğrulanmış hesapların yenilemesi etkilenmiyor) İleride gönderisi olmayan Instagram/TikTok hesapları doğrulamada kabul edilmeyecek (bugün 2.1-S2 düzeltmesiyle
    kabul ediliyor). Kural eklenince `media_count = 0` veya son gönderi yoksa net mesajla reddet; mevcut gönderisiz doğrulanmış
    hesaplar kalır (karar, 7 Ekim).


### 3.14 İş birlikleri ve fiyat kartı (yol haritası özellik 1, 2026-10-10)
- **Dosyalar:** `lib/collaborations/collaborations.ts`, `lib/collaborations/collaboration-shared.ts`, `lib/profile/rate-card.ts`, `lib/profile/rate-card-shared.ts`,
  `app/dashboard/collaborations/{page,actions}.ts(x)`, `components/dashboard/CollaborationsManager.tsx`,
  `components/influencer/RateCardForm.tsx`, `components/profile/RateCardView.tsx`, `/api/mobile/{collaborations,rate-card}`,
  mobil `screens/CollaborationsScreen.js`, `constants/rateCard.js`; migration `20261010000001_collaborations_rate_cards.sql`.
- **İş birliği:** teklif kabul edilince (`lib/offers/offers.ts`) ve marka başvuruyu kabul edince (`lib/adverts/adverts.ts`; başvurunun sohbet odası da açılır)
  `collaborations` kaydı açılır. Aşamalar: `agreed` → `in_progress` (iki taraf) → `published` (influencer yayın linki: yalnızca http(s)
  instagram.com / tiktok.com / youtube.com) → `completed` (marka onayı) / `cancelled` (tamamlanmadan önce iki taraf, isteğe bağlı gerekçe).
  Marka 7 gün yanıt vermezse saatlik görev tamamlar (`auto_completed`). Kabul edilmiş başvurunun durumu, iş birliği sürerken geri alınamaz
  (önce iş birliği iptal edilir). Tablo istemcilere yalnızca okunur (RLS: taraflar + admin); bütün yazımlar `runCollaborationAction` /
  `createCollaborationFor` ile service role'den, taraf ve rol kontrolünden sonra. Realtime yayınında.
- **Bildirim:** açılış (iki tarafa, e-postasız), yayın linki (markaya), tamamlanma (iki tarafa), iptal (karşı tarafa); e-posta "Teklif bildirimleri" tercihine bağlı.
- **Güven:** tamamlanan iş birliği sayısı `completed_collaboration_counts(uuid[])` RPC'siyle (yalnızca sayı) profilde, keşif kartında ve mobil detayda.
- **Fiyat kartı:** `rate_cards` (influencer başına bir satır; story / reel / gönderi / UGC video / paket başlangıç fiyatı, tam sayı 1–10.000.000 ₺,
  `negotiable`). RLS: sahibi + `can_view_rate_cards()` (doğrulanmış marka veya admin); influencer'lar birbirininkini, onaysız marka hiçbirini göremez
  (canlıda rollback'li RLS denemesiyle doğrulandı). Yazım `saveRateCardAs` (yalnızca influencer, kendi kartı). Keşifte "Bütçem (₺)": girilince en az bir
  başlangıç fiyatı bütçeye sığanlar kalır; boşken herkes görünür. Web profil düzenleme + mobil MyProfile'dan düzenlenir.
- **Geriye dönük:** canlıdaki 1 kabul edilmiş teklif `agreed` olarak aktarıldı (kabul edilmiş başvuru yoktu).
- **Sorunlar / notlar:**
  - ✅ ~~**3.14-S1 [DÜŞÜK]**~~ (2026-10-15, `claude/open-collab`: kabul edilen teklif / başvuru listelerde iş birliği aşamasını (Anlaşıldı / Devam ediyor / Yayında / Tamamlandı / İptal edildi) ve iş birliği detayına bağlantıyı gösterir: web İşler teklifleri (iki rol, `OffersManager`, `BrandOffersList`; aşama zaten yüklü iş birliklerinden), web ilan başvuruları (`MyApplications`, `ApplicationsPanel`; `collaborationStagesBySource`, RLS'li okuma), mobil İşler, İlanlar (başvurularım) ve marka ilan başvuruları (`constants/collaborations.js`)) (yeni bulgu) Teklif ve başvuru listeleri iş birliği aşamasını göstermiyor (yalnızca "Kabul edildi"); kullanıcı aşamayı
    İş Birlikleri sayfasında görüyor. 2. aşamada (takip alanı) listelere bağlantı/aşama etiketi eklenebilir.
  - ✅ ~~**3.14-S2 [DÜŞÜK]**~~ (2026-10-15: `/api/mobile/discover?budget=`; `listDiscoverProfiles` marka izleyicide her profile `min_price` ekler (fiyat kartı RLS'li okunur) ve bütçe filtresini sunucuda uygular; mobildeki 1000 kartlık istemci okuması kalktı) (yeni bulgu) Mobil keşif bütçe filtresi fiyat kartlarını istemcide süzüyor (en fazla 1000 kart); kart sayısı büyüyünce sunucu ucuna taşınmalı.
  - ✅ ~~**3.14-N3**~~ (2026-11-24, kullanıcı isteği: fiyat kartını göremeyen markaya uyarı) Onaylanmamış marka keşfi ve profilleri zaten hiç göremiyor
    (kilit ekranı); kilit ekranı (web `BrandLockScreen`, mobil Keşfet uyarısı) artık fiyat kartlarının ("₺X'ten başlayan") da onaydan sonra görüneceğini söylüyor.
    Görme kuralı veritabanında `can_view_rate_cards()`: rolü marka ve hesabı onaylı (sarı tik şartı yok).
  - ✅ ~~**3.14-N1**~~ (2026-10-26 kullanıcı kararı: fiyat kartı satış başladıktan sonra da bütün doğrulanmış markalara açık kalır, Spotlight kapısı yok; kodda kapı yok, değişiklik gerekmedi) Fiyat kartı bugün tüm doğrulanmış markalara açık; ücretsiz/ücretli marka ayrımı (3.13-N3/N4) gelince burada da ele alınmalı.
  - **3.14-N2** Revize hakkı, teslimat listesi, taslak onayı ve anlaşma özeti yol haritasının 2. aşamasında (ROADMAP "Buluşturmayı kolaylaştıran özellikler" 2).
    ✅ Anlaşma özeti, teslimat takibi (taslak linki, revize sayacı, teslimat başına yayın linki) ve ödeme teyidi yapıldı (2026-10-10, bkz. 3.18).
    **Kalan:** teslim kilidi (taslak dosyası yükleme, ödeme teyidine kadar kilitli dosya) Cloudflare R2 ile Kasım'da (3.18-N4).

### 3.15 Teklif süresi, teklif şablonu, kaydedilen ilanlar ve ilan alarmı (yol haritası adım 2, 2026-10-10)
- **Dosyalar:** `lib/offers/offer-shared.ts`, `lib/offers/offers.ts` (`expireStaleOffers`, `validateOfferFields`), `lib/offers/offer-templates.ts`,
  `lib/adverts/advert-alerts.ts`, `lib/adverts/advert-alerts-shared.ts`, `components/profile/OfferModal.tsx`, `components/dashboard/{InfluencerAdvertTabs,AdvertAlertsManager,AdvertProjectsList}.tsx`,
  `/api/mobile/{offer-templates,saved-adverts,advert-alerts}`, mobil `OffersScreen`, `InfluencerDetailScreen` (teklif formu), `ProposalsScreen`,
  `constants/advertAlerts.js`; migration `20261010000010_offer_expiry_templates_advert_alerts.sql` (canlıda). 2026-10-15: anlık gönderim + gönderim kaydı
  (`dispatchInstantAdvertAlerts`, `lib/platform/background.ts`, `advert_alert_deliveries`), migration `20261015000020` (canlıda).
- **Maddeler:**
  - ✅ ~~**3.15-N1**~~ (2026-10-10, cevapsız teklif: `offers.status` CHECK'ine `expired` eklendi; saatlik görev 7 günü geçen `pending` teklifleri
    `expired` yapıyor (turda en fazla 50, süre bütçesiyle) ve markaya site içi + e-posta ("Teklif bildirimleri" tercihi) + push bildirim gönderiyor
    (14 günden eski olanlar bildirimsiz kapanır). `respondToOfferAs` 7 günü geçmiş teklifi görev çalışmadan da reddediyor, güncelleme yalnızca
    hâlâ `pending` olan satıra yazıyor. DB tetikleyicisi `secure_offers_final` istemcinin süresi dolan ya da 7 günü geçen teklifi değiştirmesini ve
    durumu `expired` yapmasını engelliyor. Web ve mobil listelerde "Süresi doldu"; influencer listesinde "Tümü" süresi dolanları göstermez
    ("Süresi dolan" filtresi / mobilde "göster" düğmesi)) Yanıtlanmayan teklif sonsuza kadar bekliyordu.
  - ✅ ~~**3.15-N2**~~ (2026-10-10, teklif şablonu: `offer_templates` (marka başına en fazla 20, ad markada tekil). Teklif penceresinde
    "Şablondan doldur", "Son teklifimi kopyala", "Bu formu şablon olarak kaydet", şablon silme; mobil teklif formunda aynı (dokun = doldur,
    basılı tut = sil). Tablo istemcilere yalnızca sahibine SELECT; yazımlar `lib/offers/offer-templates.ts` ile rol kontrolünden sonra service role)
    Marka her teklifi baştan yazıyordu.
  - ✅ ~~**3.15-N3**~~ (2026-10-10, kaydedilen ilanlar + ilan alarmı: `saved_adverts` (en fazla 200) ve `advert_alerts` (en fazla 5; kategori/anahtar
    kelime, platform, en az bütçe; boş alan = fark etmez). Web ilanlar sayfasında "Kaydedilenler" ve "Alarmlar" sekmeleri, kartta kaydet düğmesi;
    mobil İlanlar ekranında aynı sekmeler. Eşleştirme saatlik görevde: son 48 saatte açılan ve işlenmemiş ilanlar (`advert_alert_runs` ile tek sefer),
    ilan başına en fazla 300 alıcı, kullanıcı başına tek bildirim (site içi + e-posta "İlan Başvuruları" tercihi + push). İki tablo yalnızca sahibine
    SELECT, `advert_alert_runs` istemcilere tamamen kapalı) Influencer ilanı kaydedemiyor, yeni uygun ilandan haberdar olamıyordu.
- **Sorunlar / notlar:**
  - ✅ ~~**3.15-S1 [DÜŞÜK]**~~ (2026-10-15, kullanıcı onayı: anlık ilan alarmı Influencer Spotlight Basic/Pro'da — gerçek kapı, bayrağa bağlı değil.
    Yeni ilan yayınlanınca (`saveAdvertAs`, web + mobil) `dispatchInstantAdvertAlerts` yanıt beklemeden arka planda çalışır (`lib/platform/background.ts`, Vercel
    `waitUntil`; bağlam yoksa beklenir), 8 sn bütçeyle yalnızca alarmı uyan onaylı + aktif Spotlight influencer'lara gönderir; kalanları saatlik görev
    tamamlar. Ücretsiz hesap saatlik. Alarmlar sekmesinde (web + mobil) "Anlık" / "Saatte bir". "Anlık ilan alarmı" Influencer Basic ve Pro listesine
    (web `lib/spotlight/spotlight-plans.ts`, mobil `constants/spotlightPlans.js`, SSS, influencer Spotlight sayfası) eklendi) İlan alarmı saatlik çalışıyor (anlık değil). ROADMAP "anlık ilan alarmı"nı Spotlight Basic'e koyuyor;
    bugün alarmlar herkese açık ve saatlik. Spotlight ayrımı (anlık = yayın anında eşleştirme) satış başlayınca kararla eklenir.
  - ✅ ~~**3.15-S2 [DÜŞÜK]**~~ (2026-10-15: ilan kategorisi listeden (3.7-S5); alarma kategori seçimi eklendi (`advert_alerts.category_key`, web + mobil),
    eşleşme yapısal: aynı kategori ya da "Genel" ilan. Anahtar kelime ayrı alan olarak kaldı (kategori adı + başlıkta arar)) Web ilan formunda kategori serbest metin ("Çanta -Cüzdan", "Bakım"); alarm bu yüzden anahtar kelimeyle
    eşleşiyor (kategori + başlık, büyük/küçük harf ve aksan farkı yok). İlan formuna kategori listesi eklenirse alarm da listeden seçilebilir.
  - ✅ ~~**3.15-S3 [DÜŞÜK]**~~ (2026-10-15: kime gönderildiği `advert_alert_deliveries` (ilan + kullanıcı birincil anahtar, istemcilere kapalı) tablosunda;
    her 10'lu grup önce bu tabloya yazılır, yalnızca yazılabilenlere bildirim gider — anlık gönderim, saatlik görev ve eşzamanlı koşular aynı kişiye iki
    kez göndermez. Süre biterse ilan `advert_alert_runs.completed_at` boş kalır, kalan alıcılar sonraki saatte gönderilir; ilan başına 300 alıcı sınırı
    kaldırıldı. `completed_at` varsayılanı now(): yayından önceki kodun yazdığı satırlar tamamlanmış sayılır) Bir ilanın alıcıları saatlik görevin süre bütçesine sığmazsa kalanlar o ilan için atlanır (ilan önce
    "işlendi" işaretlenir; çift bildirim yerine eksik bildirim tercih edildi). Bugünkü kullanıcı sayısında sorun değil.

### 3.16 İlk adımlar kontrol listesi (2026-10-10 kararı)
- **Dosyalar:** `lib/account/first-steps.ts` (sunucu hesabı), `lib/account/first-steps-shared.ts` (tipler, çerez adı, "4 adımdan X'i tamam" metni),
  `components/dashboard/FirstStepsCard.tsx`, `app/dashboard/{influencer,brand}/page.tsx`, `GET /api/mobile/first-steps`,
  mobil `components/FirstStepsCard.js` (`DashboardScreen`, `BrandDashboardScreen`).
- **Adımlar:** influencer/UGC — doğrulanmış Instagram/TikTok hesabı, profil doluluğu %100 (`utils/profileCompletion.ts`, paneldeki kartla aynı eşik),
  fiyat kartında en az bir fiyat (`rate_cards`), en az bir ilan başvurusu. Marka — kurumsal e-posta doğrulandı (`corporate_email_verified_at`,
  gizli kolon; sunucuda yalnızca sahibinin kendi satırı service role ile okunur), son vergi levhası kaydı reddedilmemiş (işleniyor / incelemede
  "İnceleniyor" etiketi), en az bir ilan, en az bir gönderilmiş teklif.
- Durum her istekte sayım sorgularıyla hesaplanır (tablo yok). Hepsi bitince kart görünmez. "Gizle": web'de `im_first_steps_hidden` çerezi
  (değeri kullanıcı kimliği, 1 yıl), mobilde AsyncStorage `first_steps_hidden:<uid>`; gizliyken sunucu hesaplamaz.
- **Sorunlar / notlar:**
  - ✅ ~~**3.16-N1 [ÖZELLİK]**~~ (2026-10-10: "İlk adımlar" kartı web + mobil panellerde; ortak `lib/account/first-steps.ts`, `/api/mobile/first-steps`) Yeni kullanıcı için ilk adımlar kontrol listesi.

### 3.17 Ücretsiz marka sınırları ve keşif çarkı (yol haritası adım 3, 2026-10-10; KAPALI BAYRAKLA)
- **Karar:** 2026-10-10 (3. tur). Altyapı hazır, **bayrak kapalı** (`free_brand_limits_enabled = false`); satış başlayınca (POS) admin
  `/admin/limits` sayfasından açar. Kapalıyken hiçbir davranış değişmez (sunucu kodu ayar okuyup çıkar; DB tetikleyicileri ilk satırda döner).
- **Dosyalar:** `lib/platform-settings{,-shared}.ts`, `lib/discovery/brand-limits.ts`, `lib/discovery/discovery-wheel.ts`, `lib/offers/offers.ts`, `lib/adverts/adverts.ts`,
  `app/admin/limits/{page,actions}.ts(x)`, `components/admin/PlatformSettingsPanel.tsx`, `app/dashboard/brand/discover/{page,actions}.ts(x)`,
  `components/dashboard/DiscoveryWheelCard.tsx`, `app/profile/[username]/page.tsx`, `components/profile/OfferModal.tsx`,
  `/api/mobile/discovery-wheel` (GET/POST, `?profileId=`), `/api/mobile/offer-templates` (`quotaText`), mobil `components/DiscoveryWheelCard.js`,
  `DiscoverScreen`, `InfluencerDetailScreen`, `BrandDashboardScreen`; migration `20261010000020_free_brand_limits.sql` (canlıda).
- **Ayarlar:** `platform_settings` (anahtar/değer jsonb; RLS açık, anon/authenticated'a hiçbir yetki yok, yalnızca service role).
  Varsayılanlar: çark 10 profil / 24 saat, ücretsiz marka teklif günde 3 / ayda 15 (takvim ayı, Türkiye saati), 1 aktif ilan;
  Basic değerleri boş (= sınırsız, paket içeriği kararı bekliyor); Pro her zaman sınırsız. Influencer/UGC sınırlanmaz.
- **Plan:** aktif Spotlight + `mpro` = Pro, diğer aktif Spotlight = Basic, yoksa ücretsiz (`brandPlanOf`; DB'de `brand_limit_for()` aynı kural).
- **Maddeler:**
  - ✅ ~~**3.17-N1 [ÖZELLİK]**~~ (2026-10-10: admin ayar sayfası `/admin/limits`, panelde "Marka Sınırları"; bayrağı değiştirirken onay sorulur; rol kontrolü sunucuda) Sınır değerleri ve bayrak tek yerden, admin panelinden.
  - ✅ ~~**3.17-N2 [ÖZELLİK]**~~ (2026-10-10, keşif çarkı: ücretsiz marka web keşfinde ve mobil Keşfet/ana sayfada yalnızca güncel çevirmedeki profilleri görür.
    "Çarkı çevir" pencere başına bir kez; sunucu sektöre uyan (`lib/discovery/category-map.ts`) onaylı, vitrinde, doğrulanmış sosyal hesaplı profilleri seçer,
    yetmezse diğer doğrulanmış profiller; önceki çevirmelerde gösterilenler havuz bitene kadar gelmez. `discovery_spins` (marka yalnızca kendi
    satırını okur, yazım service role). Çevirmeden önce / süre bitince açıklama kartı (fiyat yok, "Spotlight markalar tüm profilleri görür").
    Profil sayfası (web + mobil detay): ücretsiz marka yalnızca çarktaki ya da teklif / iş birliği / sohbet / ilan başvurusu ilişkisi olan profili açar,
    diğerlerinde aynı kart; engellenen ziyaret görüntülenme sayılmaz) Ücretsiz marka tüm listeyi görüyordu.
  - ✅ ~~**3.17-N3 [ÖZELLİK]**~~ (2026-10-10, teklif sınırı: `createOfferAs` (web + mobil) gün / takvim ayı sayar, net Türkçe hata ve kalan hak;
    teklif penceresinde ve mobil formda "Bu ay X teklif hakkın kaldı (bugün Y)". Çark açıkken ücretsiz marka teklifi yalnızca açabildiği profile (çark / önceki ilişki) gönderebilir. DB yedeği `enforce_brand_offer_limits` tetikleyicisi (istemci oturumu)) Teklif sınırı yoktu.
  - ✅ ~~**3.17-N4 [ÖZELLİK]**~~ (2026-10-10, aktif ilan sınırı: `saveAdvertAs` yeni ilanda ve kapalı/duraklatılmış ilanı açarken, `updateAdvertStatusAs`
    yeniden açarken kontrol eder; DB yedeği `enforce_brand_advert_limits`. Bayrak açıldığında sınırın üstünde açık ilanı olan marka mevcut ilanlarını korur,
    yalnızca yenisini açamaz) Aktif ilan sınırı yoktu.
  - ✅ ~~**3.17-S1 [DÜŞÜK]**~~ (2026-10-10, yeni bulgu) Mobil marka ana sayfasındaki öneri kartlarında sabit "%94 Uyumlu" / "Eşleşme oranını gör" yazısı
    (gerçek hesap yoktu) kaldırıldı.
  - ✅ ~~**3.17-N6 [ÖZELLİK]**~~ (2026-11-24 kararı: ilan başına başvuru ücretsiz 10, Basic 50, Pro sınırsız; **aynı bayrak**) `platform_settings`
    `free_applications_per_advert` / `basic_applications_per_advert` (admin `/admin/limits` "İlan başına başvuru"), `advertApplicationLimitReached`
    (`lib/discovery/brand-limits.ts`), `applyToAdvertAs` sınır dolunca "Bu ilan başvuru sınırına ulaştı" der (web + mobil aynı kod). Marka İlanlar ekranında sınır dolunca
    uyarı + paket bağlantısı. Bayrak kapalıyken sınır yok. DB tetikleyicisi yok (yalnızca sunucu kuralı; başvuru yalnızca bu koddan yazılıyor).
  - ✅ ~~**3.17-N5 [ÖZELLİK]**~~ (2026-10-10 kararı: ücretsiz markada favori ve liste (Inflist) yok, yalnızca Spotlight Basic/Pro; **aynı bayrak**
    `free_brand_limits_enabled`. Ortak kod `lib/discovery/favorites.ts` (`areFavoritesLocked`, `toggleFavoriteAs`, `createListAs`, `deleteListAs`, `toggleInListAs`,
    `listFavoriteIdsAs`); web `app/actions/favorites.ts` + `favoriteLists.ts` bunu çağırır, mobil favori artık doğrudan tabloya değil
    `/api/mobile/favorites` (GET `{locked, ids}`, POST `{influencerId}`) üzerinden yazar. Bayrak açık + ücretsiz markada: favoriler sayfası açıklama
    kartı (`FavoritesLockedCard`, fiyat yok, Spotlight sayfasına bağlantı), liste detay sayfası favorilere yönlendirir, marka ana sayfasında "son eklenenler"
    gizli, kartlarda kalp kilit simgesi (Spotlight sayfasına), "Listeye ekle" gizli; mobil Keşfet'te kalp kilit simgesi + açıklama. Kayıtlı favoriler/listeler
    silinmez, Spotlight ile geri gelir. DB yedeği `enforce_brand_favorites_lock` (favorites, favorite_lists, favorite_list_items; INSERT/UPDATE/DELETE,
    yalnızca istemci oturumu; `brand_favorites_locked()`), anon yazma yetkileri ve istemci TRUNCATE/REFERENCES/TRIGGER kaldırıldı; migration
    `20261010000030` canlıda, rollback'li denemeyle doğrulandı (bayrak kapalı: ücretsiz marka ekler; açık: ücretsiz marka reddedilir, Pro ekler). Admin
    "Marka Sınırları" metni güncellendi. Bayrak kapalıyken davranış aynı) Favoriler / listeler ücretsiz markada da açıktı.
- **Sorunlar / notlar:**
  - ✅ ~~**3.17-S2 [ORTA]**~~ (yeni bulgu; 2026-10-10 kullanıcı onayladı; PR #58 birleşti, `20261010000051` daraltması yayından sonra canlıya uygulandı ve doğrulandı) `users` ve
    `social_accounts` tabloları her oturumlu kullanıcıya okunur (RLS `true`; `social_accounts` politikası `public` rolündeydi, giriş yapmadan da okunuyordu);
    teknik bilgisi olan ücretsiz marka Supabase istemcisiyle tüm profilleri sorgulayıp çarkı aşabilir, herkes tüm profilleri toplayabilir.
    **Yapılan (`claude/profile-reads-server`):** başka kullanıcıların profil verisi yalnızca sunucudan, `lib/profile/profile-reads.ts` (service role,
    kurallar uygulanarak): keşif listesi (`listDiscoverProfiles`: onaysız marka kilitli, ücretsiz markada yalnızca çark), profil detayı
    (`getProfileForViewer`: web `/profile/[username]` ve mobil `/api/mobile/profiles/[id]`; onay + çark/ilişki kuralı), çark kartları, ilan sahibi
    kartları (`getAdvertOwnerCards`, yalnızca ilanı olan hesaplar), kullanıcı adı kontrolü (`isUsernameTaken`). Web keşif/favori/öneri yardımcıları
    (`utils/fetchInfluencers.ts`), benzer profiller (çarka uyar), ilan sayfaları, engelleme ve profil kaydetme bunları kullanır. Mobil Keşfet, profil
    detayı, marka ana sayfası öne çıkanlar, ilanlar ve onboarding kullanıcı adı kontrolü yeni uçlarda (`/api/mobile/discover`, `profiles/[id]`,
    `GET adverts`, `check-username`). İlişkili taraflar (teklif, sohbet, iş birliği, ilan başvurusu) istemcide okunmaya devam eder:
    `public.my_related_user_ids()` (canlıda, `20261010000050`). Admin `is_admin()` ile her satırı okur. Daraltma `20261010000051` (yalnızca
    ALTER POLICY) **yayından sonra** uygulanır; rollback'li denemede doğrulandı (marka: kendi + 14 ilişkili satır, ilişkisiz 0, başvuru joinleri 22/22;
    admin 309/309; anon `social_accounts` 0).
  - ✅ ~~**3.17-S3 [DÜŞÜK]**~~ (2026-10-10 kararıyla kapandı: bayrak açıkken ücretsiz markada favoriler/listeler gizli, bkz. 3.17-N5) Favoriler / listeler sayfaları ve web marka ana sayfasındaki "son favoriler" ücretsiz markada da kaydedilmiş
    profillerin kartlarını gösterir (profil sayfası çark kuralıyla kapalı). Karar: favoriler çark dışında kalsın mı?
  - ✅ ~~**3.17-S4 [DÜŞÜK]**~~ (2026-10-15: çevirme `create_discovery_spin` SQL fonksiyonunda marka başına danışma kilidiyle (aktif çevirme varsa o döner); teklif ve ilan sınırı tetikleyicileri sınır varken marka başına danışma kilidi alır. Rollback'li denemede: iki ardışık çağrı tek satır açtı, ikincisi `already_active`; bayrak açıkken teklif eklemesinde kilit tutuluyor. Gerçek eşzamanlı iki oturumla deneme MCP'den yapılamadı (kilit davranışı Postgres garantisi)) (yeni bulgu) Aynı anda iki "Çarkı çevir" isteği iki çevirme kaydı açabilir (son açılan geçerli olur); sayaç sınırları da eşzamanlı
    isteklerde bir fazla geçebilir. Bugünkü kullanıcı sayısında sorun değil.
  - ✅ ~~**3.17-S5 [DÜŞÜK]**~~ (2026-10-26 kararıyla kapandı: fiyat kartı bütün doğrulanmış markalara açık kalır, 3.14-N1; anlık ilan alarmı zaten Spotlight Basic/Pro, 3.15-S1) Fiyat kartı (3.14-N1) ve ilan alarmının anlık sürümü (3.15-S1) ücretsiz/ücretli ayrımına henüz bağlanmadı; satış başlarken kararla.
    (2026-10-15: anlık ilan alarmı Spotlight Basic/Pro'ya bağlandı, 3.15-S1; fiyat kartı kısmı açık.)

### 3.18 İş birliği takip alanı, anlaşma özeti ve ödeme teyidi (yol haritası özellik 2, 2026-10-10)
- **Dosyalar:** `lib/collaborations/collaboration-workspace.ts` (okuma + bütün yazımlar), `lib/collaborations/collaboration-workspace-shared.ts`, `lib/collaborations/collaborations.ts`
  (liste özeti, teslimatlı iş birliğinde tek yayın linki kapalı), `app/dashboard/collaborations/[id]/{page,actions}.ts(x)`,
  `components/dashboard/CollaborationWorkspace.tsx`, `CollaborationsManager.tsx` ("Ayrıntılar ve teslimatlar"), `app/profile/[username]/page.tsx`
  (marka güvenilirliği), `GET/POST /api/mobile/collaborations/[id]`, `/api/mobile/offers` (`sender_reliability`), mobil
  `screens/CollaborationDetailScreen.js`, `CollaborationsScreen.js`, `OffersScreen.js`, `constants/collaborationWorkspace.js`, `utils/notifications.js`
  (bildirim → detay ekranı); migration `20261010000040_collaboration_workspace.sql` (canlıda).
- **Tablolar:** `collaboration_agreements` (iş birliği başına bir satır: ücret ₺ tam sayı, ödeme türü nakit/barter, kullanım hakkı ≤300, revize sayısı 0–10,
  `version`, iki onay zaman damgası), `collaboration_deliverables` (tür story/reel/post/ugc_video/other, adet, not, teslim tarihi, durum, kullanılan revize,
  son taslak, revize notu, yayın linki), `collaboration_submissions` (taslak geçmişi; `file_key` / `file_locked` R2 teslim kilidi için boş duruyor),
  `collaboration_payments` (marka "ödeme yapıldı", influencer "ödeme alındı" tarih + not, ödeme alınamadı bildirimi + destek kaydı). Dördü de RLS'li,
  istemcilere yalnızca SELECT ve yalnızca taraflar + admin (`is_collaboration_party()`); yazımlar service role. Güvenilirlik `brand_collaboration_reliability(uuid[])`
  (yalnızca sayılar). Realtime: anlaşma, teslimat, ödeme. Canlıda rollback'li denemeyle doğrulandı: taraflar görür, taraf olmayan marka 0 satır, istemci
  UPDATE/INSERT/DELETE reddedilir, anon SELECT ve RPC reddedilir.
- **Maddeler:**
  - ✅ ~~**3.18-N1 [ÖZELLİK]**~~ (2026-10-10, anlaşma özeti: iki taraftan biri yazar, diğeri onaylar; onaylar zaman damgasıyla. Değişiklik iki onayı sıfırlar,
    kaydeden tarafın kaydı yeni sürümün onayı sayılır (karşı taraf yeniden onaylar); içerik aynıysa onaylar korunur. Sürüm kilidiyle eşzamanlı düzenleme reddedilir.
    Taslağı gönderilmiş teslimat listeden çıkarılamaz, revize sayısı kullanılandan aza indirilemez. Hukuki metin yok; yalnızca "Bu özet iki tarafın uygulamada
    onayladığı bilgileri gösterir." Düzenleme anlaşıldı / içerik hazırlanıyor aşamalarında) Anlaşma özeti ve iki tarafın onay kaydı.
  - ✅ ~~**3.18-N2 [ÖZELLİK]**~~ (2026-10-10, teslimat takibi: bekliyor → taslak gönderildi → revize istendi → onaylandı → yayınlandı; teslimatlar anlaşma iki tarafça
    onaylanınca başlar. Taslak http(s) link + not (dosya R2 ile); marka onaylar ya da notla revize ister; "X / Y revize kullanıldı", sınır dolunca marka revize
    isteyemez (influencer yine yeni taslak gönderebilir). İlk taslakla iş birliği "İçerik hazırlanıyor" olur. Yayın linki teslimat başına (Instagram/TikTok/YouTube,
    3.14 ile aynı doğrulama); hepsi yayınlanınca iş birliği `published` olur ve 7 günlük marka onayı / otomatik tamamlama işler. Teslimatlı iş birliğinde eski tek
    "Yayın linkini gir" kapalı) Teslimat listesi, taslak onayı, revize sayacı.
  - ✅ ~~**3.18-N3 [ÖZELLİK]**~~ (2026-10-10, ödeme teyidi: iptal dışındaki her aşamada marka "Ödeme yapıldı", influencer "Ödeme alındı" (tarih, isteğe bağlı not;
    geri alınabilir). Marka profilinde ve influencer'ın gördüğü iş birliği/teklif detayında "X iş birliği, Y ödeme teyitli" (sunucuda sayılır). Tamamlanmadan
    14 gün sonra teyit yoksa influencer'a "Ödeme alamadım": tek seferlik, `support_tickets`'a "Ödeme Sorunu / Acil" kaydı (admin `/admin/support` listesinde
    görür; metinde iş birliği, marka, anlaşma ve markanın işareti), markaya bildirim. Otomatik yaptırım yok) Ödeme teyidi ve marka güvenilirliği.
  - ✅ ~~**3.18-N5**~~ (2026-10-10) Bildirimler (`lib/notifications/notify.ts`): anlaşma özeti hazırlandı / değişti / onaylandı, taslak gönderildi, revize istendi, taslak onaylandı,
    teslimat yayınlandı, ödeme işaretlendi, ödeme alınamadı. E-posta: özet hazırlandı/değişti, taslak, revize, ödeme alınamadı ("Teklif bildirimleri" tercihi);
    diğerleri site içi + push. İş birliği bildirimleri artık detay sayfasına (`/dashboard/collaborations/<id>`) gider, mobilde detay ekranı açılır.
- **Sorunlar / notlar:**
  - ✅ ~~**3.18-N4**~~ (2026-11-24, `claude/inspiring-euler-de8z2n`: influencer taslağı link yerine video / görsel dosyası olarak da gönderebilir
    (MP4/MOV/WEBM en fazla 200 MB, JPEG/PNG/WEBP en fazla 15 MB). Dosya imzalı PUT ile doğrudan Cloudflare R2'ye gider (`lib/collaborations/deliverable-files.ts`,
    anahtar `deliverables/{iş birliği}/{influencer}/…`; teslimatta `draft_url = r2://…`, taslak kaydında `file_key`, `file_locked = true`). Marka uygulama içinde
    önizler (10 dk bağlantı, oynatıcıda indirme menüsü kapalı); orijinal dosyayı indirme influencer "Ödeme alındı" işaretleyince açılır, influencer kendi
    dosyasını her zaman indirir. Web `components/dashboard/DeliverableFile.tsx`, mobil `mobile-app/components/DeliverableFile.js` + `/api/mobile/collaborations/[id]/files`.
    R2 ortam değişkenleri yoksa yalnızca link seçeneği görünür. Hesap silmede `deliverables/{iş birliği}/` öneki silinir) Teslim kilidi (taslak dosyası yükleme;
    marka ödeme teyidine kadar orijinal dosyayı indiremez) Cloudflare R2 ile Kasım'da. Veri modeli hazır: `collaboration_submissions.file_key`, `file_locked`.
  - ✅ ~~**3.18-N8**~~ (2026-11-24, kullanıcı kararı: barter adresi) Barter anlaşmada influencer teslimat adresini girer (alıcı, telefon, açık adres, ilçe,
    il, posta kodu, not); önceki iş birliğindeki adresi öneri olarak gelir. Marka adresi **yalnızca anlaşma özeti iki tarafça onaylandıktan sonra** görür;
    onaydan sonra eklenirse markaya bildirim. Tablo `collaboration_shipping` istemcilere kapalı (canlıda, `20261124000030`), kod `lib/collaborations/collaboration-shipping.ts`;
    web `ShippingCard`, mobil `ShippingSection` + `/api/mobile/collaborations/[id]/shipping`. "Verilerimi indir"de var, silmede cascade.
    Ayrıca: sonuç raporu "Şimdi güncelle" zaten 6 saatte bir (`MANUAL_REFRESH_HOURS = 6`, 3.20), değişmedi.
  - ✅ ~~**3.18-N7**~~ (2026-11-24, kullanıcı kararı: ödeme teyidi 24 saat) Marka "Ödeme yapıldı" deyince influencer'ın 24 saati var
    (`PAYMENT_CONFIRM_HOURS`): "Ödeme alındı" (teslim dosyalarının indirilmesi açılır) ya da "Ödeme gelmedi" (hemen açılır; mevcut "ödeme alınamadı"
    anlaşmazlığı: marka 7 gün içinde dekont yükler). 24 saat dolup yanıt yoksa marka "Ödemeyi yaptım ama onaylanmadı" ile dekontlu başvurur:
    yeni anlaşmazlık türü `payment_unconfirmed` (bildiren marka, doğrudan "İncelemede"; dekont `payment-proofs/{marka}/claim-{iş birliği}/…`).
    Influencer bilgilendirilir, açıklama yazabilir; "Ödeme alındı" derse başvuru çözüldü olarak kapanır. Admin "Ödendi olarak kapat" ödemeyi teyitli
    sayar ve indirmeyi açar. Kısıt genişletme canlıda (`20261124000010_payment_unconfirmed_dispute.sql`). Web + mobil + admin.
  - ✅ ~~**3.18-N6**~~ (2026-11-24, kullanıcı kararı: influencer'a en fazla 2 revize) Anlaşma özetinde revize sayısı 0–2 (`AGREEMENT_LIMITS.maxRevisions`, web + mobil;
    sunucu 2'nin üstünü reddeder). Veritabanı kısıtı (0–10 → 0–2) `supabase/manual/2026-11-24_revize_siniri.sql`; kullanıcı isteğiyle 2026-11-24'te canlıya
    uygulandı ve doğrulandı (canlıda hiç anlaşma kaydı yoktu).
  - ✅ ~~**3.18-S1 [DÜŞÜK]**~~ (2026-10-11 kullanıcı kararı: olduğu gibi kalır; UGC'de de teslimat yayın linkiyle tamamlanır, marka onayı tek başına teslim sayılmaz) UGC video teslimatı da yayın linki istiyor (Instagram/TikTok/YouTube); marka içeriği kendi hesabında yayınlıyorsa influencer
    markanın gönderi linkini girmeli. UGC için "onaylandı = teslim edildi" ayrımı istenirse kararla eklenir.
  - ✅ ~~**3.18-S2 [DÜŞÜK]**~~ (2026-10-15: yeniden açılışta eski anlaşma özeti, teslimatlar (taslak geçmişi ve ölçümler cascade) ve ödeme kaydı silinir, iş birliği temiz başlar; tek işlemde `reopen_collaboration` (service role). Fonksiyon canlıya uygulanana kadar kod aynı işi sırayla yapar (bkz. 3.18-S6). Mevcut veriye dokunulmadı) (yeni bulgu) İptal edilip yeniden kabul edilen başvuruda (`createCollaborationFor` yeniden açma) eski anlaşma özeti, teslimatlar ve ödeme kaydı
    kalır. Bugün yeniden açma yalnızca başvuruda ve nadir; gerekirse yeniden açılışta sıfırlanır.
  - ✅ ~~**3.18-S3 [DÜŞÜK]**~~ (2026-10-15: anlaşma ve teslimat listesi tek işlemde `save_collaboration_agreement` (service role, sürüm kilidi korunur; yarışta hiçbir şey yazılmaz). Fonksiyon canlıya uygulanana kadar eski sıralı yazım yedek (bkz. 3.18-S6)) (yeni bulgu) Anlaşma kaydı ile teslimat değişiklikleri tek veritabanı işleminde değil (sürüm kilidi var; teslimat yazımı arada hata verirse liste
    kısmen güncellenebilir, aynı form tekrar kaydedilince düzelir). Gerekirse service role RPC'sine taşınır.
  - ✅ ~~**3.18-S4 [DÜŞÜK]**~~ (2026-10-15: web İşler teklif ayrıntısında (influencer) "X iş birliği, Y ödeme teyitli" (`brandReliability`, mobil teklif detayıyla aynı)) (yeni bulgu) Web teklif listesinde (influencer) marka güvenilirliği satırı yok; marka profili ve iş birliği detayında var, mobilde teklif detayında var.
  - ✅ ~~**3.18-S5 [ORTA]**~~ (2026-10-14, kullanıcı onayı: "Ödeme alamadım" iş birliği tamamlandıktan **ya da** bütün teslimatlar onaylandıktan
    (onaylandı / yayınlandı; son onay zamanı) 14 gün sonra açılır, hangisi önceyse; iptal edilende açılmaz. Sunucu kontrolü `lib/collaborations/collaboration-workspace.ts`
    (`nonpaymentAvailableAt`, izinler ve `reportNonpayment` aynı kural), destek kaydına "Teslimatların hepsi onaylandı" tarihi eklendi; web ve mobil
    açıklama metni iki yolu söylüyor) Marka teslimatı onaylayıp içeriği yayınlamazsa yayın linki girilemez, iş birliği "devam ediyor"da kalır ve
    tamamlanmadığı için "Ödeme alamadım" düğmesi (tamamlanma + 14 gün) hiç çıkmaz. Çözüm önerisi: tüm teslimatlar onaylandıktan 14 gün sonra da düğme açılsın.
  - ✅ ~~**3.18-S6 [DÜŞÜK]**~~ (2026-11-24: sahip SQL Editor'de `BEKLEYEN_HEPSI_2026-11-24.sql` çalıştırdı; canlıda doğrulandı) (2026-10-15, yeni bulgu) `reopen_collaboration` ve `save_collaboration_agreement` SQL fonksiyonları canlıya MCP ile
    uygulanamadı (gövdede DELETE olduğu için onay zaman aşımına uğradı). `supabase/manual/2026-10-15_is_birligi_rpc.sql` SQL Editor'de çalıştırılınca
    3.18-S2/S3 tek işlemde çalışır; o zamana kadar kod aynı işi eski sıralı yolla yapar (fonksiyon yok hatasında yedek yol). Sıralama önemli değil.

### 3.19 Kampanyalar (marka) ve müsaitlik (influencer) (yol haritası özellik 4; 2026-10-14 kullanıcı onayıyla Aralık'tan öne çekildi)
- **Dosyalar:** `lib/campaigns/campaigns.ts` (bütün kurallar), `lib/campaigns/campaigns-shared.ts`, `lib/profile/availability.ts`, `lib/profile/availability-shared.ts`, `lib/offers/offers.ts`
  (`createOfferAs` `campaignId`, kota hatasında `code: 'quota'`), `lib/profile/profile-reads.ts` (kart alanlarında müsaitlik), `lib/discovery/discover-filters.ts`
  (`availableOnly`, dolu profiller sonda), `lib/collaborations/collaboration-workspace.ts` (`campaignBrief`), web `app/dashboard/brand/campaigns/{page,new,[id],[id]/edit,[id]/invite,[id]/export}`,
  `app/dashboard/brand/campaigns/actions.ts`, `app/actions/campaign-brief.ts`, `components/campaigns/*`, `components/settings/AvailabilitySettings.tsx`,
  `components/profile/OfferModal.tsx` (kampanya seçimi + dolu uyarısı), `components/dashboard/{OffersManager,CollaborationWorkspace}.tsx` (brief),
  mobil `/api/mobile/{campaigns,campaigns/[id],availability}`, `screens/brand/{CampaignsScreen,CampaignDetailScreen}.js`, `components/{CampaignBrief,CampaignFormSheet}.js`,
  `constants/{campaigns,availability}.js`; migration `20261014000030_campaigns_availability.sql` (canlıda).
- **Veri:** `campaigns` (marka başına en fazla 100; ad, brief: hedef, ana mesajlar, yapılacaklar / yapılmayacaklar, örnek linkler (http/https, en fazla 10),
  etiket / bahsetme (en fazla 20), not; hedef: kategoriler (`utils/categories.ts` anahtarları), şehirler, platform, üretici türü, takipçi aralığı; toplam bütçe (₺ tam sayı,
  isteğe bağlı), başlangıç / bitiş, varsayılan teslimatlar (iş birliği anlaşmasıyla aynı türler + adet), durum taslak / aktif / tamamlandı / arşiv).
  `offers.campaign_id`, `advert_projects.campaign_id`; `enforce_campaign_owner` tetikleyicisi kampanyanın teklifin gönderenine / ilanın sahibine ait olmasını şart koşar
  (istemci ve service role yazımları). `users.availability_status` (`open`/`busy`), `availability_note` (≤140), `availability_until`, `availability_updated_at`.
- **Güvenlik:** `campaigns` RLS: yalnızca sahibi marka (ve admin) SELECT; istemciye INSERT/UPDATE/DELETE yok, bütün yazımlar `lib/campaigns/campaigns.ts`'te rol + onay + sahiplik
  kontrolünden sonra service role ile. Davet edilen influencer brief'i **yalnızca sunucu kodundan** görür (dar RLS politikası açılmadı): teklif ekranında
  `getOfferCampaignBrief` / mobil `GET /api/mobile/offers` (teklif RLS'li okunur; yalnızca alıcı / gönderen), iş birliği detayında `campaignBriefForCollaboration`
  (taraf olduğu RLS'li okumayla doğrulandıktan sonra). Böylece hedef, toplam bütçe ve diğer davetliler istemciye hiç gitmez. Müsaitlik kolonları
  `users_before_update_guard` beyaz listesinde değil: istemci yazamaz (sessizce düşer), yazım `setAvailabilityAs` (yalnızca influencer, kendi satırı, service role);
  sahibine kolon SELECT yetkisi var, başkaları `lib/profile/profile-reads.ts` kart alanlarıyla görür.
  Canlıda rollback'li denemeyle doğrulandı: sahibi kendi kampanyasını görür; başka marka 0 satır; davet edilen ve edilmeyen influencer 0 satır; anon reddedilir;
  istemci INSERT/UPDATE/DELETE reddedilir; başka markanın kampanyasıyla teklif (istemci ve service role) ve ilan bağlama `campaign_owner_mismatch` ile reddedilir,
  kendi ilanını bağlama çalışır; influencer teklifin `campaign_id`'sini değiştiremez; istemcinin müsaitlik yazımı uygulanmaz, kendi satırını okur.
- **Maddeler:**
  - ✅ ~~**3.19-N1 [ÖZELLİK]**~~ (2026-10-14, kampanya: web `/dashboard/brand/campaigns` (menüde "Kampanyalar"), sihirbaz brief → hedef → önerilen profiller → davet;
    düzenleme, durum, arşiv; mobil Kampanyalar ekranı (marka ana sayfasından) ve basit oluşturma / düzenleme sayfası) Marka kampanya kapsayıcısı.
  - ✅ ~~**3.19-N2 [ÖZELLİK]**~~ (2026-10-14, öneriler + toplu davet: öneriler `listDiscoverProfiles` ile (onay, keşif çarkı, doğrulanmış hesap kuralı aynen) hedefe göre
    süzülür; sıra müsait olanlar önce, kategori uyumu (hedef kategori yoksa marka sektörü, `lib/discovery/category-map.ts`), fiyat kartı başlangıç fiyatı toplam bütçeye sığanlar,
    takipçi. Toplu davet = seçilen her profile ayrı teklif (`createOfferAs`: kota, doğrulama, 7 günlük süre, bildirim / e-posta / push, çark; her davet teklif hakkından düşer),
    tek seferde en fazla 25, sırayla; teklif hakkı dolunca durur ve gönderilemeyen / denenmeyen profilleri bildirir; bu kampanyada bekleyen ya da kabul edilmiş teklifi
    olan atlanır. İlk davetle taslak kampanya "aktif" olur. Teklif alanları (tür, nakit / barter, kişi başı bütçe, mesaj) bir kez doğrulanır; teklif şablonundan
    doldurulabilir) Sihirbaz önerileri ve toplu davet.
  - ✅ ~~**3.19-N3 [ÖZELLİK]**~~ (2026-10-14, Spotlight Pro kapısı: `free_brand_limits_enabled` açıkken öneriler ve birden fazla profile aynı anda davet yalnızca
    Spotlight Pro (`campaignFeaturesFor`, sunucuda); ücretsiz / Basic marka kampanya açar, profilleri tek tek ekler (profil sayfasındaki teklif penceresinde kampanya
    seçimi, mobil teklif formunda kampanya çipi, mevcut teklifleri bağlama). Kilit kartı `CampaignProLockedCard` (fiyat yok). Bayrak kapalıyken herkes her şeyi kullanır)
    Ücretsiz / ücretli ayrımı.
  - ✅ ~~**3.19-N4 [ÖZELLİK]**~~ (2026-10-14, bağlama: mevcut teklif ve ilan kampanyaya bağlanır / çıkarılır (yalnızca markanın kendi kaydı, başka kampanyaya bağlı
    kayıt önce oradan çıkarılmalı); bağlı ilandan kabul edilen başvurular kampanya tablosunda görünür) Mevcut teklif ve ilanları kampanyaya ekleme.
  - ✅ ~~**3.19-N5 [ÖZELLİK]**~~ (2026-10-14, kampanya panosu `/dashboard/brand/campaigns/[id]` ve mobil `CampaignDetail`: profil başına teklif durumu (bekliyor / kabul /
    red / süresi doldu / geri çekildi), iş birliği aşaması, teslimat "X / Y yayında", anlaşılan ücret (anlaşma özeti, onay bekliyorsa işaretli), ödeme (marka işaretledi /
    influencer teyit etti); özet: toplam bütçe, kalan, anlaşılan nakit ücretler, marka işaretli ve teyitli ödenen tutar, davet sayıları. İş birliği / İşler / sohbet
    bağlantıları. CSV `/dashboard/brand/campaigns/[id]/export` (yalnızca sahibi; `;` ayraçlı, UTF-8 BOM, formül hücreleri kaçırılır)) Kampanya panosu ve CSV.
  - ✅ ~~**3.19-N6 [ÖZELLİK]**~~ (2026-10-14, brief: davet edilen influencer teklif ayrıntısında (web İşler, mobil İşler) ve iş birliği detayında (web + mobil) brief'i
    salt okunur görür; anlaşma özeti formu teslimat yoksa kampanyanın varsayılan teslimatlarıyla dolar) Brief'in davetliye gösterilmesi.
  - ✅ ~~**3.19-N7 [ÖZELLİK]**~~ (2026-10-14, müsaitlik: "İş alıyorum / Şu an dolu" + isteğe bağlı not ve bitiş tarihi (geçince kendiliğinden "İş alıyorum"; okurken
    hesaplanır, saatlik görev de temizler). Web influencer ayarları, mobil Ayarlar. Keşif kartında (web + mobil) "Şu an dolu" çipi, profilde (web + mobil) durum ve not;
    doluyken keşifte her sıralamada sonda, kampanya önerilerinde sonda; keşifte "Yalnızca iş alanlar" filtresi (web + mobil, sunucuda `availableOnly`); teklif penceresi
    (web + mobil) ve toplu davet uyarı gösterir, gönderim serbest) Influencer müsaitliği.
- **Sorunlar / notlar:**
  - ✅ ~~**3.19-S1 [DÜŞÜK]**~~ (2026-10-15: kampanyaya isteğe bağlı "Kişi başı bütçe" ve "Planlanan profil sayısı" (`campaigns.per_creator_budget`, `planned_creators`, canlıda). "Bütçeye sığar" kıyası `campaignBudgetPerCreator`: kişi başı bütçe, yoksa toplam ÷ planlanan profil, yoksa toplam. Web formu + mobil form; davet adımı kişi başı tutarla dolar, etiket kıyas dayanağını yazar) (yeni bulgu) Kampanya önerilerindeki "bütçeye sığar" kıyası en düşük başlangıç fiyatıyla toplam kampanya bütçesini karşılaştırır (kişi başı bütçe
    kavramı yok). Davet adımında kişi başı bütçe × seçilen profil sayısı toplam bütçeyle yan yana gösterilir; sınır uygulanmaz.
  - ✅ ~~**3.19-S2 [DÜŞÜK]**~~ (2026-10-15: mobil kampanya tarihleri ve müsaitlik bitişi uygulama içi takvimle (`components/ui/DateField.js`; yeni yerel paket yok, YYYY-AA-GG sunucuya aynı). CSV yalnızca web'de kalır; mobil not kampanyayı web'de açar) (yeni bulgu) CSV dışa aktarma yalnızca web'de; mobil panoda not var. Mobil tarih alanları (kampanya, müsaitlik bitişi) metin (YYYY-AA-GG);
    tarih seçici eklenebilir.
  - **3.19-S3 [DÜŞÜK]** (yeni bulgu) Toplu davet sırayla gönderilir (25 teklif, her biri bildirim + e-posta + push); sayfa ve mobil uçta `maxDuration = 60`. Resend
    ücretsiz plan kotası (8.4-S1) büyük davetlerde hızla dolabilir (%80'de bildirim e-postaları zaten durur).
  - **3.19-N8 [KARAR]** Spotlight paket listesi (`lib/spotlight/spotlight-plans.ts`, mobil `constants/spotlightPlans.js`): "Kampanya sihirbazı ve toplu davet" Marka Pro'ya
    eklenmedi; kapı yalnızca bayrak açıkken çalıştığı için bugün herkese açık. **Karar (2026-10-14):** satış başladığında, `free_brand_limits_enabled`
    açıldığı anda Marka Pro listesine (web + mobil + SSS) eklenir; o zamana kadar açık kalır (ROADMAP "satış başlarken yapılacaklar").
  - ✅ ~~**3.19-N9 [KARAR]**~~ (2026-10-14, kullanıcı kararı: silme yok, yalnızca arşiv; kod değişikliği yok) Kampanya silme yok (arşiv var); bağlı teklif / ilan silinince bağ `ON DELETE SET NULL`.

### 3.20 Sonuç raporu (yol haritası özellik 3'ün rapor kısmı; 2026-10-14, R2 gerektirmez)
- **Dosyalar:** `lib/collaborations/post-metrics.ts` (takip, Apify ölçümü, saatlik iş, elle güncelleme, okuma, kampanya sonuçları), `lib/collaborations/post-metrics-shared.ts`
  (etiketler, etkileşim hesabı, tipler), `lib/collaborations/collaboration-workspace.ts` (yayında takip satırı açılır; `DeliverableView.metrics`), `app/api/cron/hourly/route.ts`
  (`processDueMetrics`), web `components/dashboard/DeliverableMetricsPanel.tsx`, `app/dashboard/collaborations/[id]/actions.ts` (`refreshMetricsAction`),
  `app/dashboard/brand/campaigns/[id]/{page,report/page,export/route}.ts(x)`, `components/campaigns/{CampaignResultsTable,CampaignResultsLockedCard,PrintButton}.tsx`,
  `lib/campaigns/campaigns.ts` (`campaignFeaturesFor().results`, CSV ölçüm sütunları), mobil `/api/mobile/collaborations/[id]/metrics`, `/api/mobile/campaigns/[id]` (`results`),
  `mobile-app/components/{DeliverableMetrics,CampaignResults}.js`, `constants/postMetrics.js`; migration `20261014000070_deliverable_metrics.sql` (canlıda).
- **Veri:** `deliverable_metric_tracking` (teslimat başına: platform, gönderi linki, durum ölçülüyor / tamamlandı / ulaşılamıyor / ölçülmüyor, sıradaki ölçüm 1 / 7 / 30. gün
  ve zamanı, yayın anındaki takipçi (UGC videoda boş), art arda hata sayısı, son elle güncelleme), `deliverable_metric_snapshots` (beğeni, yorum, izlenme, paylaşım,
  ölçüm anı, aşama `d1`/`d7`/`d30`/`manual`). İkisi de RLS'li, istemciye yalnızca SELECT ve yalnızca iş birliğinin tarafları + admin (`is_collaboration_party`);
  yazımlar service role. Canlıda rollback'li denemeyle doğrulandı: marka ve influencer görür, taraf olmayan marka / influencer 0 satır, istemci INSERT / UPDATE / DELETE
  reddedilir, anon SELECT reddedilir.
- **Ölçüm:** Apify anahtar havuzu (`runApifyActor`; yalnızca herkese açık gönderi linki gider, kişisel veri yok). Instagram gönderi / Reels: `apify~instagram-scraper`
  (`directUrls`, `resultsType: details`; beğeni gizliyse boş), TikTok: `clockworks~tiktok-scraper` (`postURLs`). Story (24 saatte kaybolur) ve YouTube (havuzda anahtar /
  ucuz aktör yok) "ölçülmüyor". Saatlik görevde istatistik yenilemesiyle paralel: tek platform, tek koşu, en fazla 10 gönderi, en eski önce, koşu en geç 10. saniyede başlar;
  seçilen satırlar 1 saat "kiralanır" (üst üste binen tur aynı gönderiyi ölçmez). Gecikmeli turda geçmiş en son aşama tek ölçümle alınır. Gönderiye ulaşılamazsa 6 saat
  sonra tekrar, art arda 3 hatada "ulaşılamıyor" ve durur; servis / kredi kesintisi gönderiye sayılmaz (bir sonraki saat). Eksik takip satırları (son 31 gün) her turda
  tamamlanır.
- **Maddeler:**
  - ✅ ~~**3.20-N1 [ÖZELLİK]**~~ (2026-10-14, ölçüm altyapısı: yukarıdaki tablolar + saatlik iş + Apify; yayından ~1, 7, 30 gün sonra, sonra durur) Yayın linkinden beğeni /
    yorum / izlenme.
  - ✅ ~~**3.20-N2 [ÖZELLİK]**~~ (2026-10-14, iş birliği detayında (web + mobil) teslimat başına son ölçüm, ölçüm geçmişi (son 10), etkileşim ve ölçütü: izlenme varsa
    (beğeni + yorum) / izlenme, yoksa yayın anındaki takipçiye göre (etikette yazar). İki taraf da görür (influencer kendi gönderilerini, ücretsiz). Marka "Şimdi güncelle"
    teslimat başına 6 saatte bir (koşullu güncellemeyle DB kilidi; servis hatasında kilit geri bırakılır); sayfa ve mobil uçta `maxDuration = 60`) Taraflara ölçümler.
  - ✅ ~~**3.20-N3 [ÖZELLİK]**~~ (2026-10-14, kampanya sonuçları: web kampanya panosunda "Sonuçlar" (yayındaki gönderi, toplam izlenme, beğeni / yorum, etkileşim, 1000 izlenme
    başı ve etkileşim başı maliyet; profil satırları), mobil kampanya ekranında aynı; maliyet yalnızca anlaşma özetindeki nakit ve 0'dan büyük ücretten, 1000 izlenme başı
    yalnızca bütün ölçülen gönderilerinde izlenme olan profilde; etiketlerde yazar. Kıyas / ortalama yok. Yazdırılabilir rapor `/dashboard/brand/campaigns/[id]/report`
    (yazdırma CSS'i; tarayıcıdan "PDF olarak kaydet", dış servis yok). CSV'ye ölçüm sütunları) Kampanya raporu.
  - ✅ ~~**3.20-N4 [ÖZELLİK]**~~ (2026-10-14, kapı: `free_brand_limits_enabled` açıkken kampanya düzeyindeki rapor (panodaki Sonuçlar, rapor sayfası, CSV ölçüm sütunları,
    mobil `results`) yalnızca Spotlight Pro (`campaignFeaturesFor().results`, sunucuda); kilit kartı `CampaignResultsLockedCard` (fiyat yok). İş birliği başına ölçüm her
    zaman iki tarafa açık. Bayrak kapalıyken (bugün) herkes görür) Ücretsiz / ücretli ayrımı.
- **Sorunlar / notlar:**
  - **3.20-S1 [ORTA]** (yeni bulgu) Apify aktörlerinin gönderi bağlantısıyla girdi / çıktı alanları bu oturumda canlı denenemedi (oturumdan api.apify.com'a erişim yok;
    toplu deneme yapılmadı). Alanlar savunmacı okunuyor (eşleşmeyen sonuç "ulaşılamadı" sayılır, 3 hatada durur). İlk gerçek yayından sonra `deliverable_metric_snapshots`
    ve saatlik görev çıktısındaki `postMetrics` kontrol edilmeli.
  - ✅ ~~**3.20-S2 [DÜŞÜK]**~~ (2026-10-15: teslimatsız iş birliğinde girilen yayın linki tek "Diğer" teslimatı (yayınlandı) olarak da yazılır ve ölçüm takibi başlar; ölçüm, sonuç raporu ve portföy teslimat üzerinden işler. Anlaşma özeti yokken bu teslimat "Ödeme alamadım" için marka onayı sayılmaz. Canlıda eski kayıt yoktu, geriye dönük işlem gerekmedi) (yeni bulgu) Teslimatsız eski iş birliklerinin tek yayın linki (`collaborations.publish_url`) ölçülmüyor; yalnızca teslimat linkleri. Canlıda bu tür
    kayıt yok (2026-10-14).
  - ✅ ~~**3.20-S3 [DÜŞÜK]**~~ (2026-10-15, varsayılan kabul: güncel ölçekte eşzamanlı 4 Apify koşusu kabul edilebilir; `/admin/api-keys`'ten izlenir) (yeni bulgu) Saatlik görevde eşzamanlı Apify koşusu 3'ten 4'e çıktı (istatistik 3 + ölçüm 1). Bellek sınırına takılırsa anahtar 1 dk "hız limiti"
    alır ve sıradaki tur dener; `/admin/api-keys`'ten izlenir.
  - ✅ ~~**3.20-S4 [DÜŞÜK]**~~ (2026-10-15, varsayılan kabul: yayın anındaki takipçinin son istatistik yenilemesinden alınması yeterli) (yeni bulgu) "Yayın anındaki takipçi" hesabın son istatistik yenilemesinden (en fazla ~3 gün eski) alınır; UGC videosunda tutulmaz (gönderi
    çoğu zaman markanın hesabında).
  - **3.20-S5 [DÜŞÜK]** (yeni bulgu) YouTube linkleri ölçülmüyor ("Bu bağlantı için ölçüm yok"). Havuzda YouTube Data API anahtarı yok; eklenirse ya da ucuz aktör
    seçilirse `fetchPostMetrics`'e eklenir.
  - ✅ ~~**3.20-N6 [ÖZELLİK]**~~ (2026-10-14, 4.3-S7 kararı, `claude/portfolio-results`) **Portföyde iş birliği sonuçları:** influencer/UGC profilinde (web
    `/profile/[username]`, mobil profil detayında "Sonuçlar" sekmesi) tamamlanan iş birlikleri: marka, teslimat türleri, yayın tarihi, iş birliği toplamı ve gönderi
    başına son ölçüm (izlenme, beğeni, yorum, etkileşim; etiketler sonuç raporuyla aynı). Kod `lib/collaborations/portfolio-results.ts` (+ `-shared`), web
    `components/profile/PortfolioResults.tsx`, `app/actions/portfolio.ts`, mobil `components/PortfolioResults.js`, `constants/portfolio.js`, `/api/mobile/portfolio`,
    `/api/mobile/profiles/[id]` (`portfolio`). **Kapı:** başkalarına yalnızca profil sahibi Influencer Pro ise (onaylı + aktif Spotlight + `ipro`,
    `resolveSubscriptionTier` = SPOTLIGHT_PLUS; sunucuda, bayrağa bağlı değil). Sahibi kendi sonuçlarını her zaman görür (influencer Ayarlar sayfası, kendi profili,
    mobil Profil → Sonuçlar) ve Pro değilse fiyatsız kilit notu. Profil erişim kuralı (oturum, marka onayı, keşif çarkı) önce `getProfileForViewer` ile uygulanır.
    **Gizlilik:** influencer iş birliğini tek tek gizler (`portfolio_hidden_items`; gizli kayıt başkalarına hiç gönderilmez). Marka adı yalnızca marka izin verdiyse
    (`brand_portfolio_settings.show_name`, **varsayılan kapalı**; web marka Ayarlar + mobil Ayarlar "İş birliği sonuçlarımda markamın adı görünsün"); yoksa "Bir marka" +
    sektör. Gönderi bağlantısı markayı gösterdiği için izin yoksa başkalarına bağlantı da gönderilmez (bkz. 3.20-N8). Ücret, anlaşma, başlık, not hiç gönderilmez.
    Migration `20261014000090` canlıda; iki tablo da istemcilere tamamen kapalı (RLS açık, politika yok, anon/authenticated SELECT/INSERT/UPDATE reddi rollback'li denemeyle doğrulandı).
  - **3.20-N7 [ÖZELLİK, GÖNDERİM BEKLİYOR]** (2026-10-14) **Haftalık özette detaylı istatistik:** `lib/notifications/weekly-summary.ts` `buildWeeklyCreatorSummary(userId)` (son 7 gün:
    gelen / kabul edilen / bekleyen teklif; Influencer Pro'da ayrıca profil görüntülenme + görüntüleyen marka sayısı ve hafta içinde ölçülen gönderilerin son ölçümü)
    ve `renderWeeklyCreatorEmail` (konu, düz metin, kaçışlı HTML). Admin önizlemesi `/admin/weekly-preview?user=` (menü: "Haftalık Özet Önizleme"; "Pro görünümünü dene").
    **Gönderim ve cron yok:** Resend ücretli plana geçilince eklenecek (e-posta tercihi + %80 kota kuralı uygulanmalı); o zaman Influencer Pro listesine yazılır.
  - ✅ ~~**3.20-N8 [KARAR]**~~ (2026-10-15, kullanıcı varsayılanı kabul etti: marka izni yoksa bağlantı gizli kalır) (yeni, 2026-10-14) Portföyde marka izin vermediyse gönderi bağlantısı da gizleniyor (bağlantı markayı açık eder; daha güvenli seçenek).
    Kullanıcı isterse bağlantı her zaman gösterilebilir (`lib/collaborations/portfolio-results.ts` `showLinks`).
  - **3.20-S6 [DÜŞÜK]** (yeni bulgu) Canlıda tamamlanmış iş birliği yok (2026-10-14); portföy ve haftalık özet gerçek veriyle denenmedi. Toplu testte bir iş birliği
    tamamlanıp ölçüldükten sonra Pro / Pro olmayan profil, gizleme ve marka adı izni kontrol edilmeli.
  - **3.20-N5 [KARAR]** Spotlight paket listesi: "Kampanya sonuç raporu" Marka Pro'ya eklenmedi (dosya başka dalda düzenleniyor). 3.19-N8 ile aynı: bayrak açıldığında
    Marka Pro listesine (web `lib/spotlight/spotlight-plans.ts` + mobil `constants/spotlightPlans.js` + SSS) eklenir. Önerilen satır: "Kampanya sonuç raporu (izlenme, etkileşim,
    maliyet; yazdırılabilir)".

---

### 3.21 Görevler (2026-10-18; ROADMAP "Görevler", `claude/tasks-module`)

- **Veri:** `platform_tasks` (görev tanımı), `task_submissions` (gönderim; görev + kullanıcı + tur başına tek canlı/onaylı kayıt),
  `task_rewards` (bekleyen ödül), `invite_codes`, `user_invites`, özel kova `task-proofs`, ayar `promo_period_enabled`
  (`supabase/migrations/20261018000010_tasks_module.sql`). Tablolar istemci rollerine tamamen kapalı; okuma/yazma yalnızca `lib/tasks/tasks.ts` (service role).
- **Davet:** kayıtta `user_metadata.invite_code` (web `/signup?davet=KOD` + isteğe bağlı alan, mobil kayıt formu) → `record_user_invite` tetikleyicisi
  (`on_auth_user_invite`, kaydı asla engellemez). Davet, davetlinin hesabı `verification_status = 'verified'` olunca doğrulanmış sayılır (`lib/tasks/invites.ts`).
- **Akış:** web `/dashboard/tasks` (menüde "Görevler", iki rol), mobil `Tasks` ekranı (Profil → Görevler), `/api/mobile/tasks`. Tanıtım videosu: link →
  `hold_days` sonra saatlik görev Apify ile ölçer (`processDueTaskMeasurements`; eşik takipçinin `view_ratio`'su, en az `min_views`; altı reddedilir,
  3 kez ulaşılamazsa reddedilir; reklam etiketi kontrolü admin'e not). Story: ekran görüntüsü (imzalı yükleme) → inceleme. Otomatik görevler: koşullar
  sağlanınca "Ödülü talep et" → sunucu yeniden kontrol eder → inceleme. **Her ödül admin onayından geçer** (`/admin/tasks`).
- **Ödüller:** onayda `task_rewards` (indirimde `IM-XXXXXXXX` kodu). Satış başlayınca admin "Ödülleri hesaplara işle": Spotlight süresi
  (planın yükseği, mevcut bitişten itibaren; süresiz plana dokunulmaz), kodlar kullanılabilir. Kodun POS'ta kullanımı ve ilk ay %50 ile birleşmeme kuralı POS işiyle.
- **0₺ dönemi:** `/admin/tasks` anahtarı; açıkken mavi tikte ek şart (onaylı tanıtım videosu + ≥1 tamamlanan iş birliği), güven skorunda Spotlight puanı yok
  (`lib/badges/blue-tick-rules.ts`, `lib/tasks/tasks-promo.ts`; anahtar değişince mavi tik taraması hemen çalışır).
  - ✅ ~~**3.21-N1**~~ (2026-10-19) Liyakatli listeleme: bayrak açıkken keşifte Spotlight önceliği yok. Puan `lib/discovery/merit-ranking.ts`
    (güven skoru Spotlight puanı hariç + tamamlanan iş birliği başına 5, en fazla 50); web ızgarası (`components/discover/DiscoverGrid.tsx`,
    sunucu puanı `utils/fetchInfluencers.ts`), mobil keşif (`lib/profile/profile-reads.ts listDiscoverProfiles`), sıralama `lib/discovery/discover-filters.ts` (`merit`),
    öneriler/uyum skorunda Spotlight +10 sayılmaz. "Dolu" profiller yine sonda; bayrak kapalıyken davranış aynı. Ana sayfadaki "Öne çıkan profiller" Spotlight'a göre kalır.
  - **3.21-N2** "Profil %100" koşulu `utils/profileCompletion.ts` ölçüsüyle (en az 2 sosyal bağlantı dahil) + fiyat kartı + ≥1 tamamlanan iş; portföy R2 ile.
  - ✅ ~~**3.21-N3**~~ (2026-10-26 kararı ve kodu, `claude/decisions-oct26` dcea343: hesabı 0₺ kampanyası başlamadan önce doğrulanan (`verification_status = 'verified'`) her influencer, UGC ve marka hesabı kalıcı **Kurucu Üye** (`founder-member`) rozeti alır, geri alınmaz. Son tarih `platform_settings.founder_badge_cutoff` (null = belirlenmemiş, o ana kadar doğrulanan herkes alır); admin `/admin/tasks` "Kurucu Üye rozeti" kartında tarih (Türkiye saati) + "Şimdi dağıt". Hesap onayında (`awardBadgesForUser` → `lib/badges/founder-badge.ts awardFounderBadgeIfEligible`) ve saatlik görevde (`sweepFounderBadges`, tur başına 100) verilir; kullanıcıya bir kez site içi + push (`badge_change`, e-posta yok). Eski "ilk 1000 influencer" kuralı kaldırıldı. Katalogda iki rolde aynı rozet, tarafsız açıklama, altın çerçeve (web + mobil). Kural `lib/badges/founder-badge-shared.ts` + `tests/founder-badge.test.ts`. Şema değişikliği yok; isteğe bağlı SQL `supabase/manual/2026-10-26_kurucu_uye.sql` (MCP bu oturumda izin vermedi)) Kurucu Üye rozeti (0₺ öncesi gelenlere) karar aşamasında; kod yok.
  - **3.21-N4** (yeni bulgu, karar) Eski kuralla ("ilk 1000 influencer", doğrulama şartı yok) verilmiş `founder-member` rozetleri kod tarafından geri alınmaz; hesabı doğrulanmamış sahipler `supabase/manual/2026-10-26_kurucu_uye.sql` 3. sorgusuyla listelenir. Silinsin mi kullanıcı karar verir (silme komutu dosyada yorum satırı).
  - **3.21-S2 [DÜŞÜK]** (yeni bulgu) `users` tablosunda doğrulama zamanı yok; rozet "son tarihten önce verildi mi"ye göre verilir. Admin onayı rozeti anında verir, ama Spotlight etkinleştirmesiyle otomatik doğrulanan hesap saatlik taramayı bekler: son saatte doğrulanan bu hesap tarih geçtikten sonra taranırsa rozeti alamaz. Önlem: kampanya başlamadan hemen önce "Şimdi dağıt" (admin kartında yazıyor). Gerekirse ileride `users.verified_at` kolonu.
  - **3.21-S1 [DÜŞÜK]** Story kanıtı yalnızca ekran görüntüsü; gerçekten paylaşıldığı admin gözüyle kontrol edilir.
  - ✅ ~~**3.21-S3 [ORTA]**~~ (2026-10-26) Admin görev reddi serbest metindi, itiraz yolu yoktu. Artık hazır neden + açıklama, karar kaydı ve itiraz (6.10).

### 3.22 2026-10-19 düzeltmeleri (`claude/fixes-oct19`)

- ✅ İlan kaldırma duyurusu: admin silerken neden zorunlu (`deleteAdvertAdmin`); markaya bildirim (`advert_removed`) + panele girişte pencere
  (`lib/moderation/admin-notices-shared.ts`: bağlantıda `duyuru=` işareti; web `components/shell/AdminNoticeDialog.tsx`, mobil `components/AdminNoticeSheet.js`). Başvuranlara bildirim.
- ✅ Admin "Şu an çevrimiçi" kartı filtre (sekmeden bağımsız, son görülmeye göre).
- ✅ Hoş geldin mesajı bir kez (`lib/account/welcome-message.ts`: önceki mesaj varsa gönderilmez; çift arasında çok oda varken yeni oda açmıyor).
- ✅ Social Art ibareleri (S.S.S., alt bilgi) ve ana sayfadaki "Öne çıkan profiller" kaldırıldı.
- ✅ Mesaj hızı: kontroller paralel, alıcı bildirimi arka planda (`runInBackground`), gönderimde `revalidatePath` yok, iyimser gönderim (web + mobil).
- ✅ "Görüldü" ve "yazıyor…": Realtime yayın kanalı (`lib/messaging/chat-live-shared.ts`, mobil `constants/chatLive.js`); açılıştaki okuma zamanı sunucudan (`lib/messaging/chat-reads.ts`).
- ✅ Görseller: sohbet, avatar, logo, ilan kapağı yüklemeden önce küçültülüyor (`lib/platform/image-compress.ts`); kendi depomuzdaki avatarlar next/image optimizasyonundan geçiyor (31 gün önbellek).
- ✅ Giriş/çıkış tam sayfa geçiş (girişten sonra boş ekran sorunu); panel ve admin `loading.tsx` iskeleti.
- ✅ Spotlight yazısı yerine ikon (`SpotlightMark`) ve kart parlaması (`.spotlight-card`; mobil `Card spotlight`, `NameWithTick spotlight`).
- ✅ ~~**3.22-N1**~~ (2026-10-19) Supabase **Singapur** (ap-southeast-1) çıktı; fonksiyonlar `iad1`'deydi (her sorgu ABD↔Singapur, ~200 ms). `vercel.json` `regions: ["sin1"]`:
  sorgular aynı bölgede. Kullanıcılar Türkiye'de olduğu için en iyisi ileride Supabase'i Frankfurt'a taşımak (yeni proje + veri/depolama/auth taşıma; **3.22-N3 [KARAR]**), ardından `fra1`. **2026-10-26: Frankfurt taşıma Kasım, plan `docs/REGION_MOVE.md`** (3.22-N3).
- **3.22-N3 [KARAR → Kasım]** (2026-10-26 kararı: Frankfurt taşıma **Kasım'da**, plan `docs/REGION_MOVE.md`; taşıma yapılmadı) Supabase'i Frankfurt'a (`eu-central-1`) yeni projeyle taşıma, ardından `vercel.json` `fra1`.
- ✅ ~~**3.22-N2**~~ (2026-10-26 kararı ve kodu, `claude/decisions-oct26` e517a0b: mobil sohbette görsel düğmesi; görsel `expo-image-manipulator` (~14.0.8, SDK 54) ile en uzun kenar 1600 px JPEG %80'e küçültülür, `/api/mobile/messages/upload-url` (`lib/messaging/chat-upload.ts`) oda üyeliği, kapalı oda, engel ve marka onayı kontrolünden sonra gizli `chat-attachments` kovasına imzalı yükleme adresi verir, mesaj web'in sunucu koduyla `![image](...)` olarak gider; 5 MB sınırı (kova + istemci). `sendMessageAs` artık görsel mesajda dosyanın o odada gönderenin kendi klasöründe olmasını şart koşuyor (web + mobil). Görseller mobilde zaten imzalı adresle gösteriliyordu) Mobil sohbette görsel gönderme yok (yalnızca web); eklenirse `expo-image-manipulator` ile küçültme gerekir.
- **3.22-N4 [DÜŞÜK]** (yeni bulgu) Web sohbeti görseli kovaya doğrudan yüklüyor; depolama yükleme politikası odanın kapalı olmasına bakmıyor. Kapalı odada mesaj gönderilemediği için görünür etki yok, yalnızca sahipsiz dosya kalabilir. Web de imzalı adrese (`createChatUploadUrlAs`) geçirilebilir.
- **3.22-N5 [DÜŞÜK]** (yeni bulgu) `user_badges` üzerinde "Users can delete their own badges" politikası: kullanıcı kendi rozetini silebilir. Kurucu Üye silinirse son tarihe kadar saatlik görev yeniden verir (bildirim tekrar gitmez), sonra geri gelmez. Politika kaldırılırsa DROP POLICY (riskli liste).

## 4. Ortak: rozetler, Spotlight, profil

### 4.1 Rozet kataloğu ve otomatik verme
- **Dosyalar:** `app/badges/data.ts`, `utils/badgeAwarding.ts` (`awardBadgesForUser`), `app/api/award-badges/route.ts`
- **İş:** Influencer: `profile-expert`, `founder-member` (ilk 1000). Marka: `showcase-brand`, `pioneer-brand`.
  `official-business` artık yalnızca `syncOfficialBusiness` ile verilir.
- **Sorunlar:**
  - ✅ ~~**4.1-S1 [ORTA]**~~ ('use server' kaldırıldı; yalnızca sunucu içi çağrılar) Dosya `'use server'`; `awardBadgesForUser(anyUserId)` yetki kontrolsüz çağrılabilir bir aksiyon (yalnızca hak edilen rozetleri verdiği için etki düşük).
  - ✅ ~~**4.1-S2 [ORTA]**~~ (okumalar ve sayım service role ile; sayım hatasında rozet verilmiyor) `founder-member` sayımı RLS'e tabi istemciyle yapılıyor; satırlar gizlenirse fazla kişiye rozet gider. RPC fallback'i artık admin dışı oturumda hata veriyor.
  - ✅ ~~**4.1-S3 [DÜŞÜK]**~~ (kullanıcı kararıyla eşikler, saatlik görev verir/geri alır: `million-club` 1M+ takipçi (`lib/badges/million-club.ts`); `lightning-fast`, `brand-ambassador`, `jet-approval`, `elite-budget` (`lib/badges/activity-badges.ts`, veri `20261009000001`). `five-star` (5 Yıldız) mağaza yayınından sonra (karar 2026-10-10); `trendsetter`, `conversion-wizard`, `global`, `communication-expert`, `loyal-partner` "yakında" kalıyor) Katalogda verme mantığı olmayan rozetler: `brand-ambassador`, `lightning-fast`, `five-star`, `trendsetter`, `million-club`, `conversion-wizard`, marka v1.2/v1.3 rozetleri.

### 4.2 Rozet seçimi ve gösterimi
- **Dosyalar:** `components/badges/{BadgeSelector,BadgeDisplay,BadgeDetailList,BadgeCompactList,BadgeProgressInfo,BadgeCard,BadgeToggle}.tsx`
- **İş:** En fazla 3 rozet gösterilir; DB trigger'ı kazanılmamış rozetin gösterilmesini engeller.
- **Sorunlar:**
  - ✅ ~~**4.2-S1 [ORTA]**~~ (keşif kartları seçilen rozetleri gösteriyor, yalnızca kazanılmışlar; mavi tik her zaman; profil sayfası tüm rozet listesini bilinçli gösteriyor) `/profile/[username]` ve `utils/fetchInfluencers.ts` kullanıcının seçtiği `displayed_badges` yerine tüm kazanılmış rozetleri gösteriyor.
  - ✅ ~~**4.2-S2 [DÜŞÜK]**~~ (marka rozet sayfası `BadgeProgressInfo` ile kazanılanları gösteriyor; kazanma koşulları gerçek kurallarla güncellendi (Marka Elçisi artık "yakında" değil)) (ölü `profile/badges/actions.ts` dosyaları silindi) `influencer/profile/badges/actions.ts` (`updateDisplayedBadges`) ölü; marka rozet sayfası kazanılanları göstermiyor.

### 4.3 Spotlight üyeliği
- **Dosyalar:** `app/actions/spotlight.ts`, `app/dashboard/spotlight/**`, `app/spotlight/page.tsx`, `components/spotlight/*`
- **İş:** Planlar `ibasic`, `ipro`, `mbasic`, `mpro`. 2026-11-23'ten beri Spotlight abonelik kayıtlarından türetilir ve iyzico aboneliğiyle satın alınır (4.7);
  satış bayrağı `payments_enabled` kapalıyken düğmeler "Satın alma yakında", admin elle açar (`toggleUserSpotlight` → `admin` kaydı).
- **Sorunlar:**
  - ✅ ~~**4.3-S1 [YÜKSEK]**~~ (saatlik görev `lib/spotlight/spotlight-expiry.ts` ile kapatıyor; canlıda 12 kullanıcı etkileniyordu) Süresi dolan Spotlight hiç kapanmıyor: `checkSpotlightStatus` kullanıcı istemcisiyle `spotlight_active` yazıyor,
    kolon beyaz listede olmadığı için sessizce düşüyor; cron da kapatmıyor. Süresi dolanlar sıralamada önde, +10 güven puanı ve mavi tik hakkı sürüyor.
    Fonksiyon ayrıca istemciden gelen `userId`'ye güveniyor.
  - ✅ ~~**4.3-S2 [ORTA]**~~ (fiyatlar `lib/spotlight/spotlight-plans.ts`'te tek yerde (değerler değişmedi), seviye eşlemesi 2.9-S2 ile tekleşti; plan sayfaları metadata rolü okumuyor) Fiyatlar birden çok yerde sabit; seviye eşlemesi tutarsız (bkz. 2.9-S2); plan sayfaları metadata rolünü okuyor.
  - ✅ ~~**4.3-S4 [ORTA]**~~ (2026-10-14, kullanıcı onayı) Marka Pro (`mpro`) paketinde "Profil koçu" yazıyordu ama marka tarafında profil koçu yok
    (yalnızca influencer görünümünde düğme). Paketten (web `lib/spotlight/spotlight-plans.ts`, mobil `constants/spotlightPlans.js`, SSS) kaldırıldı; yerine kodda
    gerçekten yalnızca Pro'da açık olan keşif filtreleri ("Verisi olanlar", "Mavi tikli") yazıldı (mobilde de sunucuda Pro kontrolüyle, 3.2-N1).
  - ✅ ~~**4.3-S5 [ORTA]**~~ (2026-10-14, kullanıcı onayı) `resolveSubscriptionTier` her markaya plandan bağımsız `BRAND_PRO` veriyordu. Artık
    gerçek plan: onaylı + aktif Spotlight değilse FREE, `mbasic` → SPOTLIGHT, `mpro` → BRAND_PRO (influencer'daki ibasic/ipro düzeniyle aynı).
    Seviye yalnızca profil sayfasındaki analiz düğmelerini (`InfluencerStats`, `generateAIAnalysis`) belirler. **Değişen:** "Kampanya ROI" analizi
    önceden her markaya açıktı, artık yalnızca Marka Pro'da (diğer markalarda kilit + paket penceresi). "Genel Özet" herkese açık kaldı; "Uyum Skoru"
    düğmesi zaten "Çok yakında" uyarısı veriyor. Paket listelerine ROI eklenmedi (metinlerinde doğrulanmamış iddialar var, bkz. 4.3-S6).
  - ✅ ~~**4.3-S6 [DÜŞÜK]**~~ (2026-10-14, kullanıcı kararı: maddeler çıksın) Influencer paketlerinde "Uyum skoru analizi" ve "Profil koçu" yazıyordu ama
    düğmeler yalnızca "Çok yakın zamanda!" diyordu. Paket listelerinden (web + mobil), influencer Spotlight sayfasından ("Detaylı Profil Analizi" kartı),
    SSS'den çıktı; profil sayfasındaki iki düğme ve `generateAIAnalysis` içindeki iki modül kaldırıldı. "Kampanya ROI" yalnızca profilin kendi ölçümlerini
    yazar (etkileşim hacmi, izlenme oranı, etkileşim oranı); "sektör ortalamasının 3x üzerinde", "birim maliyetiniz çok ucuza gelir", "para kaybettirmez",
    uydurma erişim çarpanı (×2.5 / ×1.2) gibi kaynaksız iddialar çıktı. Web + mobilde benzer kaynaksız iddialar da temizlendi (Genel Özet'te
    "Geleneksel TV reklamlarına rakip", "Ortalamanın üzerinde"; rozet sayfalarında "Algoritmamız rozetli profilleri önceliklendirir" (böyle sıralama yok);
    Spotlight vitrininde "gerçek sonuçlar sunar", "rakiplerinin önüne geç"; site açıklamasında "Türkiye'nin en şeffaf", "doğrudan iletişime geçin").
  - ✅ ~~**4.3-S7 [KARAR]**~~ (2026-10-14, `claude/portfolio-results`: Influencer Pro'ya gerçek özellik "Portföyde iş birliği sonuçları" (3.20-N6) eklendi ve
    paket listesine (web `lib/spotlight/spotlight-plans.ts`, mobil `constants/spotlightPlans.js`, SSS) yazıldı. Haftalık özetin verisi ve admin önizlemesi hazır (3.20-N7);
    gönderim Resend ücretli planı bekliyor, o yüzden listede yok) (yeni bulgu, 2026-10-14) 4.3-S6 sonrası Influencer Basic (99 ₺) ve Pro (199 ₺) listeleri aynı (rozet/çerçeve, öncelikli listeleme,
    profil görüntülenmeleri); kodda da `ipro`'nun ek bir karşılığı kalmadı. Pro'ya çalışan bir özellik eklenene kadar (ör. yol haritasındaki sonuç raporları)
    fiyat/paket kararı kullanıcıda. Uydurma madde eklenmedi.
    **Karar (2026-10-14):** Influencer Pro'ya sonuç raporunun (3.20) üstüne gerçek özellikler gelecek: önce **"portföyde sonuç raporları"** (tamamlanan iş birliklerinin
    ölçümleri influencer profilinde; okuma `lib/collaborations/post-metrics.ts` `listDeliverableMetrics` ile, görünürlük kuralı sunucuda), sonra **"haftalık özette detaylı istatistik"**
    (Resend ücretli plan gerekir). Henüz yapılmadı; madde açık, 3.20 birleştikten sonraki adım (ROADMAP).
  - ✅ ~~**4.3-N1 [KARAR]**~~ (2026-10-15 kullanıcı kararı: fiyatlar `lib/spotlight/spotlight-plans.ts` + mobil `constants/spotlightPlans.js` — Influencer Basic
    149 / 1.490 ₺, Pro 299 / 2.990 ₺; Marka Basic 990 / 9.900 ₺, Pro 2.490 / 24.900 ₺ (aylık / yıllık, yıllık = 10 ay). Marka Pro listesine "Profillerde
    kampanya ROI analizi" eklendi. Marka Basic sınırları `platform_settings`'e yazıldı: günde 10 / ayda 60 teklif, 3 aktif ilan (`20261015000010`, canlıda;
    yalnızca `free_brand_limits_enabled` açıkken uygulanır)) Spotlight fiyatları ve Marka Basic sınırları.
  - ✅ ~~**4.3-S3 [DÜŞÜK]**~~ (`/dashboard/influencer/spotlight` sahte istatistik gösteriyordu; artık `/dashboard/spotlight/influencer`'a yönleniyor. 2026-10-10, kullanıcı kararı: ajans sayfası ve Spotlight seçimindeki "Agency Edition" kartı kaldırıldı; ajans paketi gelince eklenir) `/dashboard/influencer/spotlight` menüde yok; `/dashboard/spotlight/agency` statik "Çok Yakında".

### 4.4 Benzer profiller
- **Dosyalar:** `app/actions/spotlight.ts` (`getSimilarInfluencers`), `SimilarProfilesModal.tsx`
- **Sorunlar:** ✅ ~~**4.4-S1 [YÜKSEK]**~~ (doğrulanmış hesaplardan okunuyor, oturum gerekli) Var olmayan `instagram_stats` kolonunu okuyor → takipçi hep 0, filtre neredeyse hiçbir şey döndürmüyor.
  Yetki/Spotlight kontrolü yok, `limit(5)` filtreden önce.
  - ✅ ~~**4.4-S2 [ORTA]**~~ (2026-10-14) Benzer profil keşfi Spotlight özelliği ama `getSimilarInfluencers` yalnızca oturum, marka onayı ve çarkı
    kontrol ediyordu (kilit yalnızca arayüzde). Artık aktif Spotlight (admin hariç) sunucuda şart. Mobilde karşılığı yok.

### 4.5 Herkese açık profil `/profile/[username]`
- **Dosyalar:** `app/profile/[username]/page.tsx`, `app/profile/actions.ts`
- **Sorunlar:**
  - ✅ ~~**4.5-S1 [YÜKSEK]**~~ (kullanıcı kararı 2026-10-07: profiller yalnızca giriş yapanlara görünür; mevcut davranış doğru) Giriş zorunlu (bkz. 1.1-S1); anon kullanıcının `users` SELECT politikası da yok (bkz. 7.3-S2).
  - ✅ ~~**4.5-S2 [ORTA]**~~ (geri linki izleyicinin rolüne göre; gizli profilin doğrudan açılması bilinçli bırakıldı) `is_showcase_visible=false` profiller açılabiliyor; geri linki influencer izleyici için bile `/dashboard/brand/discover`.
  - ✅ ~~**4.5-S3 [DÜŞÜK]**~~ (kullanıcı kararı 2026-10-08: profil görüntülenmeleri `profile_views` tablosuna kişi başına günde bir kaydediliyor, `record_profile_view`; sayılar yalnızca Spotlight üyesi influencer panelinde `ProfileViewsCard` ile, sunucuda okunuyor. `20261008000002`) `view_profile` / `click_profile` analitik olayları hiç gönderilmiyor.

### 4.6 Analitik olaylar
- **Dosyalar:** `app/actions/analytics.ts`, RPC `track_analytics_event`, tablo `analytics_events`
- **Sorunlar:**
  - ✅ ~~**4.6-S1 [ORTA]**~~ (anon yetkisi kaldırıldı, search_path sabit; `20261007000006`) RPC anon dahil herkese açık ve `search_path`'siz; `click_*` olayları için yalnızca markanın varlığına bakıyor → herkes istediği markanın analitiğini şişirebilir.
  - ✅ ~~**4.6-S2 [DÜŞÜK]**~~ (influencer tarafı için profil görüntülenmeleri eklendi (4.5-S3)) Yalnızca `view_advert` izleniyor; influencer tarafında analitik yok.


### 4.7 Ödemeler ve abonelik (2026-11-23, sahip kararı; `claude/payments`, ayrıntı `docs/PAYMENTS.md`)
- **Dosyalar:** `lib/payments/*` (`billing-shared.ts` saf kurallar, `iyzico.ts` HTTP + imza, `iyzico-flow.ts`, `subscriptions.ts`, `apple.ts`, `google.ts`,
  `store-flow.ts`, `billing-jobs.ts`, `invoice.ts`, `purchase-state.ts`), `app/dashboard/billing/**`, `components/billing/*`, `components/settings/Billing*.tsx`,
  `app/admin/billing/**`, `components/admin/billing/*`, `app/api/payments/**`, `app/api/mobile/billing/**`, `scripts/iyzico-sync-plans.mjs`,
  `mobile-app/constants/iap.js`, `mobile-app/lib/iap.js`, `supabase/migrations/20261123000010_payments.sql` (+ `supabase/manual/2026-11-23_odeme.sql`), `tests/payments.test.ts`.
- **İş:** iyzico Abonelik API'siyle aylık / yıllık otomatik yenilenen kartlı abonelik (sandbox varsayılan, canlıya yalnızca ortam değişkeniyle). Spotlight bütün kaynaklardan
  (iyzico, App Store, Google Play, admin, 0₺ dönemi, görev ödülü) tek fonksiyonla türetilir. Satış `payments_enabled` (varsayılan KAPALI) bayrağının arkasında.
  - ✅ ~~**4.7-N1**~~ (2026-11-23) Veri modeli: `subscriptions` (plan, dönem, kaynak, durum, dönem başı/sonu, dönem sonunda iptal, ek süre, iyzico / Apple / Google
    referansları, indirim, hatırlatma işaretleri), `payments` (her tahsilat, iade alanları, `invoice_status` yer tutucusu), `payment_events` (sağlayıcı bildirimleri,
    benzersiz anahtar, en aza indirilmiş yük, kart verisi yok); `task_rewards.used_at/used_subscription_id`; `platform_settings` `payments_enabled`, `iap_enabled`,
    `promo_ends_at`, `promo_discount_until`. RLS açık, istemci yazmaları kapalı, kullanıcı yalnızca kendi abonelik / ödemesini okur (`payment_events` tamamen kapalı);
    kullanıcı başına bir canlı ücretli abonelik benzersiz indeksle. Bugünkü admin Spotlight üyelikleri `admin` kaydı olarak aktarılır.
  - ✅ ~~**4.7-N2**~~ Tek kaynak: `syncUserSpotlight` (kural `resolveEntitlement`: rolüne uyan, hakkı süren kayıtlar; Pro > Basic, sonra en geç biten; ücretli yinelenen
    abonelikte dönem sonu + 3 gün; doğrulanmamış hesapta kapalı). Admin "Spotlight aç / kapat" ve görev süre ödülleri kayıt açıyor; tablolar yoksa eski doğrudan yazım.
    Kullanıcının Spotlight sayfasındaki "iptal" ücretli abonelikte Ayarlar'a yönlendirir.
  - ✅ ~~**4.7-N3**~~ iyzico: IYZWSv2 imzası, ürün / fiyatlandırma planı, abonelik ödeme formu (kart iyzico'da), sonuç, abonelik okuma, iptal, yükseltme, kart güncelleme,
    yeniden deneme, iade / iptal; uç noktalar resmi Node SDK'sıyla (npm `iyzipay` 2.0.71) karşılaştırıldı. Webhook `/api/payments/iyzico/webhook`: X-IYZ-SIGNATURE-V3
    (yanlışsa işlenmez), her durumda abonelik API'den yeniden okunur, `payment_events` ile bir kez. Plan senkron betiği `scripts/iyzico-sync-plans.mjs` (idempotent, `--dry-run`).
  - ✅ ~~**4.7-N4**~~ Yaşam döngüsü: ödeme → aktif; yenileme → dönem uzar; ödeme alınamadı → `past_due` + 3 gün ek süre + bildirim / push / e-posta "kartını güncelle" →
    ek süre sonu iyzico'da iptal + Spotlight kapanır; kullanıcı iptali → dönem sonuna kadar; Basic ↔ Pro (aynı rol, aynı dönem; yükseltme hemen, düşürme sonraki dönem);
    yıllık yenilemeden 7 gün önce hatırlatma; saatlik görevde kaçan webhook eşitlemesi (sınırlı parti, 45. saniyede durur), yarım kalan ödeme formu kontrolü.
  - ✅ ~~**4.7-N5**~~ İndirimler: ilk ay %50 (0₺ döneminde Pro, aylıkta, ilk ücretli abonelikte) ve görev kodu `IM-XXXXXXXX` (kişiye özel, tek kullanım: ayırma + kullanım
    zamanı); birleşmez, büyük olan geçer; kod ertelenirse sonraki yenilemeye "Kodu kullan". iyzico'da kupon olmadığı için indirimli fiyatlandırma planı + tahsilattan
    sonra `NEXT_PERIOD` ile normal plana dönüş. Fiyat yalnızca sunucuda, iyzico plan fiyatıyla karşılaştırılarak.
  - ✅ ~~**4.7-N6**~~ Web: Spotlight sayfalarında "Abone ol" (aylık / yıllık), `/dashboard/billing/checkout` (fatura bilgisi, kod, üç zorunlu onay kutusu → `/legal` boş yer
    tutucular), sonuç sayfası, Ayarlar > "Üyelik ve ödemeler" (plan, sonraki ödeme, iptal onaylı, paket değiştir, kartı güncelle, kodu kullan, ödeme geçmişi).
  - ✅ ~~**4.7-N7**~~ Admin `/admin/billing` (menü Sistem > Ödemeler): satış ve uygulama içi satın alma bayrakları (onaylı), iyzico modu (sandbox / canlı, anahtar gösterilmez),
    0₺ bitişi ve ilk ay %50 son günü, "0₺ Pro'yu şimdi dağıt", elle tanım / uzat / bitir, ücretli aboneliği iptal, eşitle, tahsilatlar, başarısız tahsilatlar, iade (neden zorunlu), bildirim günlüğü.
  - ✅ ~~**4.7-N8**~~ Mobil mağaza temeli: `/api/mobile/billing/status` (her kaynaktan hak, canlı abonelik, satın alınabilir mi), `/api/mobile/billing/verify` (StoreKit 2 JWS:
    Apple kök zinciri + OID + imza, varsa App Store Server API; Google: Play Developer API `subscriptionsv2` + onay), `/api/payments/apple/notifications` (V2, JWS),
    `/api/payments/google/rtdn` (gizli anahtar + API'den yeniden okuma). Satın alma `appAccountToken` / `obfuscatedAccountId` = kullanıcı kimliğiyle bağlanır. Mobil Spotlight
    ekranı sunucudaki hakkı ve "aktif aboneliğin var"ı gösterir; satın alma `IAP_ENABLED=false` (expo-iap eklenmedi, Expo Go'da çalışsın diye).
  - ✅ ~~**4.7-N9**~~ 0₺ kampanyası: anahtar açık + bitiş tarihi girilmişse doğrulanmış her influencer / markaya bitişe kadar Pro (`promo` kaydı, saatlik görev + düğme); tarih
    değişince kayıtlar güncellenir; 7 gün önce bildirim + e-posta; bitişte kapanır. (ROADMAP "toplu Pro verme ve süre sonu, bitiş hatırlatmaları, ilk ay indirimi".)
  - ✅ ~~**4.7-N10**~~ e-Arşiv: `payments.invoice_status` + `issueInvoice` kancası (boş, TODO), `docs/PAYMENTS.md` bölüm 8.
  - ✅ ~~**4.7-S1 [YÜKSEK]**~~ (2026-11-24: sahip SQL Editor'de `BEKLEYEN_HEPSI_2026-11-24.sql` çalıştırdı; canlıda doğrulandı) SQL canlıda değil (Supabase MCP bu oturumda izin vermedi): `supabase/manual/2026-11-23_odeme.sql` SQL Editor'de çalıştırılmalı. Çalıştırılana kadar
    ödeme arayüzü gizli, admin Spotlight eski yoldan çalışır. Yerel Postgres'te taslak tablolarla iki kez denendi.
  - **4.7-S2 [YÜKSEK]** iyzico sandbox'ta uçtan uca denenmedi (oturumdan iyzico'ya ağ erişimi yoktu). Doğrulanacaklar: GET imzasında gövde, abonelik yanıt alanları
    (`orders`, tarih biçimi), `upgrade NOW` ücretlendirmesi ve yeni referans, abonelik tahsilatı iadesi (`/v2/payment/refund`). Liste `docs/PAYMENTS.md` bölüm 5, adımlar `docs/TOPLU_TEST.md` 7e.
  - **4.7-S3 [ORTA]** Webhook imza sırası dokümandan teyit edilemedi; yanlışsa bildirimler "imza geçersiz" diye işlenmez, saatlik eşitleme yakalar (`IYZICO_MERCHANT_ID` boşken imza kontrol edilmez).
  - **4.7-S4 [KARAR / AVUKAT]** Mesafeli Satış Sözleşmesi, Ön Bilgilendirme Formu, Abonelik / otomatik yenileme / iptal koşulları, Gizlilik metninde ödeme işleyenleri
    (`/legal` sekmeleri "Avukat metni bekleniyor"). Bunlar gelmeden `payments_enabled` açılmaz.
  - **4.7-S5 [SAHİP]** iyzico üye işyeri başvurusu (şirket sonrası), canlı anahtarlar Vercel'e, `scripts/iyzico-sync-plans.mjs` canlıda, iyzico panelinde webhook adresi + V3 imza.
  - **4.7-S6 [SAHİP]** e-Arşiv fatura sağlayıcısı (muhasebeci); gelince `lib/payments/invoice.ts`.
  - **4.7-S7 [SAHİP]** App Store Connect ve Play Console: abonelik ürünleri, sunucu bildirim adresleri, In-App Purchase anahtarı, hizmet hesabı, Pub/Sub; ardından expo-iap +
    EAS geliştirme derlemesi, `IAP_ENABLED=true`, "Satın alımları geri yükle" düğmesi (`docs/PAYMENTS.md` bölüm 7).
  - **4.7-S8 [KARAR]** Canlıda TCKN: kullanıcı vermezse `11111111111` gidiyor; iyzico / e-Arşiv için gerekli mi (iyzico + muhasebeci).
  - **4.7-S9 [KARAR]** İlk ay %50: yalnızca aylık planda uygulandı (yıllıkta yok), süre sınırı yok (`/admin/billing` "İlk ay %50 son günü" ile konabilir). 0₺ Pro yalnızca
    doğrulanmış hesaplara dağıtılıyor (Spotlight zaten doğrulanmamış hesapta açılmıyor). Sahip onaylamalı.
  - **4.7-S10 [DÜŞÜK]** Aylık ↔ yıllık geçiş yok (iyzico aynı abonelikte dönem değiştirmiyor): kullanıcı iptal edip dönem sonunda yeniden abone olur.
  - **4.7-S11 [DÜŞÜK]** Mağaza ödemelerinde tutar: Apple işlemindeki fiyat varsa yazılıyor, Google'da yok (0 görünür); ödeme geçmişinde "—".

---

## 5. İletişim

### 5.1 Mesaj kutusu
- **Dosyalar:** `app/dashboard/messages/page.tsx`, `components/messages/{Inbox,ChatThread,Composer,MessageMenu,ProfileSheet}.tsx`
  (yeni görünüm, 2026-10-14), `lib/messaging/conversation-jobs.ts` (sohbetin bağlı olduğu iş), `app/dashboard/messages/send/actions.ts`
- **İş:** Karşı tarafa göre gruplanmış sohbetler (teklif, başvuru, destek odaları birleşik), metin + görsel eki.
- **Sorunlar:**
  - ✅ ~~**5.1-S1 [YÜKSEK]**~~ (kullanıcı kararı: doğrudan mesaj açılmayacak. `?userId=` artık yeni oda açmıyor, yalnızca mevcut sohbeti açıyor; teklif listeleri teklifin kendi odasına gidiyor. Mobil tarafı 10.3-S4) Doğrudan sohbet başlatma bozuk: `MessagesPage.tsx` `offer_id`/`advert_application_id` olmadan oda ekliyor,
    `restrict_rooms_insert` trigger'ı reddediyor; `?userId=` ile mevcut oda yoksa yalnızca konsola hata düşüyor. Mobilde de aynı (10.3-S4).
  - ✅ ~~**5.1-S2 [YÜKSEK]**~~ (her oda için yalnızca son mesaj ve okunmamış sayısı; 20'lik gruplar halinde paralel) Sunucu sayfası tüm odaların tüm mesajlarını iki kez, sınırsız yüklüyor; PostgREST 1000 satır sınırı son mesajları ve okunmamış sayılarını kesiyor.
  - ✅ ~~**5.1-S3 [ORTA]**~~ (thread yalnızca karşı taraf değişince yükleniyor; realtime kanalı liste güncellemesinde yeniden kurulmuyor) Her yeni mesaj `conversations`'ı değiştirip tüm thread'i temizleyip yeniden yüklüyor (titreme).
  - ✅ ~~**5.1-S4 [ORTA]**~~ (yalnızca chat-attachments adresi görsel sayılıyor, diğerleri düz metin; boyut sınırı PR #19) Görseller `![image](url)` ile algılanıyor; herkes istediği URL'yi gönderip `next/image` üzerinden açtırabiliyor (bkz. 8.5-S1). Ek boyut kontrolü yok.
  - ✅ ~~**5.1-S5 [ORTA]**~~ (5 MB/görsel sınırı canlıda; yükleme politikası oda katılımcısıyla sınırlandı — canlıda mevcut "Authenticated users can upload chat attachments" politikası ALTER ile daraltıldı, bkz. `20261007000017`) `chat-attachments` bucket'ı hiçbir migration'da yok, politika yok; public URL ile servis ediliyor (bkz. 7.5-S2).
  - ✅ ~~**5.1-S6 [DÜŞÜK]**~~ (okunmamış sayısı kenar çubuğunda tek kanca/tek kanalla izleniyor) Her mesajda engel kontrolü için sunucu aksiyonu; `SidebarLink` iki kez render edilip aynı adlı iki kanal açıyor.
  - ✅ ~~**5.1-S7 [ORTA]**~~ (2026-10-14, yeni görünüm: sondan 500 mesaj okunuyor) Seçilen sohbetin mesajları eskiden yeniye ve sınırsız
    çekiliyordu; PostgREST 1000 satır sınırı yüzünden 1000 mesajı geçen sohbette en yeni mesajlar hiç görünmüyordu. Daha eskileri için
    "önceki mesajlar" yüklemesi henüz yok (500'den uzun sohbet nadir).
  - ✅ ~~**5.1-N1**~~ (2026-11-24, kullanıcı isteği: sohbet görselleri Supabase yerine üçüncü taraf depoda, kota için) R2 ayarlıysa yeni sohbet görselleri
    Cloudflare R2'ye imzalı PUT ile yüklenir (`lib/messaging/chat-upload.ts`, web `createChatUpload`, mobil `/api/mobile/messages/upload-url` `size` ile); mesajda
    `![image](r2://chat/{oda}/{gönderen}/{dosya})`. Gönderimde yol ve dosyanın varlığı / boyutu sunucuda kontrol edilir (`sendMessageAs`). Görüntüleme yalnızca
    odanın taraflarına 1 saatlik imzalı bağlantı (`lib/messaging/chat-attachments.ts`, web `signChatAttachments`, mobil `/api/mobile/messages/attachments`); admin şikâyet
    ekranı da açar (`getAttachmentUrl`, erişim günlüğü). Eski Supabase görselleri olduğu gibi çalışır; R2 ayarlı değilse eski yol sürer. Hesap silmede `chat/{oda}/` silinir.
  - ✅ ~~**5.1-N2**~~ (2026-11-24, kullanıcı kararı: sohbette sıkıştırılmış önizleme, "İndir" ile tam boy; zamana bağlı görünmezlik yok) R2'de önizleme
    (en uzun kenar 1600 px) ve tam boy orijinal (JPEG/PNG/WEBP, en fazla 20 MB) ayrı saklanır; mesajda `…/{ad}.webp?full=jpg`. Görsel kalıcıdır; erişim bağlantısı
    12 saatlik ve süresi dolunca / açılmazsa istemci kendiliğinden yeniler (görsel başına en fazla 3 deneme). "İndir" tam boyu verir (`chatAttachmentDownloadAs`,
    web `downloadChatAttachment`, mobil `/api/mobile/messages/attachments` `action: 'download'`). Admin şikâyet ekranı tam boyu açar.

### 5.2 Eski sohbet sayfası
- **Dosyalar:** `app/chat/[roomId]/page.tsx`, `components/chat/ChatWindow.tsx`
- **Sorunlar:** ✅ ~~**5.2-S1 [DÜŞÜK]**~~ (yetim `/chat` sayfası ve `ChatWindow` silindi) Hiçbir yerden bağlanmıyor (yetim), dashboard layout'u dışında; robots'ta engellenmemiş.

### 5.3 Okundu takibi
- **2026-10-10'dan beri tek sistem:** `public.room_reads` (user_id, room_id, last_read_at; RLS: yalnızca kendi satırı ve katıldığı oda;
  zaman sunucu saatini geçemez). Kod: `lib/messaging/room-reads.ts`; web mesaj kutusu, kenar çubuğu sayacı, teklif/başvuru rozetleri ve
  mobil mesaj ekranı (`PATCH /api/mobile/messages`) bunu kullanır.
- Eski: `message_reads` tablosu (canlıda yok) ve `auth.user_metadata["last_read_<roomId>"]` (artık okunmuyor/yazılmıyor).
- **Sorunlar:**
  - ✅ ~~**5.3-S1 [YÜKSEK]**~~ (`message_reads` tablosu canlıda yok, rozetler hep 0 çıkıyordu; sayım `last_read_<roomId>` metadata ile, `lib/messaging/unread-messages.ts`) Teklif ve başvuru ekranlarındaki okunmamış rozetleri hiç temizlenmiyor.
  - ✅ ~~**5.3-S2 [ORTA]**~~ (2026-10-10: `room_reads` tablosu + RLS + tetikleyici, migration `20261010000000_room_reads.sql` canlıya uygulandı; mevcut 11 metadata anahtarının 10'u (biri silinmiş odaya ait) tabloya taşındı, RLS canlıda denendi. Birleşik sohbet açılınca aynı kişiyle olan tüm odalar okundu oluyor. Eski anahtarların silinmesi 5.3-S3) Sistem B her mesaj sayısı değişiminde metadata yazıyor; her oda için bir anahtar ekleyerek JWT/çerezi şişiriyor;
    aynı kişiyle birleşik odalardan yalnızca seçili oda okundu oluyor.
  - ✅ ~~**5.3-S3 [DÜŞÜK]**~~ (2026-10-10: kullanıcı onayıyla eski anahtarlar canlıda silindi; `last_read_` içeren kullanıcı sayısı 0 olarak doğrulandı) Kullanıcıların auth metadata'sında eski `last_read_<roomId>` anahtarları duruyor
    (canlıda 5 kullanıcıda 11 anahtar). Hiçbir kod okumuyor; zararsız ama JWT'de yer kaplıyor. Silmek için (veri değişikliği, kullanıcı çalıştırır):
    `UPDATE auth.users SET raw_user_meta_data = raw_user_meta_data - ARRAY(SELECT k FROM jsonb_object_keys(raw_user_meta_data) k WHERE k LIKE 'last_read_%') WHERE raw_user_meta_data::text LIKE '%last_read_%';`

### 5.3b Realtime yayını (2026-10-07)
- ✅ Canlıda yayında yalnızca `messages` vardı: teklif, başvuru, oda, gizlenen teklif, bildirim, destek, şikâyet ve rozet
  dinleyicilerine hiç olay gelmiyordu. 8 tablo eklendi (`20261007000016`; hepsinde RLS açık, kolon gizleme yok).
  `users` bilerek eklenmedi (gizli kolonlar). Var olmayan `message_reads` dinleyicileri (aynı kanaldaki `messages`
  aboneliğini bozabiliyordu) kaldırıldı. `users` tablosunu dinleyen 4 kanal hâlâ olay almaz (tasarım gereği).

### 5.4 Bildirimler
- **Dosyalar:** `components/dashboard/NotificationsPopover.tsx`, `app/actions/notifications.ts`, tablo `notifications`
- **Sorunlar:**
  - ✅ ~~**5.4-S1 [YÜKSEK]**~~ (2026-10-09, kullanıcı kararı: `lib/notifications/notify.ts`; yeni teklif, teklif yanıtı / görüşme isteği, yeni başvuru, başvuru sonucu, yeni mesaj (oda başına saatte bir, çevrimiçiyken e-posta yok, içerik e-postaya konmaz), destek yanıtı, sarı tik değişikliği için site içi bildirim; önemli olaylarda e-posta. Mobilden gelen olaylar mobil güncellemesinde) Yeni teklif, teklif durumu, yeni başvuru, başvuru durumu, yeni mesaj, destek yanıtı için hiçbir bildirim ya da e-posta üretilmiyor.
    Tek üreticiler admin paneli ve Spotlight bildirimi.
  - ✅ ~~**5.4-S2 [DÜŞÜK]**~~ (etiket kaldırıldı) Header herkese sabit "PREMIUM" etiketi gösteriyor.
  - ✅ ~~**5.4-S3 [ORTA]**~~ (2026-10-14, kullanıcı onayı) Admin hesabı onaylayınca / reddedince (`verifyUser`, `rejectUser`) kullanıcıya hiçbir
    bildirim gitmiyordu. Artık `account_status` olayı: site içi + push + e-posta ("Platform Güncellemeleri" tercihine bağlı, önemli olay sayıldı);
    marka ve influencer için ayrı metin, yalnızca durum gerçekten değişince.
  - ✅ ~~**5.4-S4 [DÜŞÜK]**~~ (2026-10-14, kullanıcı onayı) İlana yeni başvuru markaya yalnızca site içi + push gidiyordu. Artık e-posta da gider
    ("İlan Başvuruları" tercihi); aynı alıcıya aynı bağlantıyla saatte en fazla bir e-posta (`EMAIL_THROTTLED_EVENTS`), arada gelen başvurular
    site içi + push. Mesajdaki saatlik özet düzeniyle aynı.

### 5.5 Otomatik mesajlar / hoş geldin mesajı
- **Dosyalar:** `lib/account/welcome-message.ts`, `app/actions/automated-messages.ts`
- **Sorunlar:**
  - ✅ ~~**5.5-S1 [ORTA]**~~ (olmayan kolonlar kaldırıldı) Hoş geldin mesajı migration'larda olmayan kolonlara yazıyor (`messages.receiver_id`, `is_read`, `rooms.last_message_at`) → büyük ihtimalle sessizce başarısız (doğrulanmadı).
  - ✅ ~~**5.5-S2 [ORTA]**~~ (gönderen en eski admin hesabı; destek@ hesabı hiç yoktu, mesaj hiç gitmiyordu) İki destek kimliği: kod `destek@influmatch.net`'i arıyor, migration `support@influmatch.com` (id `000…0`) ekliyor.
  - ✅ ~~**5.5-S3 [DÜŞÜK]**~~ (ikinci `sendNotification` server action'ı silindi; vitrin bildirimi sunucuda yazılıyor, bağlantısı panele gidiyor) `sendNotification` adı iki modülde farklı imzayla export ediliyor; Spotlight bildirim metni influencer'a yönelik.

### 5.6 Engelleme ve şikayet
- **Dosyalar:** `app/dashboard/users/block/actions.ts`, `app/dashboard/messages/report/actions.ts`, tablolar `user_blocks`, `message_reports`
- **İş:** Çift yönlü engel kontrolü (trigger + aksiyon), mesajlar değiştirilemez (trigger), şikayetler admin'e.
- **Sorunlar:**
  - ✅ ~~**5.6-S1 [ORTA]**~~ (uygulama artık çağırmıyor; istemci rollerinden yetki kaldırıldı) `log_message` RPC'si anon dahil herkese açık; mesaj içeriğini (200 karakter) ve kullanıcı id'lerini Postgres loglarına yazıyor (loglarda kişisel veri, spam edilebilir).
  - ✅ ~~**5.6-S2 [DÜŞÜK]**~~ (`checkIfBlocked` silindi, `isUserBlocked` kaldı) `checkIfBlocked` ve `isUserBlocked` aynı işi yapıyor.

---

## 6. Admin

Tüm admin sayfaları rolü kendi içinde kontrol ediyor; `app/admin/layout.tsx` yok, kontrol bloğu ~25 kez kopyalanmış.

### 6.1 Admin paneli `/admin`
- **Dosyalar:** `app/admin/page.tsx`, `components/admin/AdminPanel.tsx`
- **İş:** Tüm kullanıcılar (service role, `ADMIN_USER_SELECT`), onay bekleyen / doğrulanmış / reddedilmiş sekmeleri, toplu işlemler,
  Spotlight ve rozet modalları, vergi levhası incelemesi, kurumsal e-posta durumu, ilanlar, başvurular, bildirim gönderimi.
- **Sorunlar:**
  - ✅ ~~**6.1-S1 [ORTA]**~~ (oturum kontrolü try dışında; bakım mesajı genelleştirildi) `redirect('/login')` `try` içinde; NEXT_REDIRECT yakalanıp "Bir Hata Oluştu" ekranı gösteriliyor.
  - ✅ ~~**6.1-S2 [DÜŞÜK]**~~ (2026-10-08: `/admin` sayfasında da PGRST116 çıkarıldı, sabit "21-23 Kasım" mesajı genel mesaja çevrildi) `PGRST116` rate limit sayılıyor; eski "21-23 Kasım bakım" mesajı sabit; başka statüdeki kullanıcılar hiçbir listede yok.
  - ✅ ~~**6.1-S4 [DÜŞÜK]**~~ (2026-10-09, yeni bulgu) Admin menüsünde "geçici" bir Dashboard bağlantısı marka paneline gidiyordu; yerine Mesajlar, Geri Bildirimler, Destek Talepleri.
  - ✅ ~~**6.1-S3 [ORTA]**~~ (toplu silme deleteUser kullanıyor; kendini/admini silme koruması PR #7) Toplu silme kendini veya başka bir admini silmeye karşı korumasız.

### 6.2 Admin aksiyonları (`app/admin/actions.ts`)

| Aksiyon | İş | Bilinen sorun |
|---|---|---|
| `verifyUser` / `rejectUser` / `updateAdminNotes` | statü ve not | ✅ rozet hatasında da sayfalar tazeleniyor; ✅ ret nedeni zorunlu + karar kaydı (6.10) |
| `manuallyAwardBadges` | — | **ölü** |
| `manuallyAwardSpecificBadge` | rozet ver (mavi tik → override) | — |
| `toggleUserSpotlight` | Spotlight aç/kapa, kullanıcıyı otomatik doğrular | ✅ hata metninden admin e-postası çıkarıldı |
| `verifyTaxId` | vergi onayı → `syncOfficialBusiness` | — |
| `resendVerificationEmail` / `forceVerifyEmail` | auth e-posta işlemleri | ✅ site URL'si yoksa influmatch.net |
| `resetVerifiedBadges` / `setBlueTickOverride` / `toggleBlueTick` | mavi/sarı tik | — |
| `deleteUser` | profil + auth silme | ✅ ~~**6.2-S1 [YÜKSEK]**~~ (ortak silme fonksiyonu; admin kendini ve diğer adminleri panelden silemez) profil silme hatası yalnızca loglanıyor (aktif anlaşma trigger'ı hatası yutuluyor), kendini/admini silme koruması yok |
| `getAllAdverts` / `deleteAdvertAdmin` | ilan yönetimi | dosya yolu `split('/').pop()` → alt klasördeki dosyalar artık kalıyor |
| `adminUpdateInstagramData` | Apify ile IG güncelle | ✅ ~~**6.2-S2 [ORTA]**~~ (kullanıcı yenilemesiyle aynı `refreshInstagramAccount`: kilit, geçmiş, profil ve mavi tik senkronu; doğrulanmamış hesabı doğrulamaz) her zaman `is_verified:true` yazıyor, `syncBlueTick` çağırmıyor |
| `adminManualConnectInstagram` | IG'yi elle bağla | ✅ hedef rol, kullanıcı adı çakışması, geçmiş satırı |
| `getAllApplications` / `getAdminUserCard` / `getTaxDocumentUrl` / `rejectTaxVerification` | okuma, imzalı URL, red | ✅ levha reddi hazır nedenle + markaya bildirim (6.10) |

### 6.3 Bildirim gönderimi
- **Dosyalar:** `components/admin/NotificationsPanel.tsx`, `app/actions/notifications.ts`
- **Sorunlar:** ✅ ~~**6.3-S1 [DÜŞÜK]**~~ (başlık/mesaj uzunluğu, tür, yalnızca site içi bağlantı, en fazla 5000 alıcı, 500'lük parçalar) Toplu gönderimde boyut sınırı yok, `link` doğrulanmıyor; "tüm kullanıcılar" sunucu props'undan geliyor.

### 6.4 Geri bildirim yönetimi `/admin/feedback`
- **Dosyalar:** `app/admin/feedback/{page,actions}.ts(x)`, `components/admin/FeedbackAdminPanel.tsx`
- **Sorunlar:** ✅ ~~**6.4-S1 [DÜŞÜK]**~~ (`updateFeedbackNote`; panelde not ekle/düzenle) `admin_notes` gösteriliyor ama yazan aksiyon yok.

### 6.5 Destek yönetimi `/admin/support`
- **Dosyalar:** `app/admin/support/{page,actions}.ts(x)`, `components/admin/SupportTicketsPanel.tsx`
- **Sorunlar:** ✅ ~~**6.5-S1 [ORTA]**~~ (kapatılmış talebin yeniden açılması düzeltildi; yanıtta kullanıcıya bildirim + e-posta, yanıt metni e-postaya konmuyor) `addAdminResponse` kapalı talebi bile `in_progress`'e çekiyor; kullanıcıya bildirim/e-posta gitmiyor.

### 6.6 Mesaj şikayetleri `/admin/messages`
- **Dosyalar:** `app/admin/messages/{page,actions}.ts(x)`, `components/admin/MessageReportsPanel.tsx`
- **Sorunlar:** ✅ ~~**6.6-S1 [YÜKSEK]**~~ (mesaj silinmiyor, içerik sabit metinle değiştiriliyor; orijinal içerik `message_reports.message_snapshot`ta saklanıyor) `deleteMessage` kullanıcı istemcisiyle siliyor; `messages` için DELETE politikası yok (ve silmeyi engelleyen trigger var) →
  0 satır silinip başarı dönüyor. Silme çalışsa bile `ON DELETE CASCADE` şikayet kaydını da siler (denetim izi kaybı).

### 6.7 API anahtar havuzu ekranı `/admin/api-keys`
- **Dosyalar:** `app/admin/api-keys/{page,data,actions}.ts(x)`, `components/admin/ApiKeysPanel.tsx`
- **İş:** Apify anahtarlarını ekle, sırala, kapat, sağlık kontrolü, test e-postası. Gizli anahtarlar maskeli.
- **Sorunlar:**
  - ✅ ~~**6.7-S1 [DÜŞÜK]**~~ (2026-10-10, kullanıcı kararı: Gemini tamamen kaldırıldı — `lib/gemini.ts` silindi; havuz, sağlık kontrolü, saatlik görev, admin ekranı ve ortam belgeleri yalnızca Apify. Tablodaki `provider` CHECK kısıtı ve canlıdaki 1 gemini satırı bırakıldı; kod bu satırları listelemiyor/kontrol etmiyor. 2026-10-10 itibarıyla satır canlıda hâlâ duruyor (1 adet); kullanıcı isterse SQL Editor'de siler: `DELETE FROM public.api_keys WHERE provider = 'gemini';`. `moveApiKey` kısmı 6.7-S2'ye ayrıldı) Gemini sağlayıcısı listede ama artık hiçbir modül kullanmıyor (bkz. 8.3-S2); `moveApiKey` transaction'sız.
  - ✅ ~~**6.7-S2 [DÜŞÜK]**~~ (2026-10-10: `public.move_api_key(p_id, p_direction)` SECURITY DEFINER SQL fonksiyonu tek ifadede sağlayıcının anahtarlarını kilitler, komşuyla yer değiştirir ve sırayı 10/20/30 diye yeniden yazar; yalnızca service role çalıştırabilir. Migration `20261010000002_move_api_key.sql` canlıya uygulandı, yetkiler ve geri alınan denemeyle davranış doğrulandı) (6.7-S1'den ayrıldı) `moveApiKey` transaction'sız; yarıda kalırsa sonraki sıralamada numaralar yeniden düzeliyor.

### 6.8 Manuel Instagram bağlama `/admin/manual-connect`
- **Dosya:** `app/admin/manual-connect/page.tsx`
- **Sorunlar:** ✅ ~~**6.8-S1 [ORTA]**~~ (sunucu kontrolü `app/admin/layout.tsx`; admin panelinde "Manuel Instagram Bağlama" bağlantısı. Aksiyon artık hedefin influencer olduğunu, kullanıcı adının başka hesapta olmadığını kontrol ediyor, geçmiş satırı yazıyor) Sayfada sunucu tarafı admin kontrolü yok (aksiyon kontrol ediyor); panelden bağlantı yok.

### 6.9 Vergi levhası inceleme
- **Dosya:** `components/admin/TaxVerificationReview.tsx` (AdminPanel içinde). Onay `verifyTaxId`, red `rejectTaxVerification`. Bilinen açık sorun yok.
  2026-10-26'dan beri red hazır nedenle (6.10) ve markaya bildirim gidiyor (önceden bildirim yoktu).

### 6.10 Ret nedeni ve itiraz `/admin/appeals` (2026-10-26, kullanıcı isteği; `claude/rejection-appeals`)
- **İstek:** "Bir kullanıcıyı reddederken sebep belirtebilelim. Onlar da itiraz edebilsinler. Admin panelinde o itirazlar için de bir şey yap."
- **Veri:** `moderation_decisions` (subject_type `account` / `tax_document` / `task_submission`, subject_id, user_id, reason_code, reason_text ≤ 500,
  decided_by, decided_at) ve `moderation_appeals` (decision_id **benzersiz** = karar başına tek itiraz, message ≤ 1000, attachment_path, status
  open / accepted / rejected, response_text, outcome, resolved_by, resolved_at). İkisi de istemci rollerine tamamen kapalı (RLS açık, politika yok, REVOKE);
  okuma/yazma yalnızca `lib/moderation/moderation.ts` (service role), her işlemde kararın sahibi kodda kontrol edilir. Ek dosyalar özel `appeal-files` kovasında
  (PDF/JPG/PNG/WEBP, 5 MB, günde 5 yükleme, imzalı yükleme adresi). Migration `20261026000010_moderation_appeals.sql`.
- **Kurallar:** `lib/moderation/moderation-shared.ts` (mobil kopya `mobile-app/constants/moderation.js`, `tests/mobile-parity.test.ts`; testler `tests/moderation.test.ts`).
  Akışa özel hazır nedenler + "Diğer" (açıklama zorunlu). İtiraz yalnızca karar **hâlâ geçerliyken** (hesap hâlâ reddedilmiş ve en son karar; levha hâlâ
  reddedilmiş ve en son levha; görev gönderimi reddedilmiş ve aynı tur için yeni gönderim yok). Yanıtlanan karara ikinci itiraz yok; kullanıcı asıl işi yeniden gönderebilir.
- **Bildirim:** `lib/notifications/notify.ts` yeni olaylar `moderation_decision` (levha reddi) ve `appeal_result` (itiraz sonucu), ikisi de e-postalı ("Platform Güncellemeleri");
  hesap reddi (`account_status`) ve görev reddi (`task_update`) metinleri artık nedeni ve itiraz hakkını yazıyor.
- ✅ ~~**6.10-S1 [YÜKSEK]**~~ (2026-10-26) Hesap reddi, vergi levhası reddi ve görev gönderimi reddi nedensiz verilebiliyordu (levha reddinde varsayılan metin, hesap
  reddinde hiç neden yoktu, hesap reddinde kullanıcı nedeni hiçbir yerde göremiyordu). Artık üçü de ortak `components/admin/RejectReasonDialog.tsx` (hazır neden +
  açıklama) ile; toplu hesap reddinde aynı neden hepsine. `rejectUser(userId, reason)`, `rejectTaxVerification(id, reason)`, `reviewSubmission(id, 'reject', reason)`.
- ✅ ~~**6.10-S2 [ORTA]**~~ (2026-10-26) Kullanıcı nedeni ve itirazı görür: web `components/appeals/AppealBox.tsx` — reddedilmiş hesapta `RejectedScreen`
  (önceden yalnızca destek e-postası), marka profilinde vergi levhası kartı, Görevler kartı. Mobil `components/AppealCard.js` — yeni `Rejected` ekranı
  (`screens/AccountRejectedScreen.js`; önceden reddedilen hesap girişte oturumu kapatıp toast gösteriyordu), İşletme doğrulama, Görevler. Mobil uç `/api/mobile/appeals`
  (GET kararlar, POST `upload-url` / `submit`).
- ✅ ~~**6.10-S3 [ORTA]**~~ (2026-10-26) Admin `/admin/appeals` (menüde Destek > "İtirazlar", açık itiraz sayısı rozeti: `NavItem.countKey` + `AppShell navCounts`):
  durum (Açık / Kabul edilen / Reddedilen / Tümü) ve tür filtresi, ayrıntıda kullanıcı (kart bağlantısı `/admin?ara=<id>` ilgili sekmeyi ve kartı açar), asıl karar ve
  nedeni, itiraz metni, ek (10 dk imzalı bağlantı). **Kabul et:** hesap → "Bekleyen", levha → "İnceleme gerekli", görev → "İncelemede" (onay ayrıca verilir; ekranda
  yazar). Kayıt o sırada reddedilmiş değilse değişiklik yapılmaz, kullanıcıya bildirilir. Görevde aynı tur için yeni gönderim varsa kabul hata verir. **Reddet:** yanıt zorunlu.
  Yanıtı yazan ve zaman kaydedilir; iki admin aynı anda yanıtlarsa yalnızca biri geçer.
- ✅ ~~**6.10-S4 [ORTA]**~~ (2026-11-24: sahip SQL Editor'de `BEKLEYEN_HEPSI_2026-11-24.sql` çalıştırdı; canlıda doğrulandı) Tablolar ve `appeal-files` kovası **canlıda yok**: bu oturumda Supabase bağlantısı izin vermedi. `supabase/manual/2026-10-26_ret_nedeni_itiraz.sql`
  SQL Editor'de çalıştırılmalı. O zamana kadar kod çökmez: retler nedenle bildirilir, karar kaydı/itiraz arayüzü görünmez, `/admin/appeals` uyarı gösterir.
- ✅ ~~**6.10-S5 [DÜŞÜK]**~~ (2026-10-26: `appeal-files` kullanıcı klasörü `USER_FOLDER_BUCKETS` listesine eklendi; hesap silinince itiraz ekleri de siliniyor) (KVKK işine) Hesap silinince karar ve itiraz satırları CASCADE ile siliniyor ama `appeal-files/{uid}/` dosyaları `lib/account/account-deletion.ts`
  tarafından henüz silinmiyor (o dosya paralel KVKK oturumunun alanında; ekleme yapılmadı).
- **6.10-N1** Bilinçli kapsam dışı: saatlik görevin otomatik görev retleri (izlenme eşiği, ulaşılamayan gönderi) admin kararı değil, itiraz edilemez (yeni gönderim yapılır);
  ilan kaldırma (`deleteAdvertAdmin`, ilan silinir, geri alınamaz) nedenli ama itirazsız. Sosyal hesap doğrulamasında admin reddi yok (bio kodu otomatik).

---

## 7. Veri katmanı (Supabase)

### 7.1 Migration düzeni
- `supabase/schema.sql` (temel) + `supabase/migrations/`: **58 zaman damgasız** eski dosya (`add_*`, `fix_*`, `delete_*`, `test_*`; elle SQL Editor'a yapıştırılmak üzere,
  bazıları yalnızca tanı SELECT'i) + 20241129 → 20261007 zaman damgalı dosyalar. Migration çalıştırıcı yok.
- `supabase/cron/hourly_jobs.sql` — pg_cron + Vault, elle çalıştırılır.
- **Sorunlar:**
  - ✅ ~~**7.1-S1 [YÜKSEK]**~~ (2026-10-09: canlı şemadan katalog sorgularıyla tam temel üretildi, `20261009000000_schema_baseline.sql`: 26 tablo, kısıtlar, 99 indeks, 33 fonksiyon, 20 trigger, 74 politika, tablo/kolon/fonksiyon yetkileri, realtime, kovalar. Eski dosyalar `_archive/`. Yeni kurulum: temel + sonraki migration'lar, `supabase/README.md`. Önceki not: kısmen: bilinen sapmalar `20261007000011` ile kapatıldı, `20260316000001` artık influencer_id'yi kendisi ekliyor. Tam doğrulama için repo dosyalarını boş bir veritabanında sırayla çalıştıran bir deneme gerekir) Canlı DB repodan neredeyse kesin sapmış (bkz. 7.6); migration'lar sıfırdan sırayla oynatılamıyor (`20260316000001` var olmayan `influencer_id`'yi kullanıyor).
  - ✅ ~~**7.1-S2 [ORTA]**~~ (`20241209023500` IF NOT EXISTS; `create_user_badges_table` politikaları DROP IF EXISTS + kısıt DO bloğu, rozet ekleme canlıdaki gibi yalnızca admin) Bazı migration'lar idempotent değil (`20241209023500` IF NOT EXISTS'siz, `create_user_badges_table` korumasız ADD CONSTRAINT).
  - ✅ ~~**7.1-S3 [ORTA]**~~ (tasarım gereği güvenli varsayılan: yeni kolon gizli doğar. Kural: herkese açık yeni bir `users` kolonu eklenirken aynı migration'da `GRANT SELECT (kolon) ON public.users TO anon, authenticated;` yazılır) Kolon bazlı yetki (`20260930000001`) sonradan eklenen her kolonu gizliyor; yeni herkese açık kolon için GRANT bloğu tekrar çalıştırılmalı (unutması kolay).

### 7.2 Tablolar

| Tablo | Amaç | Erişim özeti |
|---|---|---|
| `users` | profil, rol, statü, vergi, Spotlight, rozet seçimi, kurumsal e-posta | bkz. 7.3 |
| `social_accounts` | doğrulanmış sosyal hesap + istatistik | SELECT herkese (tüm kolonlar); yazma yalnızca sunucu |
| `social_account_history` | istatistik geçmişi | sahibi/admin okur; yazma yalnızca sunucu |
| `offers` | teklifler | taraflar okur; INSERT yalnızca doğrulanmış marka; kolon kilidi trigger'ı |
| `advert_projects` / `advert_applications` | ilan ve başvuru | açık veya sahibi okur; INSERT doğrulanmış marka; politikalar karışık (7.7) |
| `rooms` / `messages` / `message_reads` | sohbet | katılımcı; oda yalnızca teklif/başvuru bağlantısıyla; mesajlar değiştirilemez |
| `message_reports` / `user_blocks` | şikayet / engel | bildiren ve admin / engelleyen |
| `notifications` | uygulama içi bildirim | sahibi okur; INSERT yalnızca admin |
| `favorites` / `favorite_lists` / `favorite_list_items` | favori ve listeler | sahibi marka |
| `dismissed_offers` | gizlenen teklifler | sahibi |
| `user_badges` | kazanılmış rozetler | SELECT herkese; yazma yalnızca admin/sunucu |
| `support_tickets` / `feedback_submissions` | destek ve geri bildirim | sahibi + admin |
| `analytics_events` | ilan görüntüleme vb. | marka kendi verisini okur; yazma RPC ile |
| `api_keys` / `system_state` | anahtar havuzu ve sistem durumu | yalnızca service role |
| `tax_verifications` | vergi levhası kayıtları | sahibi okur; yazma yalnızca sunucu |
| `corporate_email_verifications` | bekleyen e-posta kodları (hash) | yalnızca service role |
| `collaborations` | teklif/başvuru kabulünden doğan iş birliği (3.14) | taraflar ve admin okur; yazma yalnızca sunucu |
| `rate_cards` | influencer fiyat kartı (3.14) | sahibi, doğrulanmış marka ve admin okur; yazma yalnızca sunucu |
| `collaboration_agreements` / `collaboration_deliverables` / `collaboration_submissions` / `collaboration_payments` | anlaşma özeti, teslimatlar, taslak geçmişi, ödeme teyidi (3.18) | taraflar ve admin okur; yazma yalnızca sunucu |
| `offer_templates` | marka teklif şablonları (3.15) | sahibi okur; yazma yalnızca sunucu |
| `saved_adverts` / `advert_alerts` | kaydedilen ilanlar, ilan alarmları (3.15) | sahibi okur; yazma yalnızca sunucu |
| `advert_alert_runs` | alarm eşleştirmesi yapılan ilanlar (3.15) | yalnızca service role |
| `campaigns` | marka kampanyaları: brief, hedef, bütçe, varsayılan teslimatlar (3.19) | sahibi marka ve admin okur; yazma yalnızca sunucu; davetli influencer brief'i sunucudan |
| `deliverable_metric_tracking` / `deliverable_metric_snapshots` | sonuç raporu: gönderi ölçüm takvimi ve ölçümler (3.20) | iş birliğinin tarafları ve admin okur; yazma yalnızca sunucu |
| `portfolio_hidden_items` / `brand_portfolio_settings` | portföyde gizlenen iş birlikleri, markanın "adım görünsün" tercihi (3.20-N6) | yalnızca service role (istemcilere kapalı) |
| `consent_records` / `privacy_audit_log` | rıza kayıtları (kayıt onayı, çerez, pazarlama) ve hassas erişim günlüğü (14) | yalnızca service role (istemcilere kapalı); SQL `supabase/manual/2026-10-26_kvkk.sql` |

### 7.3 `users` koruma katmanı
- RLS: authenticated herkes okur; anon için SELECT politikası **yok**. Kolon bazlı gizlilik: email, phone, tax_id, tax_office, tax_office_city,
  admin_notes ve sonradan eklenen tüm kolonlar (blue_tick_override, corporate_email…) istemciye kapalı.
- Trigger'lar: `users_before_insert_guard` (güvenli değerler), `users_before_update_guard` (yazılabilir kolon beyaz listesi, vergi doğrulama,
  yasal bilgi değişince onay/sarı tik sıfırlama, kazanılmamış rozet gösterimini engelleme, web sitesi alan adı değişince kurumsal e-posta onayını düşürme),
  `check_user_deletion_integrity`, auth tarafında `handle_new_auth_user`, `on_auth_user_email_verified`, `sync_user_email_from_auth`.
- **Sorunlar:**
  - ✅ ~~**7.3-S1 [ORTA]**~~ (`20261008000001`: olmayan kolonlar listeden çıktı, mobil push için `push_token` eklendi; `push_token` artık hiçbir istemciye okunmuyor) Beyaz listede `push_notifications_enabled`, `website` var ama bu kolonlar yok; `push_token` ise ne kolon ne beyaz listede (mobil push hiç kaydedilmiyor).
  - ✅ ~~**7.3-S2 [YÜKSEK]**~~ (`/api/check-username` düzeldi; anon profil okuma kullanıcı kararıyla kapalı kalıyor) Anon SELECT politikası olmadığı için herkese açık profil ve `/api/check-username` (kayıt öncesi her zaman "müsait" der) çalışmıyor.
  - ✅ ~~**7.3-S3 [ORTA]**~~ (canlıda realtime yayınında yalnızca messages var; users yok, sızıntı yolu yok) `users` realtime yayınındaysa `postgres_changes` olayları kolon yetkisine bakmadan tüm satırı gönderebilir → gizli kolon sızıntısı riski (canlıda doğrulanmalı).

### 7.4 RPC'ler ve fonksiyonlar
- **Güvenlik denetimi (2026-10-07):** tetikleyici fonksiyonların RPC çağrı izni kaldırıldı; `get_my_private_profile` /
  `get_offer_contact_email` anon'a kapatıldı; `website_host` search_path sabitlendi (`20261007000014`). Açık kalanlar:
  `is_admin()` anon'a açık (RLS'te kullanılıyor, gerekli); `pg_net` public şemada (taşımak riskli);
  **Auth → sızdırılmış şifre koruması kapalı** (Supabase'de yalnızca Pro planında açılabiliyor; Free planda panelde görünmüyor — Pro'ya geçilince açılmalı).
- **Performans denetimi (2026-10-07):** 17 indekssiz yabancı anahtar indekslendi (`20261007000015`). Ertelenenler (mevcut
  ölçekte etkisiz, kural yeniden yazımı riskli): 66 politikada `auth.uid()` satır başına değerlendiriliyor (`(select auth.uid())`
  ile sarılmalı), 123 "çoklu permissive politika" (aynı işlem için birden çok kural; 7.7 temizliğiyle birlikte birleştirilmeli),
  15 kullanılmayan indeks (veri az, yanıltıcı).
- **2026-10-08:** `20261008000001` tüm politikalarda `auth.uid()` / `auth.role()` / `is_admin()` çağrılarını `(SELECT ...)` ile sarıyor
  (77 politika); `20261008000003` birebir kopya ve ölü 13 politikayı siliyor. Kalan çoklu permissive politikalar farklı koşullu
  (ör. teklifte gönderen/alıcı); birleştirmek okunabilirliği düşürür, ölçek gerektirene kadar bırakıldı.
- **Yeni bulgular (2026-10-08, `20261008000001` ile kapatıldı):**
  - ✅ ~~**7.4-S4 [YÜKSEK]**~~ `messages` üzerindeki ikinci INSERT kuralı ("User can send messages to their rooms") gönderen ve engel
    kontrolü yapmıyordu; permissive kurallar OR'landığı için odadaki taraf karşı taraf adına mesaj yazabiliyor ve engeli atlayabiliyordu.
  - ✅ ~~**7.4-S5 [ORTA]**~~ `track_analytics_event` içindeki hedefsiz `RETURNING id` yüzünden her çağrı hata veriyordu; kod tabloya
    doğrudan yazıyordu ve tablo herkese yazılabilirdi (marka analitiği şişirilebiliyordu). Fonksiyon düzeltildi, doğrudan yazım kapatıldı.
  - ✅ ~~**7.4-S6 [ORTA]**~~ `users` için "Public profiles are viewable by everyone" anon'a açıktı ve anon kolon yetkileri vardı:
    giriş yapmadan profiller API'den okunabiliyordu (kural 2'ye aykırı). Kural authenticated'a daraltıldı, anon okuma yetkisi kaldırıldı.
  - ✅ ~~**7.4-S8 [DÜŞÜK]**~~ (2026-10-09, `20261009000002`, kullanıcı çalıştırdı, canlıda doğrulandı) `restrict_social_accounts_columns` ve `protect_social_account_metrics`
    trigger'ları tabloda olmayan kolonlara (`following_count`, `verified_at`, `avg_likes`) yazıyordu; istemci UPDATE kuralı
    olmadığı için tetiklenmiyordu. Doğru kolonlarla yeniden yazıldı (kullanıcı SQL'i çalıştırınca ✅).
  - ✅ ~~**7.4-S9 [DÜŞÜK]**~~ (2026-10-09 canlıda doğrulandı: eski fonksiyonlar ve `message_logs` yok; temizlik SQL'i: `supabase/manual/2026-10-09_temizlik.sql` / `20261009000003`; ayrıca `messages` ve `social_accounts` üzerindeki tekrar eden trigger'lar ve boş `message_logs` tablosu. Kullanıcı çalıştırınca ✅) Kullanılmayan fonksiyonlar: `protect_user_critical_data`, `restrict_users_sensitive_columns` (trigger'ı yok),
    `log_message` (uygulama çağırmıyor). `offers` üzerinde aynı işi yapan iki trigger (`restrict_offers_trigger`,
    `secure_offers_trigger`). DROP gerektirdiği için toplu temizlik SQL'ine bırakıldı.
  - ✅ ~~**7.4-S7 [DÜŞÜK]**~~ `rooms` "System can create rooms" `WITH CHECK (true)`; `message_logs` herkese yazılabilirdi.
- Güvenli: `is_admin()`, `get_my_private_profile()`, `get_offer_contact_email()`, `award_user_badge()` (artık yalnızca admin/sunucu),
  `is_valid_tax_number()`, `website_host()`, `record_api_key_result()` (yalnızca service role).
- **Sorunlar:**
  - ✅ ~~**7.4-S1 [ORTA]**~~ (her iki RPC de anon'a kapalı) `track_analytics_event` ve `log_message` anon dahil herkese açık (bkz. 4.6-S1, 5.6-S1).
  - ✅ ~~**7.4-S2 [ORTA]**~~ (public şemasındaki tüm SECURITY DEFINER fonksiyonlarında search_path = public) SECURITY DEFINER trigger fonksiyonlarının çoğunda `search_path` sabitlenmemiş.
  - ✅ ~~**7.4-S3 [DÜŞÜK]**~~ (canlıda fonksiyon yok; repo `20261008000003` ile eşitlendi) `handle_delete_auth_user` boş taslak, trigger'ı yorumda.

### 7.5 Storage bucket'ları

| Bucket | Tanım | Politika | Risk |
|---|---|---|---|
| `avatars` | elle | public okuma; yazma ilk klasör = uid | web marka/influencer ve mobil yükleme yolları uymuyor |
| `advert-hero-images` | elle | yalnızca kendi `{uid}/` klasörüne yükler (2026-10-09_kapak_politikasi.sql); sahibi siler | eski dosyalar kökte |
| `feedback-images` | elle | aynı desen | destek ekleri de burada (public) |
| `tax-documents` | migration | özel; yalnızca kendi klasörüne INSERT | — |
| `chat-attachments` | `20261008000004` | gizli; okuma ve yükleme oda taraflarına | imzalı URL |

- **Sorunlar:**
  - ✅ ~~**7.5-S1 [YÜKSEK]**~~ (2026-10-09: "avatars insert" `2026-10-09_mobil_sikilastirma.sql` ile kaldırıldı, canlıda doğrulandı; kendi klasörüne yükleme "Users can manage their own avatar" ile sürüyor. Önceki not: ölü "Tam Yetki" politikaları 7 Ekim toplu SQL'iyle silindi (doğrulandı). Kalan tek iş: "avatars insert" yayındaki mobil sürüm public/<uid>/ yüklediği için mobil sürüm çıkınca kaldırılacak) `20260317000005` dosyası var olmayan `storage.policies` tablosundan DELETE yapıyor; dosyanın tamamı hata verip geri alınmış olabilir
    (avatars politikaları, users SELECT değişikliği ve `track_analytics_event` sertleştirmesi dahil). Canlıda kontrol edilmeli.
  - ✅ ~~**7.5-S2 [ORTA]**~~ (`20261008000004`: kova gizli, okuma yalnızca oda taraflarına; sohbet görselleri 1 saatlik imzalı bağlantıyla, admin raporlanan fotoğrafı 10 dk'lık bağlantıyla açıyor) `chat-attachments` için migration ve politika yazılmalı, özel bucket + imzalı URL'ye geçilmeli.

### 7.6 Şema kayması (kodda var, migration'da yok)
- ✅ ~~**7.6-S1 [YÜKSEK]**~~ (`20261007000011` ile repoya eklendi) `advert_applications.influencer_id` — politikalarda, web ve mobilde kullanılıyor, hiç oluşturulmamış.
- ✅ ~~**7.6-S2 [ORTA]**~~ (`20261007000011`) `social_accounts.verification_code`, `has_stats`, `last_scraped_at` — kod yazıyor; canlıda var olmalı, repoda yok.
- ✅ ~~**7.6-S3 [ORTA]**~~ (`20261007000011`) `users.role='admin'` — `schema.sql` CHECK yalnızca influencer/brand'e izin veriyor; hiçbir migration genişletmiyor.
- ✅ ~~**7.6-S4 [DÜŞÜK]**~~ (temel dosyası canlıyı birebir yansıtıyor; kodda geçen olmayan kolonlar 5.5-S1 ile kaldırılmıştı, mobil `feedback` 10.3-S8 ile düzeltildi) `feedback` tablosu (mobil), `rooms.last_message_at`, `messages.receiver_id`, `messages.is_read`, `advert_projects.brand_id`, `users.push_token`.

### 7.7 Çakışan migration'lar
- ✅ ~~**7.7-S1 [YÜKSEK]**~~ (advert_applications için `20261007000005` canlıda uygulandı) Permissive politikalar OR'lanıyor: `advert_applications` için "kabul edilmişse silinemez" kuralı eski serbest politika düşürülmediği için etkisiz;
  doğrulanmamış influencer da başvurabiliyor.
- ✅ ~~**7.7-S2 [ORTA]**~~ (`20261007000009` 7 Ekim toplu SQL'iyle uygulandı; gevşek kurallar silindi, doğrulandı) Eski `fix_advert_projects_rls.sql` uygulanmışsa doğrulanmamış markalar ilan açabilir.
- ✅ ~~**7.7-S3 [DÜŞÜK]**~~ (temel dosyasında `handle_new_auth_user` tek tanım; enum `spotlight_plan_enum` (ibasic, mbasic, ipro, mpro). Önceki not: koddaki `'basic'|'pro'` cast'i kaldırıldı; kalan iş fonksiyon geçmişini baseline migration'da tek tanıma indirmek, 7.1-S1) `handle_new_auth_user` 8 kez yeniden tanımlanmış; `spotlight_plan` CHECK → enum → enum geçişi kayıplı eşleme yapmış, kodda hâlâ `'basic'|'pro'` cast'i var.

---

## 8. Altyapı ve entegrasyonlar

### 8.1 API route'ları

| Route | Yetki | İş |
|---|---|---|
| `GET /api/auth/{instagram,tiktok}/login` · `callback` | oturum + state çerezi | OAuth bağlama (2.3) |
| `POST /api/mobile/verify-{instagram,tiktok}` | Bearer JWT | mobil bio doğrulama (2.1-S1: sınırsız) |
| `GET /api/cron/refresh-stats` | `Bearer CRON_SECRET` | günlük istatistik yenileme (2.2) |
| `GET /api/cron/hourly` | `Bearer CRON_SECRET` | anahtar sağlık kontrolü + e-posta, mavi tik taraması, iş birliği otomatik tamamlama (3.14), teklif süresi ve ilan alarmları (3.15), süresi geçen "Şu an dolu" temizliği (3.19) |
| `GET/POST/DELETE /api/mobile/offer-templates` · `GET/POST /api/mobile/saved-adverts` · `GET/POST/DELETE /api/mobile/advert-alerts` | Bearer JWT | teklif şablonları (marka), kaydedilen ilanlar ve alarmlar (influencer) (3.15) |
| `GET/POST /api/mobile/collaborations` · `GET/PUT /api/mobile/rate-card` | Bearer JWT | iş birliği listesi ve işlemleri, fiyat kartı (3.14) |
| `GET/POST /api/mobile/collaborations/[id]` | Bearer JWT | takip alanı: anlaşma özeti, teslimatlar, ödeme teyidi (3.18) |
| `GET /api/mobile/first-steps` | Bearer JWT | ilk adımlar kontrol listesi durumu (3.16) |
| `GET/POST /api/mobile/campaigns` · `GET/PATCH/POST /api/mobile/campaigns/[id]` · `GET/POST /api/mobile/availability` | Bearer JWT | kampanyalar, öneriler, toplu davet, bağlama; müsaitlik (3.19) |
| `GET /dashboard/brand/campaigns/[id]/export` | oturum (sahibi marka) | kampanya tablosu CSV (3.19) |
| `POST /api/account/export` · `POST /api/mobile/account/export` | oturum / Bearer JWT | "Verilerimi indir" JSON, 10 dk sınır (14.2-S1) |
| `POST /api/mobile/account/delete` | Bearer JWT + şifre | uygulama içi hesap silme (14.5-S1) |
| `POST /api/consent` | oturum (yoksa kayıt yok) | çerez tercihinin rıza kaydı (14.3-S4) |
| `POST /api/award-badges` | admin | rozet verme (2.6-S1) |
| `GET /api/check-username` | yok | kullanıcı adı müsaitliği (7.3-S2) |
| `GET /api/test-welcome` | yok | 410 dönen ölü taslak |
| `GET /auth/callback` | — | e-posta bağlantısı; her zaman çıkış yaptırıyor (1.4-S1) |

### 8.2 Zamanlanmış işler
- **Vercel cron** (`vercel.json`): `refresh-stats` her gün 09:00 UTC.
- **Supabase pg_cron** (`supabase/cron/hourly_jobs.sql`): her saat `/api/cron/hourly`, gizli anahtar Vault'ta.
  Saatlik görev 2026-10-14'ten beri gönderi ölçümlerini de alır (3.20, istatistik yenilemesiyle paralel, tek Apify koşusu, en fazla 10 gönderi).
- **Sorunlar:**
  - ✅ ~~**8.2-S2 [ORTA]**~~ (2026-10-09, yeni bulgu) Saatlik ve günlük cron yeni Apify koşusunu 25. saniyeye kadar başlatıyordu; koşu 45 sn sürebildiği için görev 60 sn sınırını aşıyor, pg_net zaman aşımı alıyordu (8 Ekim 06:00 ve 09:00). Yeni koşu en geç 10. saniyede başlıyor.
  - ✅ ~~**8.2-S1 [YÜKSEK]**~~ (Spotlight kısmı) Süresi dolan Spotlight'ı kapatan bir iş yok (4.3-S1); `refresh-stats` zaman aşımı (2.2-S2).

### 8.3 API anahtar havuzu
- **Dosyalar:** `lib/platform/api-keys.ts` (`withApiKey`, otomatik geçiş, bekleme süreleri), `lib/profile/apify.ts`, `lib/platform/api-key-health.ts` (`lib/gemini.ts` 2026-10-10'da silindi, 6.7-S1)
- **Sorunlar:**
  - ✅ ~~**8.3-S1 [DÜŞÜK]**~~ (anahtarlar duruma göre sıralanıyor: sağlıklılar önce, kredisi biten/hata verenler sona) `isKeyUsable` bekleme süresi olmayan `exhausted`/`error` anahtarları yine deniyor.
  - ✅ ~~**8.3-S2 [DÜŞÜK]**~~ (içerik üretme fonksiyonu ve tipleri kaldırıldı; yalnızca anahtar sağlık kontrolü kaldı) `generateGeminiContent` ve `@google/generative-ai` paketi kullanılmıyor (vergi kontrolü yerelde).
  - ✅ ~~**8.3-S3 [DÜŞÜK]**~~ (`fetchExternal` 50 sn, Resend 15 sn; Apify `?timeout=45` ile çalıştırmayı da durduruyor) `fetch` çağrılarında zaman aşımı yok.
  - ✅ ~~**8.3-S4 [KRİTİK]**~~ (2026-10-15 kontrol: Apify aylık limiti Ekim'de sıfırlandı; anahtar aktif, 119 başarılı / 0 hatalı çağrı, bu ay 0,34 $ / 5 $; kullanım /admin/api-keys'ten izleniyor) Apify hesabı aylık kullanım sınırına dayanmıştı (HTTP 403 "Monthly usage hard limit exceeded"); 5 Ekim civarı hesap doğrulamaları ve istatistik yenilemeleri başarısızdı.

### 8.4 E-posta (Resend)
- **Dosya:** `lib/notifications/email.ts` (`sendEmail`, `sendAdminAlertEmail`). Kullanım: admin uyarıları, kurumsal e-posta kodları.
- **İzleme:** `lib/notifications/resend-status.ts` — her gönderimde Resend kota başlıkları kaydedilir; anahtar, gönderici alan adı ve kota durumu `/admin/api-keys` sayfasında ve saatlik kontrolde.
- **Sorunlar:**
  - ✅ ~~**8.4-S1 [YÜKSEK]**~~ (kullanıcı kararı: ücretsiz planda kalınıyor; kota %80'i geçince bildirim e-postaları duruyor (site içi sürer), doğrulama/şifre e-postaları etkilenmiyor, admin uyarısı saatlik kontrolde) Ücretsiz plan günde 100, ayda 3000 e-posta. Kurumsal e-posta kodları ve admin uyarıları aynı kotayı paylaşıyor; kota dolunca markalara kod gitmez. İzleme ve uyarı eklendi, risk sürüyor (çözüm: ücretli plan veya ikinci sağlayıcı).
  - bkz. 3.11-S2 ve 5.4-S1 (kullanıcıya işlem e-postası yok).

### 8.5 Konfigürasyon
- `next.config.js`, `vercel.json`, `package.json`, `middleware.ts`
- **Sorunlar:**
  - ✅ ~~**8.5-S1 [ORTA]**~~ (yalnızca Supabase deposu ve Instagram/TikTok CDN'leri; optimize görseller 31 gün önbellekte) `images.remotePatterns hostname: '**'` → görsel optimizasyonu açık proxy (maliyet/kötüye kullanım).
  - ✅ ~~**8.5-S2 [ORTA]**~~ (main'de Next 14.2.35) Next 14.0.4 eski ve güvenlik yamaları eksik; yükseltilmeli.
  - ✅ ~~**8.5-S4 [DÜŞÜK]**~~ (2026-10-09, yeni bulgu) Vercel Speed Insights bileşeni çift eklemeyi düzeltirken tamamen kaldırılmıştı; ölçüm toplanmıyordu. Kök layout'a geri eklendi.
  - ✅ ~~**8.5-S3 [DÜŞÜK]**~~ (next-intl, pg, xlsx, uuid kaldırıldı; dev script'i platformdan bağımsız) Kullanılmayan bağımlılıklar: `@google/generative-ai`, `pg`, `xlsx` (bilinen açıkları var), `uuid`; `next-intl` yalnızca ölü layout'ta.
    `dev` script'i Windows'a özel `set` sözdizimi.

### 8.6 Ortam değişkenleri

| Değişken | Amaç |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` | istemciler |
| `SUPABASE_SERVICE_ROLE_KEY` | admin istemcisi, cron, sosyal istatistik, vergi |
| `CRON_SECRET` | iki cron route'u |
| `APIFY_API_TOKEN`, `GEMINI_API_KEY`, `GEMINI_MODEL` | havuza tek seferlik aktarım |
| `RESEND_API_KEY`, `EMAIL_FROM`, `ALERT_EMAIL_TO`, `ALERT_EMAIL_FROM` | e-posta |
| `TAX_AUTO_APPROVE` | vergi levhası otomatik onayı (varsayılan kapalı) |
| `INSTAGRAM_CLIENT_ID/SECRET`, `TIKTOK_CLIENT_KEY/SECRET` | OAuth |
| `NEXT_PUBLIC_SITE_URL` | yönlendirme, e-posta linkleri, sitemap |
| `SUPABASE_DB_URL` | `env.example`'da var, kullanılmıyor |

### 8.7 Gizli bilgiler ve repo hijyeni
- ✅ ~~**8.7-S1 [KRİTİK]**~~ (2026-10-15 kullanıcı kararı: yok sayıldı. Dosya silindi; RocketAPI kodda hiçbir yerde kullanılmıyor, anahtar yalnızca o rocketapi.io hesabını ilgilendiriyor. Kullanıcı paneli bulamadı; hesap kullanılmıyorsa risk yok) (kısmen: dosya silindi; anahtarın rocketapi.io panelinde iptali kullanıcıda, iptal edilince ✅ yap) `test-rocket-reels-debug.js` dosyasında canlı görünen bir RocketAPI anahtarı commit'lenmiş. Anahtar iptal edilip yenilenmeli,
  dosya silinmeli (git geçmişinde kalacağı için iptal şart).
- ✅ ~~**8.7-S2 [DÜŞÜK]**~~ (takipten çıkarıldı) `.env.local.txt` `.gitignore`'a rağmen takip ediliyor (yalnızca URL + anon key).
- ✅ ~~**8.7-S3 [DÜŞÜK]**~~ (başıboş dosyalar silindi) Başıboş dosyalar: `validate_json.js`, `fix_turkish.js`, `crop_icon.py`, boş `types.ts`, `tsc_output.txt`, `tasarim-sistemi-analizi.txt`.
- ✅ ~~**8.7-S5 [ORTA]**~~ (2026-10-09, yeni bulgu) Sunucu ve tarayıcı kayıtlarına `console.log` ile kişisel veri yazılıyordu (admin e-postası, kayıt yanıtı, onboarding formu, Spotlight güncellemesinde hedef e-posta). Tüm `console.log` çağrıları kaldırıldı (44), uyarı kayıtlarında e-posta yerine kimlik.
- ✅ ~~**8.7-S4 [ORTA]**~~ (JSON-LD, sitemap ve robots influmatch.net) Alan adı tutarsızlığı: sitemap/robots/JSON-LD `influmatch.com`, geri kalan her şey `influmatch.net`.

### 8.9 Ürün notu: dosya depolama ("Drive" yapısı)
- **8.9-N1** (2026-10-10, güncel karar: Cloudflare R2 ile kurulacak, Akademi videolarıyla birlikte Kasım'da; bkz. `docs/ROADMAP.md`) Siteye Drive benzeri bir dosya yapısı kurulacak (karar, 7 Ekim): görseller ve dosyalar (avatar, logo, ilan kapakları,
  sohbet ekleri, vergi belgeleri) için düzenli klasör yapısı ve daha düşük depolama/aktarım maliyeti. Bugünkü durum: Supabase
  Storage'da `avatars` (çoğu `{uid}/` klasöründe, eskiler kökte), `advert-hero-images` ve `feedback-images` (kökte, rastgele ad),
  `chat-attachments` (`{uid}/{oda}/...`), `tax-documents` (özel). Hepsi herkese açık URL ile servis ediliyor (vergi hariç),
  görsel boyutlandırma Vercel'de. Tasarımda düşünülecekler: yüklemede boyut/format küçültme (ör. WebP, en fazla 1080 px),
  kullanıcı/varlık bazlı klasörler, silinen kayıtların dosyalarının temizlenmesi (hesap silmede yapılıyor), gizli dosyalar için
  imzalı URL, gerekirse ucuz depolama (ör. Cloudflare R2) ve CDN.
  **2026-11-24 ilerleme:** R2 katmanı kuruldu (`lib/platform/r2.ts`, `aws4fetch`; ortam değişkenleri `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`,
  `R2_BUCKET`). Sohbet görselleri (5.1-N1) ve teslimat dosyaları (3.18-N4) R2'de. Kalan: avatar, logo, ilan kapağı, eski sohbet eklerinin taşınması, Akademi videoları.

### 8.8 Dokümanlar
- Kökteki `DEPLOYMENT.md`, `FINAL_DEPLOYMENT_CHECKLIST.md`, `SUPABASE_SETUP_CHECKLIST.md`, `TRIGGER_SETUP.md`, `SUPABASE_RLS_FIX.md`,
  `MIGRATION_INSTRUCTIONS.md`, `CLEAN_START_GUIDE.md`, `GITHUB_PUSH_GUIDE.md`, `VERCEL_FIX.md`, `VERCEL_ROOT_DIRECTORY_FIX.md`, `README.md`.
- ✅ ~~**8.8-S1 [DÜŞÜK]**~~ (eski 10 belge silindi; tek güncel rehber `docs/SETUP.md`, README ona bağlanıyor, `env.example` güncellendi) Hepsi eski; `VERCEL_FIX.md` ile `VERCEL_ROOT_DIRECTORY_FIX.md` çelişiyor; CRON_SECRET, Resend, anahtar havuzu, pg_cron, bucket'lar ve migration sırası anlatılmıyor.

---

## 9. Landing ve SEO

### 9.1 Ana sayfa
- **Dosyalar:** `app/page.tsx`, `components/landing/*` (Hero, PartnersSection, Spotlight, FeaturesSection, DetailedStatsSection, VerificationCTA,
  ValueProposition, FAQSection, BadgesSection, Footer)
- **Sorunlar:**
  - ✅ ~~**9.1-S1 [ORTA]**~~ (ana sayfa vitrini is_showcase_visible=true filtreliyor) Vitrin `is_showcase_visible`'ı yok sayıyor; gizlenmiş profiller ana sayfada çıkabilir.
  - ✅ ~~**9.1-S2 [ORTA]**~~ (2026-10-10, kullanıcı kararı: başlık "Desteklenen Platformlar", yalnızca Instagram ve TikTok; "Resmi Partner" etiketi kaldırıldı) PartnersSection TikTok, Instagram, Meta, YouTube, Google logolarını "partner" olarak gösteriyor (ortaklık izlenimi / marka hakkı riski).
  - ✅ ~~**9.1-S3 [DÜŞÜK]**~~ (Footer `/discover` → `/spotlight`; gizlilik linki zaten düzgün. 2026-10-10, kullanıcı kararı "rakamları kaldır": ana sayfadaki sabit etkileşim/güven/sıklık rakamları, "%100 / 50+ / 10x / Tam" kutuları ve örnek profil kartındaki sayılar kaldırıldı) Sabit pazarlama rakamları ("%5.2", "10K+", "50+", "%100"); Footer'da kırık linkler (`/discover`, `/legal/privacy`); production'da `console.log`.

### 9.2 Sitemap ve robots
- **Dosyalar:** `app/sitemap.ts`, `app/robots.ts`
- **Sorunlar:**
  - ✅ ~~**9.2-S1 [YÜKSEK]**~~ (profiller site haritasından çıkarıldı, robots `/profile/` engelliyor; varsayılan alan adı influmatch.net) `/profile/*` ilan ediliyor ama giriş istiyor (1.1-S1); sitemap gizli profilleri de listeliyor ve sınırsız.
  - ✅ ~~**9.2-S2 [DÜŞÜK]**~~ (`/verify-phone` çıkarıldı; `/chat/`, `/auth/`, `/feedback`, `/forgot-password` engellendi) robots var olmayan `/verify-phone`'u engelliyor, `/chat/`'i engellemiyor.

### 9.3 Statik ve ölü sayfalar
- `/spotlight` (fiyatlar), `/badges` (katalog), `/cekilis` (404'e yönlendiriyor).
- ✅ ~~**9.3-S1 [ORTA]**~~ (app/cekilis silindi) `app/cekilis/actions.ts`: `'use server'` dosyasında altı gerçek isim ve sabit 6 haneli PIN'ler. Kullanılmıyor; silinmeli.
- ✅ ~~**9.3-S2 [DÜŞÜK]**~~ (`[locale]` layout'u daha önce silindi) `app/[locale]/layout.tsx` yalnızca layout, sayfası yok, ikinci `<html>` üretir; next-intl yapılandırılmamış.

---

## 10. Mobil uygulama (`mobile-app/`)

### 10.1 Yığın ve ekranlar
- Expo SDK 54, React Native 0.81, React Navigation 7, NativeWind, supabase-js (AsyncStorage oturumu), expo-notifications.
- **Auth:** Login, ForgotPassword, RegisterRole, RegisterForm, VerifyEmail, Onboarding.
- **Influencer (2026-10-14 yeni görünüm):** sekmeler Ana Sayfa (Dashboard), İşler (Jobs: teklif + iş birliği), İlanlar (Proposals), Mesajlar, Profil + Spotlight, Badges, Verification, Statistics, MyProfile (profil / fiyat kartı), Vitrin (Discover), InfluencerDetail, Notifications.
- **Marka:** BrandDashboard, Discover, BrandAdverts, BrandMessages, BrandProfile + BrandVerification.
- **Ortak:** Settings, Feedback, AiAssistant.

### 10.2 Kimlik ve veri erişimi
- Supabase e-posta/şifre; okumalar anon key + kullanıcı JWT'si ile PostgREST'ten. Kritik yazımlar web'in sunucu uçlarından
  (`/api/mobile/*`: offers, messages, adverts, applications, brand-verification, push-token, forgot-password, verify-*,
  2026-10-10'dan beri profile, showcase, support, feedback, notifications). Doğrudan tabloya yazmaya devam eden: favoriler (RLS'li).
  Onboarding 2026-10-10'dan beri `/api/mobile/onboarding` (10.3-S23). `API_BASE` varsayılanı influmatch.net, geliştirmede `EXPO_PUBLIC_API_BASE`.
- `app.json` varsayılan slug/ad ("mobile-app").

### 10.3 Web kurallarıyla uyumsuzluklar
- ✅ ~~**10.3-S1 [YÜKSEK]**~~ (2026-10-09: mobilde `lib/routing.js` web paneliyle aynı kapı; doğrulanmış Instagram/TikTok yoksa zorunlu `SocialVerifyGate` ekranı. Sunucuda da ilan başvurusu ve teklif kabul/görüşme doğrulanmış hesap ister: `lib/verification/creator-verification.ts`) Influencer sosyal doğrulama zorunluluğu mobilde yok (web'de de yalnızca arayüz kapısı; DB zorlamıyor).
- ✅ ~~**10.3-S2 [YÜKSEK]**~~ (2026-10-09: ekran web akışıyla yeniden yazıldı — kurumsal kimlik, kurumsal e-posta kodu, vergi levhası PDF/fotoğraf; `/api/mobile/brand-verification`, ortak `lib/verification/brand-verification.ts`. Sahte "Başvuru alındı, 1-3 iş günü" mesajı ve doğrulanmamış fayda iddiaları kaldırıldı) Marka doğrulama ekranı: VKN/TCKN istemci kontrolü yok, vergi dairesi/il yok, vergi levhası yükleme yok, kurumsal e-posta yok;
  `verification_status` yazımı beyaz liste tarafından sessizce düşürülüyor.
- ✅ ~~**10.3-S3 [YÜKSEK]**~~ (brand_id kullanılıyor; kalp yalnızca markalara) Favoriler bozuk (`user_id` kolonu kullanılıyor, tablo `brand_id`); influencer'lara da kalp gösteriliyor.
- ✅ ~~**10.3-S4 [YÜKSEK]**~~ (2026-10-09: detay ekranı oda açmıyor; marka teklif gönderiyor, mevcut sohbet varsa "Sohbete git") Doğrudan sohbet engelleniyor (`InfluencerDetailScreen.js` bağlantısız oda açıyor).
- ✅ ~~**10.3-S5 [YÜKSEK]**~~ (influencer_user_id de gönderiliyor) İlana başvuru bozuk (`influencer_user_id` NOT NULL, yalnızca `influencer_id` gönderiliyor).
- ✅ ~~**10.3-S6 [ORTA]**~~ (`<uid>/…` yolu) Avatar yüklemeleri `public/<uid>/…` yoluna gidiyor, politika ihlali (MyProfile hariç).
- ✅ ~~**10.3-S7 [ORTA]**~~ (2026-10-09: sunucu her bildirimde push da gönderiyor (`lib/notifications/push.ts`, metin e-postadaki sade metin, mesaj içeriği yok); token `/api/mobile/push-token` ile kaydediliyor, aynı cihazdaki eski hesaptan kaldırılıyor, çıkışta siliniyor; bildirime dokununca ilgili sekme açılıyor. **Kullanıcı adımı:** `eas init` ile EAS proje kimliği ve Android için FCM kimlik bilgisi — bunlar olmadan cihaz token alamaz) Push token'ları ve bildirim tercihi hiç kaydedilmiyor (7.3-S1).
- ✅ ~~**10.3-S8 [ORTA]**~~ (`feedback_submissions`'a yazıyor, hata gösteriliyor) Geri bildirim var olmayan `feedback` tablosuna gidiyor ama başarı gösteriliyor.
- ✅ ~~**10.3-S9 [ORTA]**~~ (sahte güven skoru satırı kaldırıldı; 2026-10-09: kartlarda istatistik yok, kullanılmayan sosyal hesap sorgusu ve işlevsiz "Tümünü Gör" düğmesi kaldırıldı) Keşfette doğrulanmamış istatistikler ve sahte güven skoru (`75 + charCode % 22`).
- ✅ ~~**10.3-S10 [ORTA]**~~ (2026-10-09: AI asistan ekranı ve girişi kaldırıldı; şifre sıfırlama `/api/mobile/forgot-password` ile token_hash bağlantısı üretip web'in yeni şifre ekranına götürüyor (her cihazda çalışır, kayıtlı adresi ele vermez, adres başına 2 dk / günde 5); profil tamamlamada web'deki içerik üretici türü seçimi eklendi) AiAssistant ekranı sabit cevaplı sahte sohbet; şifre sıfırlama kırık (1.4-S1); signup `creator_type` göndermiyor.
- ✅ ~~**10.3-S12 [YÜKSEK]**~~ (2026-10-09, yeni bulgu) Mobilde teklif özelliği hiç yoktu: marka teklif gönderemiyor, influencer teklif göremiyordu. `Teklifler` sekmesi (iki rol), detay ekranında teklif formu; işlemler `/api/mobile/offers` üzerinden web ile aynı kodla (`lib/offers/offers.ts`).
- ✅ ~~**10.3-S13 [ORTA]**~~ (2026-10-09, yeni bulgu) İki ayrı mesaj ekranı vardı; mesajlar doğrudan tabloya yazıldığı için engel kontrolü ve bildirim atlanıyordu, influencer ekranı belirli sohbeti açamıyordu. Ortak `MessagesScreen`, gönderim `/api/mobile/messages` (`lib/messaging/messages.ts`), gizli kovadaki fotoğraflar imzalı bağlantıyla.
- ✅ ~~**10.3-S14 [ORTA]**~~ (2026-10-09, yeni bulgu) Influencer detay ekranında sabit cümlelerden oluşan "Detaylı Profil Analizi" ve "Akıllı Algoritma" ibaresi, uyuşmayan rozet adları, eksik şehirde "ANKARA", olmayan kovadan avatar. Analiz kaldırıldı; rozetler web kataloğundan (`constants/badges.js` web ile eşitlendi).
- ✅ ~~**10.3-S11 [DÜŞÜK]**~~ (2026-10-09: ilan kaydı/durum/silme `/api/mobile/adverts` üzerinden `lib/adverts/adverts.ts` ile; kapak web ve mobilde `{uid}/` klasörüne, yükleme politikası `2026-10-09_kapak_politikasi.sql` ile daraltılıyor) İlan ekleme var olmayabilecek `brand_id` kolonu gönderiyor; kapak görseli klasörsüz.
- ✅ ~~**10.3-S15 [ORTA]**~~ (2026-10-09, yeni bulgu) Mobilde başvuru, başvuru durumu ve ilan işlemleri doğrudan tabloya yazıyordu: ilan açık mı / mükerrer mi kontrolü, kapak görseli doğrulaması ve bildirimler atlanıyordu; influencer "Başvuruyu İptal Et" düğmesi hiçbir şey yapmıyordu. Hepsi `/api/mobile/adverts`, `/api/mobile/applications` üzerinden web ile ortak `lib/adverts/adverts.ts`; geri çekme gerçek ve yalnızca bekleyen başvuruda. Mobil düzenleme web'de girilmiş platform/teslimat/açıklama alanlarını artık ezmiyor.
- ✅ ~~**10.3-S16 [YÜKSEK]**~~ (2026-10-09, yeni bulgu) `expo-constants`, `expo-device`, `expo-notifications` SDK 55 sürümlerindeydi (uygulama SDK 54): yerel derleme/push kırılır. SDK 54 sürümlerine çekildi, `expo-document-picker` eklendi, `package-lock.json` güncellendi. Cihazda kurulum: `npx expo install --check`.
- ✅ ~~**10.3-S17 [ORTA]**~~ (2026-10-09, yeni bulgu) Mobil giriş yönlendirmesi ve reddedilmiş hesap kontrolü kullanıcının değiştirebildiği `user_metadata`'ya (`is_onboarded`, `verification_status`) bakıyordu. Artık veritabanından (`lib/routing.js`), web paneliyle aynı kurallarla.

- ✅ ~~**10.3-S18 [YÜKSEK]**~~ (2026-10-10, yeni bulgu) MyProfile ekranı canlıda olmayan `users.portfolio_urls` kolonunu okuyordu; sorgu hata verdiği için profil formu hiç dolmuyordu, portfolyo kaydı da sessizce düşüyordu. Web'de olmayan portfolyo ve web sitesi alanları kaldırıldı; kayıt `/api/mobile/profile` ile web'in `lib/profile/profile-update.ts` koduyla (kategori web listesinden seçiliyor).
- ✅ ~~**10.3-S19 [YÜKSEK]**~~ (2026-10-10, yeni bulgu) Mobil destek talepleri hep başarısızdı: konu serbest metindi (tablo yalnızca 4 konu kabul ediyor), Ayarlar'daki form öncelik göndermiyordu. Ortak `SupportTicketForm` web'deki konu/öncelik listeleriyle, `/api/mobile/support` → `lib/moderation/support.ts`.
- ✅ ~~**10.3-S20 [ORTA]**~~ (2026-10-10, yeni bulgu) Ayarlar'daki bildirim anahtarı canlıda olmayan `push_notifications_enabled` kolonuna yazıyordu (hiçbir şeyi değiştirmiyordu). Kaldırıldı; satır telefonun bildirim ayarlarını açıyor.
- ✅ ~~**10.3-S21 [ORTA]**~~ (2026-10-10, yeni bulgu) Mobil onboarding influencer kategorisini web anahtarı yerine etiket olarak ("Moda, Güzellik", çoklu) yazıyordu; keşif filtresi bu profilleri bulamıyordu. Mobil artık web listesinden tek anahtar yazıyor (`mobile-app/constants/categories.js`). Canlıda eski değerli 4 profil var ("Moda" 3, "Güzellik" 1); `lib/discovery/category-map.ts` bunları anahtara çevirerek eşliyor. İstenirse veri düzeltmesi: `UPDATE public.users SET category = 'fashion' WHERE category = 'Moda'; UPDATE public.users SET category = 'beauty' WHERE category = 'Güzellik';`
- ✅ ~~**10.3-S22 [ORTA]**~~ (2026-10-10, kullanıcı kararı) Profil düzenleme, vitrin modu, destek talebi, geri bildirim ve bildirim okundu işaretleme doğrudan tabloya yazıyordu (web doğrulamaları atlanıyordu, ör. vitrinde bağlı hesap kontrolü, avatar adresi, sosyal link kuralları). Hepsi web ile ortak sunucu koduna taşındı: `/api/mobile/{profile,showcase,support,feedback,notifications}` → `lib/{profile-update,showcase,support,feedback,notification-reads}.ts`. Marka profil alanları web'le aynı (Marka Adı = `full_name`, Şirket Ünvanı, Şehir, İnternet Sitesi; olmayan "Telefon" kaldırıldı). Vitrinden çıkmak artık onaysız hesapta da serbest (web'de de).
- ✅ ~~**10.3-S23 [ORTA]**~~ (2026-10-10: web ve mobil aynı sunucu kodu `lib/account/onboarding.ts` `saveOnboarding`; web `saveOnboardingProfile` ve mobil `POST /api/mobile/onboarding` çağırır. Kullanıcı adı, profil fotoğrafı, sosyal linkler (web kuralları + normalize), influencer en az bir hesap, marka web sitesi + kurumsal e-posta + vergi no/daire/il sunucuda doğrulanır; rol istemciden değil kayıttan alınır. Mobil formda ad soyad / marka adı, web sitesi, kurumsal e-posta, vergi dairesi ve ili eklendi; `company_legal_name` ve sahte rozet notu kaldırıldı (resmi unvan marka doğrulama ekranında); `is_onboarded` metadata yazımı kalktı) Mobil onboarding `users`'a doğrudan yazıyor: sosyal linkler web kurallarıyla doğrulanmıyor, marka `tax_id` gönderiyor (beyaz liste düşürüyor) ve `is_onboarded` auth metadata'ya yazılıyor. Web onboarding'in sunucu koduna taşınmalı.
- ✅ ~~**10.3-S24 [ORTA]**~~ (2026-10-14, yeni bulgu; ekran ve girişleri kaldırıldı) Mobil "Analiz Merkezi" (`AnalysisScreen`) tamamen sahteydi: "Yapay Zeka Önerileri" başlığı altında sabit cümleler ve uydurma oran ("%40 daha fazla erişim"), sabit "skorunuz sabit kaldı", işlevsiz "PDF indir"; skor parametresi hiç gelmediği için hep 0.
- ✅ ~~**10.3-S25 [DÜŞÜK]**~~ (2026-10-15: kural tabanlı analiz `lib/profile/profile-analysis.ts`'e taşındı (web sunucu aksiyonu aynı); `/api/mobile/analysis?profileId=` aynı seviye kuralı (`resolveSubscriptionTier`) ve profil erişim kuralıyla (`getProfileForViewer`), istatistik sunucudaki hesap kaydından. Mobil profil detayında İstatistik sekmesinde "Profil analizi": Genel Özet herkese, marka izleyicide Kampanya ROI (Marka Pro değilse fiyatsız kilit kartı)) (2026-10-14, yeni bulgu) Mobilde gerçek profil analizi yok. Web'deki kural tabanlı analiz (`app/actions/ai-analysis.ts`, Spotlight paketine bağlı) için bir `/api/mobile/...` ucu yazılıp mobil ekran ona bağlanmalı.
- ✅ ~~**10.3-S26 [ORTA]**~~ (2026-10-14: web `lib/spotlight/spotlight-plans.ts` birebir `constants/spotlightPlans.js`'e taşındı; ekran rolün paketlerini gösterir) Mobil Spotlight fiyatları web'den farklıydı (299/599 ₺, web 99/199 ₺), özellik listesi canlıda olmayan maddeler ve "AI destekli istatistik önerileri" içeriyordu, "2 ay bedava" ibaresi vardı.
- ✅ ~~**10.3-S27 [DÜŞÜK]**~~ (2026-10-14) Hesap doğrulama ekranında uydurma "markaların %85 daha fazla dikkatini çekiyorsunuz" cümlesi ve hesap onayını "Mavi Tik Rozetiniz Aktif" diye gösterme (mavi tik ayrı rozet: Spotlight + 10.000 takipçi + 80 güven skoru); profil menüsünde "Mavi tik için doğrula" yazısı.
- ✅ ~~**10.3-S28 [DÜŞÜK]**~~ (2026-10-14) İlanlar ekranı ilanda platform/teslimat yoksa uydurma değer gösteriyordu ("Instagram", "1x Reels, 2x Story").
- ✅ ~~**10.3-S29 [DÜŞÜK]**~~ (2026-10-14) Rozetler ekranı web ile aynı olan `constants/badges.js` yerine eski bir listeyi kullanıyordu ("Onaylı Hesap", eski aşamalar ve koşullar); web'deki koşul metinleri de eklendi, kullanılmayan `components/badges/*` silindi.
- ✅ ~~**10.3-S30 [DÜŞÜK]**~~ (2026-10-14) Profil düzenlemede bağlı hesabın "Yeniden bağla" düğmesi doğrulama yerine doğrudan "Hesap doğrulandı" ekranını açıyordu.
- ✅ ~~**10.3-S31 [ORTA]**~~ (2026-10-14, kullanıcı onayı: mobil ilan formu web'e eşit) Mobil marka ilan formunda yalnızca başlık, açıklama, tek bütçe, kategori ve kapak
  vardı (son başvuru alanı state'te olup ekranda yoktu); düzenleme web'de girilen alanları göremiyordu. `BrandAdvertsScreen` formu artık web `AdvertForm` ile aynı alanlar:
  açıklama (özet), kategori, konum, platformlar, teslimatlar (virgülle), ödeme türü (nakit / barter / diğer), para birimi + en az / en çok bütçe (nakitte), son başvuru
  (YYYY-AA-GG), düzenlemede durum (yayında / duraklat / kapat) ve en fazla 5 soru (tür + seçenekler). Düzenleme bütün alanları doldurur. Yazım `POST /api/mobile/adverts`
  → `saveAdvertAs` (web ile aynı kod, 3.7-S8 doğrulaması ve aktif ilan sınırı dahil).
- ✅ ~~**10.3-S32 [ORTA]**~~ (2026-10-15, yeni bulgu) Mobil influencer ana sayfasındaki ilan sorgusu `advert_projects`'te olmayan `brand_logo` kolonunu
  seçiyordu; sorgu hata verdiği için "Yeni ilanlar" hep boştu. Artık satırın tamamı okunuyor (ayrıntı ekranı sorular dahil açılır), kategorine uygun ilanlar önce.

---

### 10.4 Notlar
- **10.4-N1** `@testermobilapp` (marka, auth e-postası geçici bir test adresi) mobil uygulama testleri için bilinçli olarak tutuluyor; silinmeyecek (karar, 7 Ekim).

## 11. Ölü kod envanteri

| ID | Öğe |
|---|---|
| 11.1 | ✅ silindi (2026-10-15 kontrol: dosyalar yok) `app/[locale]/layout.tsx`, `components/providers/SupabaseProvider.tsx` |
| 11.2 | ✅ silindi (2026-10-15 kontrol) `app/cekilis/*` (sabit PIN'li) |
| 11.3 | ✅ silindi (2026-10-15; yalnızca 410 dönen kalıntıydı) `app/api/test-welcome` |
| 11.4 | ✅ silindi (2026-10-15 kontrol) `app/chat/[roomId]` + `components/chat/ChatWindow.tsx` (yetim), `markRoomAsRead` |
| 11.5 | ✅ silindi (2026-10-15 kontrol) `app/auth/verify-email` |
| 11.6 | ✅ (2026-10-15 kontrol: hepsi silindi; `cancelApplication` artık kullanılıyor — başvuruyu geri çekme) `InflistCard.tsx`, `getLists`, `InfluencerOffersFeed` bileşeni, `undismissInfluencer`, `undismissOffer`, `cancelApplication` |
| 11.7 | ✅ silindi (2026-10-15 kontrol) `manuallyAwardBadges`, iki `updateDisplayedBadges` (influencer ve marka), brand settings re-export dosyaları |
| 11.8 | ✅ silindi (2026-10-15; `ProfileCard.tsx` hiçbir yerde kullanılmıyordu) `components/showcase/ProfileCard.tsx`, `VerificationPromoCard.tsx` |
| 11.9 | ✅ silindi (2026-10-15 kontrol: dosya ve dört paket yok) `lib/gemini.ts`, `@google/generative-ai`, `pg`, `xlsx`, `uuid` |
| 11.10 | ✅ silindi (2026-10-15 kontrol) `checkIfBlocked` (kopya), `MessagesPage` içindeki kullanılmayan `ChatWindow` importu |
| 11.11 | ✅ (8.7-S3 ve 8.8-S1 ile silindi) Kök dizindeki başıboş script ve notlar, eski deploy dokümanları |
| 11.12 | ✅ 2026-10-09 taraması: kullanılmayan dosya yok; kullanılmayan dışa açık değerler (`manuallyAwardBadges`, `USER_ROLE_LABELS`, kategori etiket listeleri, `getCategoryKey`, `profileCompletionFields`), 80 kullanılmayan import/değişken (`tsc --noUnusedLocals` temiz), ölü `fetchRoomId`, `handleSubscribe` (influencer), rol filtresi durumu kaldırıldı |

---

### 11.1 Bekleyen elle testler (kullanıcı yapacak; toplu testte)
- **T1** Marka doğrulama kilidi (1.8-S4, PR #17): doğrulanmış marka hesabıyla Keşfet, İlanlar, Favoriler, AI öneriler, Teklifler normal açılmalı;
  doğrulanmamış markada bu sayfalar kilit ekranı göstermeli, ana sayfa/profil/ayarlar/rozetler açık olmalı.
- **T2** Instagram hızlı doğrulama (PR #12): kodla hesap ekleyip "Kontrol et" süresi.

### 11.3 Elle çalıştırılacak SQL'ler (kullanıcı kararı: en sonda tek dosyada toplu gönderilecek)
- **Kural (kullanıcı, 2026-10-07):** risksiz şema düzeltmeleri (kısıt genişletme, indeks, idempotent kolon) doğrudan
  canlıya uygulanır ve migration dosyasına yazılır; uygulanamayanlar (DROP POLICY vb.) bu listede birikir ve en sonda
  sırasıyla toplu verilir.
- Canlıya doğrudan uygulananlar: `20261007000010` favoriler tekil indeksi; `20261007000011` başvuru `shortlisted`, ilan `paused`; `20261007000012` geri bildirimde admin rolü. `20261007000014` tetikleyici fonksiyonlarda EXECUTE kaldırıldı, iki RPC anon'a kapatıldı, `website_host` search_path. `20261007000015` 17 yabancı anahtar indeksi. `20261007000016` realtime yayınına 8 tablo. `20261010000001` iş birlikleri + fiyat kartı tabloları, RLS, RPC'ler, realtime, geriye dönük aktarım (3.14; execute_sql ile parça parça, RLS canlıda denendi). `20261010000000` okundu tablosu `room_reads` + metadata taşıması (5.3-S2; 2026-10-10, execute_sql ile, doğrulandı). `20261010000020` ücretsiz marka sınırları: `platform_settings`, `discovery_spins`, `brand_limit_for`, iki BEFORE tetikleyici, bayrak kapalı (3.17; 2026-10-10, execute_sql ile, rollback'li RLS/tetikleyici denemesiyle doğrulandı). `20261010000030` favori/liste kilidi: `brand_favorites_locked`, `enforce_brand_favorites_lock` tetikleyicileri, anon yazma yetkileri geri alındı (3.17-N5; execute_sql ile, rollback'li denemeyle doğrulandı). `20261010000050` `my_related_user_ids()` (3.17-S2; 2026-10-10, execute_sql ile, yetki doğrulandı). `20261010000051` users/social_accounts SELECT daraltması (3.17-S2; PR #58 yayına girdikten sonra 2026-10-10'da uygulandı, `pg_policies` ile doğrulandı). `20261010000040` iş birliği takip alanı: dört tablo, `is_collaboration_party`, `brand_collaboration_reliability`, realtime (3.18; 2026-10-10, execute_sql ile parça parça, her tablo RLS + REVOKE ile aynı çağrıda; rollback'li denemeyle doğrulandı). `20261014000030` kampanyalar + müsaitlik: `campaigns` (RLS + REVOKE aynı çağrıda), `offers`/`advert_projects.campaign_id`, `enforce_campaign_owner`, `users.availability_*` (3.19; 2026-10-14, execute_sql ile iki parça, rollback'li denemeyle doğrulandı).
- 7 Ekim toplu SQL'i (kullanıcı çalıştırdı, 0 hata; canlıda doğrulandı): `20261007000008` geri bildirim görselleri DROP POLICY,
  `20261007000009` ilan kuralları temizliği, `20261007000013` ölü avatars "Tam Yetki" politikaları. Sohbet eki kuralı (`20261007000007`)
  oluşturulamadı; mevcut politika ALTER ile daraltıldı (`20261007000017`, canlıda).
- Bekleyen: `supabase/manual/2026-11-23_odeme.sql` (ödemeler ve abonelik, 4.7-S1; eklemeli, tekrar çalıştırılabilir). Önceki oturumların bekleyenleri HANDOFF "Canlı SQL" satırında. (`avatars insert` politikası 2026-10-09'da kaldırıldı, 7.5-S1; 2026-10-15'te canlıda yok olduğu doğrulandı.)

### 11.2 Mobil dondurma (kullanıcı kararı, 2026-10-07) — kalktı
- 2026-10-09 kararıyla dondurma kalktı (CLAUDE.md kural 3): mobil test aşamasında, hedef web ile tam uyum.
  Mobil sürüm çıkınca: `avatars insert` politikası kaldırılacak (7.5-S1).

## 12. Öncelik sırası

Önerilen düzeltme sırası (önce güvenlik ve para, sonra kırık akışlar):

| Sıra | ID | Konu |
|---|---|---|
| 1 | 8.7-S1 | Repodaki RocketAPI anahtarını iptal et, dosyayı sil (yok sayıldı) |
| 2 | 1.8-S1 | Rolü her yerde DB'den oku; `/dashboard/brand` ve `/dashboard/influencer` için rol koruyan layout |
| 3 | 2.1-S1, 2.2-S1 | Apify harcamasına sunucu tarafı sınır ve kilit |
| 4 | 4.3-S1, 8.2-S1 | Süresi dolan Spotlight'ı saatlik işte kapat |
| 5 | 2.2-S2 | `refresh-stats` cron'unu parçala / `maxDuration` |
| 6 | 7.5-S1, 7.6, 7.1-S1 | Canlı DB ile repo arasındaki farkı çıkar; tek bir "baseline" migration üret |
| 7 | 1.1-S1, 7.3-S2, 9.2-S1 | Herkese açık profil kararını ver (anon okuma + middleware + sitemap) |
| 8 | 5.1-S1, 10.3-S4 | Doğrudan sohbet: kurala izin ver ya da butonu kaldır |
| 9 | 5.3-S1 | Okundu takibini tek sisteme indir |
| 10 | 3.7-S1, 3.7-S2 | İlan düzenleme ve veri kaybı |
| 11 | 3.9-S1, 3.9-S2, 2.7-S2 | Avatar/logo yükleme yolu, sosyal linklerin silinmesi |
| 12 | 1.4-S1 | Şifre sıfırlama akışı (web + mobil) |
| 13 | 1.9-S1, 6.2-S1, 1.8-S2 | Hesap silme tutarlılığı |
| 14 | 6.6-S1 | Admin mesaj silme |
| 15 | 5.4-S1, 1.9-S5 | Teklif/başvuru/mesaj bildirimleri ve e-postaları |
| 16 | 4.4-S1, 2.10-S1, 2.5-S1 | Benzer profiller, istatistik sayfası, güven kartı |
| 17 | 4.6-S1, 5.6-S1, 7.4-S2 | Herkese açık RPC'ler, `search_path` |
| 18 | 8.5-S1, 8.5-S2 | Görsel proxy, Next.js yükseltmesi |
| 19 | 10.3-* | Mobil uyumsuzluklar |
| 20 | 11.* | Ölü kod temizliği |

---

## 13. Bu dalda tamamlananlar

`claude/verification-and-api-key-pool` dalında yapılan ve haritada artık sorun olarak listelenmeyen işler:

- VKN/TCKN checksum (TS + SQL), yasal bilgi değişince vergi onayı ve sarı tikin düşmesi.
- `award_user_badge` RPC'sinin anon'a açık olması kapatıldı (yalnızca admin/sunucu).
- Onaylanan her markaya otomatik sarı tik verilmesi kaldırıldı.
- Apify/Gemini çoklu anahtar havuzu, otomatik geçiş, admin ekranı, saatlik sağlık kontrolü + özet e-posta (pg_cron).
- Influencer/UGC için kayıtta ve girişte zorunlu sosyal hesap doğrulama.
- Yeni mavi tik kuralı (Spotlight × performans × güven eşiği), eski tiklerin kaldırılıp yeniden değerlendirilmesi.
- Vergi levhasının dış servis olmadan yerelde doğrulanması, admin inceleme ekranı, otomatik onay varsayılan kapalı.
- Kurumsal e-posta (şirket alan adı) zorunluluğu ve sarı tik için kodla doğrulama.
- Admin `toggleBlueTick`'in `displayed_badges`'i ezmesi ve `rejectTaxVerification`'ın onaylı kaydı reddedebilmesi düzeltildi.

---

## 14. KVKK ve kişisel veriler (2026-10-26)

> Teknik envanter, hukuki görüş değil. Ayrıntı, avukata gidecek liste ve sahibin işleri: `docs/KVKK.md`. Yasal metinler değiştirilmedi
> (tek kaynak `app/legal/page.tsx`, avukattan gelecek). Canlı veritabanına bu oturumda erişilemedi (Supabase bağlantısı yetkisiz).

### 14.1 Envanter ve veri işleyenler
- **14.1-N1** Veri envanteri (hangi veri, nerede, kim okur) `docs/KVKK.md` 1.1. Doğum tarihi, telefon, adres, IBAN alınmıyor; şahıs şirketinde vergi no = TCKN.
  Uygulama IP saklamıyor (Supabase Auth ve Vercel kayıtlarında var). Google Fonts yazı tipleri kendi sunucumuzdan; analitik / reklam aracı yok.
- **14.1-N2 [KARAR]** Yurt dışı aktarım: Supabase (Singapur), Vercel (ABD, fonksiyonlar `sin1`), Resend (ABD), Expo → Apple APNs / Google FCM (ABD),
  Apify (kullanıcı adı ve gönderi bağlantısı), Speed Insights (onaydan sonra). Dayanak (standart sözleşme + Kurul'a bildirim ya da açık rıza) ve
  işleyen sözleşmeleri (DPA) sahibin / avukatın işi. Bölge taşıma 3.22-N3.
- **14.1-N3 [KARAR]** VERBİS kaydı yükümlülüğü şirket kurulunca (1 Ocak) avukatla değerlendirilecek.

### 14.2 Haklar (md. 11)
- ✅ ~~**14.2-S1 [YÜKSEK]**~~ (2026-10-26: `lib/account/data-export.ts`; web `POST /api/account/export` Ayarlar → Güvenlik → Verilerin, mobil `POST /api/mobile/account/export`
  Ayarlar → Verilerin, paylaşım penceresi. 10 dakikada bir, her indirme `privacy_audit_log`'a. Başkasının kişisel verisi yok: yalnızca kendi yazdığı mesajlar,
  gelen mesaj / başvuru / profil görüntüleme / davet sayıları, karşı taraflar uuid ile; admin notu, kod hash'leri, inceleyen admin, push token dışarıda) Kullanıcının kendi verisini indirebileceği bir yol yoktu (erişim hakkı yalnızca e-postayla).
- ✅ ~~**14.2-S2 [YÜKSEK]**~~ (2026-10-26: `lib/account/account-deletion.ts` dosya listesini profil silinmeden önce çıkarıyor: taraf olunan odaların `chat-attachments/{oda}/…`
  dosyaları, destek / geri bildirim ekleri (`feedback-images`), ilan kapakları (`advert-hero-images/{uid}/` + eski kök), sayfalı listeleme; `social_accounts`
  ayrıca siliniyor) Hesap silinince sohbet görselleri, destek / geri bildirim ekleri ve ilan kapakları depoda sahipsiz kalıyordu; liste 1000 dosyada kesiliyordu.
- **14.2-S3 [ORTA]** [KARAR] Hesap silinince taraf olunan teklif, oda, mesaj, iş birliği kayıtları karşı taraf için de siliniyor (CASCADE). Kullanıcı sözleşmesi
  "devam eden iş birliği varken hesap kapatılamaz" diyor, sistem engellemiyor. Engelleme / anonimleştirme kararı gerekli.
- **14.2-S4 [ORTA]** [KARAR] KVKK başvuruları için ayrı kanal, kayıt ve 30 gün takibi yok (Başvuru Tebliği); bugün destek formu ve destek@influmatch.net.
- **14.2-N1** Kullanıcı adı ve hesap e-postası kullanıcı tarafından değiştirilemiyor (düzeltme talebi destekle).

### 14.3 Rıza ve çerezler
- ✅ ~~**14.3-S1 [YÜKSEK]**~~ (2026-10-26: `consent_records` + `auth.users` tetikleyicisi `on_auth_user_consent`; web ve mobil kayıt metadata'sına
  `legal_consent_version` (`lib/account/consent-shared.ts`, mobil `constants/consent.js`, parite testi) yazıyor, tetikleyici sunucu saatiyle kaydediyor. SQL canlıda değil: 14.7-S1)
  Kayıttaki onayın ne zaman, hangi metin sürümüne verildiği kaydedilmiyordu.
- **14.3-S2 [YÜKSEK]** [AVUKAT] Kayıt formunda aydınlatma, sözleşme ve gizlilik tek kutuda "okudum ve kabul ediyorum"; açık rıza ayrı değil. Altyapı hazır (rıza türü +
  sürüm); kutu metinleri avukattan gelince ayrılır.
- ✅ ~~**14.3-S3 [ORTA]**~~ (2026-10-26: `saveEmailPreferences` pazarlama izni değişince `marketing_email` kaydı yazıyor, web + mobil) Pazarlama izni ayrı ve varsayılan
  kapalıydı ama verilme / geri alınma zamanı tutulmuyordu.
- ✅ ~~**14.3-S4 [ORTA]**~~ (2026-10-26: iki düğme eşit görünümde; alt bilgide ve Ayarlar'da "Çerez tercihleri" bandı yeniden açıyor (`COOKIE_PREFERENCES_EVENT`);
  izin geri alınınca sayfa yenileniyor; çerez değeri politika sürümünü taşıyor, sürüm değişince yeniden soruluyor; giriş yapmış kullanıcının tercihi
  `/api/consent` ile `cookies_optional` kaydı. Bant metni aynı) Reddetme düğmesi ikincil görünümdeydi, tercih sonradan değiştirilemiyordu, rıza kaydı yoktu.
- **14.3-N1** Pazarlama e-postası bugün hiç gönderilmiyor. Gönderilecekse (haftalık özet, kampanya duyurusu) İYS kaydı, onay metni ve e-postada ret bağlantısı gerekir.

### 14.4 Güvenlik ve en aza indirme
- ✅ ~~**14.4-S1 [ORTA]**~~ (2026-10-26: `privacy_audit_log`; vergi levhası açma `app/admin/tax-document-actions.ts`, özel ekler `app/admin/attachments/actions.ts`)
  Admin'in vergi levhası ve özel ek görüntülemesi kaydedilmiyordu.
- **14.4-S2 [ORTA]** Admin hesaplarında iki adımlı doğrulama (Supabase MFA) yok. Sahibin işi.
- **14.4-S3 [DÜŞÜK]** [KARAR] Şifre en az uzunluğu web'de 6, mobilde 8; Supabase sızdırılmış şifre koruması kapalı (Pro planda).
- **14.4-S4 [DÜŞÜK]** Onboarding taslağı (marka vergi no dahil) localStorage'da; onboarding bitince siliniyor ama yarıda bırakılıp çıkış yapılırsa kalıyor.
- **14.4-S5 [ORTA]** [KARAR] Saklama ve imha süreleri yok: bildirimler, mesajlar, profil görüntülemeleri, analitik olayları, süresi geçmiş kurumsal e-posta kodları,
  şikâyet kopyaları (`message_snapshot`), onaylanmış vergi levhası dosyası, rıza ve erişim kayıtları. Süreler avukatın imha politikasıyla; sonra saatlik göreve eklenir.
- **14.4-S6 [ORTA]** Supabase güvenlik danışmanı (advisors) ve canlı RLS kontrolü bu oturumda çalıştırılamadı (yetkisiz); erişimli ilk oturumda bakılmalı.
- **14.4-S7 [DÜŞÜK]** Admin kullanıcı ayrıntısında gizli alanların (e-posta, vergi no) görüntülenmesi günlüklenmiyor.
- **14.4-S8 [DÜŞÜK]** `app/admin/actions.ts` içinde eski günlüksüz `getTaxDocumentUrl` duruyor (arayüz artık `app/admin/tax-document-actions.ts`'i kullanıyor;
  dosya o sırada başka oturumda düzenlendiği için silinmedi). Silinmeli.

### 14.5 Mobil
- ✅ ~~**14.5-S1 [YÜKSEK]**~~ (2026-10-26: Ayarlar → Verilerin → Hesabı sil, şifre tekrar, `POST /api/mobile/account/delete` → `lib/account/account-deletion.ts`) Mobilde uygulama
  içi hesap silme yoktu (App Store 5.1.1(v), Google Play şartı).
- **14.5-S2 [ORTA]** iOS izin açıklamaları (fotoğraf arşivi: profil fotoğrafı, vergi levhası, görev kanıtı) Türkçe yazılmamış (paket varsayılanı); App Store gizlilik etiketi ve
  Google Play "Veri güvenliği" formu doldurulmadı; Play girişsiz hesap silme bağlantısı istiyor. Mağaza yayınından önce.
- **14.5-N1** Push bildirim başlık ve metni (marka adı, teklif bildirimi; mesaj içeriği yok) Expo üzerinden Apple / Google'a gider; aktarım listesinde (14.1-N2).

### 14.6 Yasal metin ↔ sistem tutarsızlıkları (avukata; metin değiştirilmedi, ayrıntı `docs/KVKK.md` bölüm 3)
- **14.6-N1** Aydınlatma toplanmayan verileri sayıyor (doğum tarihi, TCKN "fatura için", telefon, adres, IBAN / banka); şahıs şirketi vergi no = TCKN belirtilmemiş.
- **14.6-N2** "IP, cihaz bilgisi, giriş-çıkış logları": uygulama IP tutmuyor; push token, son görülme, profil görüntüleme kaydı tutuluyor ama metinde yok.
- **14.6-N3** Ödeme / fatura amaçları ve Iyzico, Stripe anılıyor; platform ödeme almıyor.
- **14.6-N4** "Açık rızanız olmaksızın üçüncü kişilerle paylaşılmaz" ↔ işleyenler ve yurt dışı aktarım (14.1-N2); profil verisinin giriş yapmış herkese görünmesi metinde yok.
- **14.6-N5** Veri sorumlusu unvanı kurulmamış şirket; adres, MERSİS, iletişim yok.
- **14.6-N6** Aydınlatma Tebliği bölümleri eksik: hukuki sebepler, toplama yöntemi, alıcı grupları, md. 11 hakların tamamı, başvuru yöntemi, saklama süresi.
- **14.6-N7** Otomatik değerlendirmeler (güven skoru, mavi tik, liyakat sıralaması, keşif çarkı, gönderisiz hesap reddi) metinde adlandırılmamış.
- **14.6-N8** Çerez politikası Google Analytics ve pazarlama çerezlerini anıyor (yok); Speed Insights ve gerçek çerez listesi yok.
- ✅ ~~**14.6-N9 [KARAR]**~~ (2026-12-07: 14.8-S6) Sözleşme "18 yaşından büyük" diyor; kayıtta yaş sorulmuyor, beyan alınmıyor. Alt sınır ve yöntem sahibin kararı.
- **14.6-N10** "Devam eden iş birliği varken hesap kapatılamaz" sistemde uygulanmıyor (14.2-S3).
- **14.6-N11** Mesajlar "adli kayıt, silinemez" (kullanıcıya), ama hesap silinince siliniyor; 5651 trafik bilgisi / delil saklama ile silme hakkı dengesi.
- **14.6-N12** Çerez bandı metni geçici, avukat onayı yok.

### 14.7 Canlı veritabanı
- ✅ ~~**14.7-S1 [ORTA]**~~ (2026-11-24: sahip SQL Editor'de `BEKLEYEN_HEPSI_2026-11-24.sql` çalıştırdı; canlıda doğrulandı) `20261026000050_kvkk_consent_audit.sql` (iki tablo, istemcilere kapalı + kayıt tetikleyicisi) canlıya uygulanmadı (Supabase bağlantısı yetkisiz).
  Sahip `supabase/manual/2026-10-26_kvkk.sql`'i SQL Editor'de çalıştırır. Çalıştırılana kadar kod çalışır; rıza ve erişim kaydı tutulmaz, indirme sınırı bellekte.

### 14.8 Hukuk görüşü (2026-12-07; ayrıntı `docs/KVKK.md` bölüm 7)
- ✅ ~~**14.8-S1 [YÜKSEK]**~~ (2026-12-07: marka adresi yalnızca iş birliği aktifken ve "Ürünü gönderdim" işaretlenene kadar görür; kapalıyken adres sunucudan dönmez;
  influencer yeniden kaydederse açılır. `collaboration_shipping.shipped_at` (`20261207000010`, canlıda), `markShippedAs`, web `ShippingCard`, mobil `ShippingSection` +
  `POST …/shipping {action:'mark_shipped'}`) Marka barter adresini onaydan sonra süresiz (tamamlanan / iptal edilen iş birliğinde de) görüyordu.
- ✅ ~~**14.8-S2 [ORTA]**~~ (2026-12-07: `shippingInfluencerNote(marka, başlık)` web + mobil, parite testi; "ev adresi olmak zorunda değil" ipucu) Adres girilmeden önce
  hangi markanın, hangi iş birliği için, ne zamana kadar göreceği söylenmiyordu.
- ✅ ~~**14.8-S3 [ORTA]**~~ (2026-12-07: `tests/shipping.test.ts`: markaya onay öncesi / gönderim sonrası / kapanmış iş birliğinde adres ve telefon dönmüyor, taraf olmayana
  hiçbir şey dönmüyor; `user_contacts` / `collaboration_shipping`'e yalnızca izinli dosyalar dokunuyor. Canlıda iki tablo yetkisiz + politikasız + RLS açık doğrulandı)
  Sunucu tarafı erişim kısıtının otomatik testi yoktu.
- ✅ ~~**14.8-N1 [KARAR]**~~ (2026-12-07 sahip kararı: telefon zorunlu kalır — avukat T3.a ile isteğe bağlı oldu, 14.9-S4; SMS doğrulaması ileride, 14.8-N9) Telefon zorunlu mu kalsın?
- **14.8-N2** Telefonu gösterme yetkisi bütün admin rolünde (bugün tek admin). Ekip büyürse ayrı yetki (ör. yalnızca belirli hesaplar) eklenmeli.
- ✅ ~~**14.8-N3 [KARAR]**~~ (2026-12-07 sahip kararı: telefon hesap silinene kadar; barter adresi saklanır, influencer yeniden yazmaz, markaya yalnızca iki taraflı onay
  + süren iş birliği + gönderilene kadar açılır, influencer Ayarlar'dan silebilir (14.8-S7); vergi levhası süresiz, yalnızca yükleyen marka + yönetici görür (14.8-S5);
  hesap silinince hepsi silinir. Avukata Mesaj 1 madde 4 ile soruldu) Saklama süreleri.
- **14.8-N4 [AVUKAT]** Markanın adresi yalnızca gönderim için kullanacağı, pazarlamada kullanamayacağı, taşıyıcı dışında paylaşamayacağı koşulu (iş birliği / takas koşulları).
- **14.8-N5 [AVUKAT]** Şirket kurulana kadar veri sorumlusu gerçek kişi; şirkete geçişte kayıt devri, sağlayıcı hesapları, sözleşme tarafı değişikliği, yeni aydınlatma (yeniden açık rıza kutusu değil).
- ~~**14.8-N6 [KARAR]**~~ (2026-12-07: sahip "çok elzemse ekle" dedi; zorunlu değil — kimlik yerine yalnızca karşı tarafa okundu işareti, profil görüntüleyen
  kimliği zaten gösterilmiyor, son görülme yalnızca yönetici. Eklenmedi, avukat isterse eklenir) Okundu bilgisini kapatma ayarı yok.
- **14.8-N7 [AVUKAT]** Teklif kabulünün hukuki etkisi (6563 aracı hizmet sağlayıcı / ETBİS), 5651 yer sağlayıcı; satıştan ve mağaza yayınından önce.
- **14.8-N8 [AVUKAT]** Takas şablonu: gönderim masrafı, teslim edilememe / iade, reklam açıklaması; anlaşma özetine alan eklenmesi avukat metni + sahip onayıyla.
- **14.8-N9** SMS doğrulaması (yapılacak; sahip kararı 2026-12-07): sağlayıcı seçilince telefon kodla doğrulanır (`user_contacts.phone_verified_at` hazır).
  Sağlayıcı Türkiye'de olmalı ya da yurt dışı aktarım dayanağıyla; numara dışında veri gönderilmez.
- ✅ ~~**14.8-S4 [YÜKSEK]**~~ (2026-12-07: `20261207000020`, canlıda) `privacy_audit_log` eylem kısıtında `contact_view` yoktu: yöneticinin telefon görüntülemeleri
  2026-11-24'ten beri **kayda geçmiyordu** (yazım hatası sessizce yutuluyordu). Kısıt genişletildi, `own_tax_document_view` eklendi.
- ✅ ~~**14.8-S5 [ORTA]**~~ (2026-12-07 sahip kararı: vergi levhası süresiz saklanır; yalnızca yükleyen marka + yönetici görür. `ownTaxDocumentUrlAs`
  (`lib/verification/brand-verification.ts`), web "Yüklediğim belgeyi görüntüle" (`TaxCertificateUpload`), mobil `BrandVerification` + `POST brand-verification {action:'view-document'}`;
  10 dk imzalı bağlantı, yol kullanıcının kendi klasörü değilse açılmaz, her açılış günlükte) Marka kendi yüklediği vergi levhasını göremiyordu.
- ✅ ~~**14.8-S6 [YÜKSEK]**~~ (2026-12-07 sahip kararı: 18 yaş kontrolü. `lib/account/age-shared.ts` (+ mobil `constants/age.js`, parite testi), `lib/account/age.ts`; web `/onboarding/age`
  kapısı (`app/dashboard/layout.tsx`, telefondan sonra), mobil `AgeGate` + `/api/mobile/age`. Doğum yılı + "18 yaşından büyük olduğumu beyan ederim"; 18'den küçük yıl
  reddedilir; yıl saklanmaz, `consent_records` `age_18_plus` + sürüm. Kısıt `20261207000030` canlıda. Yeni ve mevcut bütün influencer / UGC / markalar bir kez görür)
  Kayıtta yaş sorulmuyordu, yalnızca sözleşme beyanı vardı (14.6-N9).
- ✅ ~~**14.8-S7 [ORTA]**~~ (2026-12-07 sahip kararı: influencer adresi sürekli yazmasın. Kayıtlı adres önerisi tek tıkla "Bu adresi paylaş" (web + mobil; markaya ancak
  bu tıkla açılır), Ayarlar → Verilerin → "Kayıtlı teslimat adreslerim" sil (`deleteSavedShippingAs`; gönderimi süren iş birliğinin adresi kalır), web
  `DELETE /api/account/shipping-addresses`, mobil `DELETE /api/mobile/account/shipping-addresses`) Kayıtlı adres her iş birliğinde formdan yeniden kaydediliyordu; adresi hesabı
  silmeden silme yolu yoktu.
- **14.8-N10** Avukat paketi `docs/AVUKAT_PAKETI.md` (4 mesaj + teslim edilecek belge listesi). Gelen metinler `app/legal/page.tsx`'e, sürüm `lib/account/consent-shared.ts`'e.
- **14.8-N11 [SATIŞ ÖNCESİ]** Fiyatlar KDV hariç (sahip kararı 2026-12-07). Bugün `SPOTLIGHT_PLAN_AMOUNTS` gösterilen tutarı aynen tahsil ediyor ve arayüzde
  KDV notu yok. Satış açılmadan önce: tahsilata KDV eklenmesi (oran muhasebeciyle), fiyat yanında "+ KDV", iyzico planlarının yeniden üretilmesi, mağaza fiyatları.
- ✅ ~~**14.8-S8 [YÜKSEK]**~~ (2026-12-07, avukat 2. yanıtı + sahip kararı) Teklif "Kabul et" bağlayıcı sözleşme gibi okunuyordu: düğme "Görüşmeyi başlat",
  teklif durumu "Görüşme başladı", iş birliği aşaması "Görüşülüyor" (web + mobil + bildirim). Bağlayıcı an = iki tarafın anlaşma özetini onaylaması; o anın değişmez kopyası
  `collaboration_agreement_versions` (yalnızca service role) ve "Onaylanan anlaşma özetini indir" (`/api/collaborations/[id]/record?belge=anlasma`, mobilde imzalı bağlantı).
  Markanın hesap e-postası teklif kabulünde artık açılmıyor (`get_offer_contact_email` yetkisi kaldırıldı, `20261207000040`).
- ✅ ~~**14.8-S9 [ORTA]**~~ (2026-12-07) Kullanım hakkı serbest metindi: yapılandırılmış lisans alanları (mecra, süre, ülke, ücretli reklam, düzenleme, üçüncü kişiye
  kullandırma) `collaboration_agreements.license_terms`; serbest metin "ek not". Değişince onaylar sıfırlanır. Web + mobil, kayıt ve onaylı sürümde. Test `tests/license-terms.test.ts`.
- ✅ ~~**14.8-S10 [ORTA]**~~ (2026-12-07 sahip kararı "onaydan 30 gün sonra sil") Vergi levhası dosyası karardan 30 gün sonra depodan silinir (reddedilende açık itiraz /
  yeni itiraz kararı beklenir); doğrulama sonucu kalır, `tax_verifications.file_purged_at`. Saatlik görev `purgeTaxDocuments`. Belge ekranındaki metin düzeltildi
  ("üçüncü taraflara gönderilmez" yanlıştı: Supabase'te saklanıyor).
- ✅ ~~**14.8-S11 [ORTA]**~~ (2026-12-07 sahip kararı) Adres yalnızca açık seçimle saklanır: "Sonraki iş birliklerim için kaydet" kutusu (varsayılan boş),
  `collaboration_shipping.save_for_reuse`; öneri yalnızca kaydedilmiş adresten. Kaydedilmeyen adres ürün gönderildikten ya da iş birliği kapandıktan 30 gün sonra silinir
  (saatlik `purgeExpiredShipping`). Web + mobil.
- ✅ ~~**14.8-S12 [ORTA]**~~ (2026-12-07) KVKK başvuru usulü: destek talebinde "KVKK Başvurusu" türü (web + mobil), `support_tickets.due_at` = başvuru + 30 gün
  (tetikleyici), admin destek panelinde kalan gün.
- ✅ ~~**14.8-S13 [ORTA]**~~ (2026-12-07) Hesap silmeden önce: pencerede iş birliği kayıtlarını indirme bağlantıları ve açık anlaşmazlık uyarısı (web + mobil,
  `/api/account/deletion-preview`, `/api/mobile/account/deletion-preview`).
- ✅ ~~**14.8-S14 [YÜKSEK]**~~ (2026-12-07, Google Play şartı) Giriş yapmadan hesap silme talebi: `/hesap-silme` (alt bilgi + site haritası), `account_deletion_requests`
  (yalnızca service role, IP başına günde 3, yanıt hesap var/yok bilgisini sızdırmaz), admin'e bildirim, `/admin/support`'ta liste + 30 gün sayacı. Hesap otomatik
  silinmez: admin e-postadan doğrular, Kullanıcılar'dan siler. Mağaza formuna bu adres yazılmalı (sahip).
- **14.8-N12 [AVUKAT]** Avukat 2. yanıtının kalanları: Supabase / Vercel standart sözleşme + 5 iş günü bildirim (acil), tüketiciye KDV dahil toplam (14.8-N11), cayma /
  ayrı satın alma metni, marka taahhüt metni, Kullanıcı Sözleşmesi md. 4/6/7, 5651 trafik kaydı, saklama takvimi, VERBİS; metinler avukattan.
  3. tur paketi (son 3 cevap): `docs/AVUKAT_PAKETI_3.md`. Teklif "Markayla görüş" düğmesi "Soru sor" oldu (2026-12-07).

### 14.9 Avukat 3. tur cevabı (2026-12-07; metinler aynen yerleştirildi, Claude yasal metin yazmadı)
- ✅ ~~**14.9-S1 [YÜKSEK]**~~ (2026-12-07) Yasal metinler: Aydınlatma Metni (T2), Kullanıcı Sözleşmesi (S1), yeni sekme İş Birliği ve Takas Koşulları (S2)
  `app/legal/texts/`. İşletmeci adı / adresi açık repoya yazılmadı: `NEXT_PUBLIC_LEGAL_OPERATOR_NAME`, `NEXT_PUBLIC_LEGAL_OPERATOR_ADDRESS` (Vercel; sahip girer).
  Aydınlatmadaki iki köşeli alan sitede "tamamlanacak" görünür (R2 / destek / yedek ülkeleri; aktarım dayanağı durumu). `LEGAL_CONSENT_VERSION` 2026-12-07.
- ✅ ~~**14.9-S2 [ORTA]**~~ (2026-12-07, T3.e) Kayıt: tek zorunlu kutu yalnızca Kullanıcı Sözleşmesi; aydınlatma kutusuz bağlantı; Google düğmesinden önce
  aydınlatma + Google'dan alınan veri notu (web kayıt / giriş / onboarding, mobil kayıt / giriş / onboarding; `components/legal/SignupLegal.tsx`, `mobile-app/components/LegalNotice.js`).
- ✅ ~~**14.9-S3 [ORTA]**~~ (2026-12-07, T3.d) Yaş: sınır yılda (bu yıl − 18) doğum ayı ve günü de sorulur, saklanmaz; metin "18 yaşımı doldurduğumu beyan ederim.",
  `AGE_POLICY_VERSION` 2026-12-07.2 (herkes bir kez yeniden onaylar).
- ✅ ~~**14.9-S4 [ORTA]**~~ (2026-12-07, T3.a) Telefon isteğe bağlı: panel kapısı kapandı (`needsPhone` false), boş kayıt numarayı siler; alan altı notu avukat metni.
  Birleşik "SMS / arama" pazarlama kutusu kaldırıldı (avukat: kanal başına ayrı kutu + gönderici; 14.9-N11). 14.8-N1 kararı bu yüzden değişti.
- ✅ ~~**14.9-S5 [ORTA]**~~ (2026-12-07, T3 + S3) Ekran metinleri web + mobil: adres "bu iş için paylaş" + "Teslimat Aydınlatması" bağlantısı, kaydet kutusu;
  vergi levhası notu + "yüklemeden önce kapatın" uyarısı; KVKK başvuru notu; hesap silme (uygulama içi + girişsiz sayfa); marka taahhüdü (sürüm 2026-12-07, kutu
  "Marka taahhüdünü okudum ve kabul ediyorum."); anlaşma onayı metni; "Görüşmeyi başlat" açıklaması; anlaşmazlık bildirimi notu; askıya alma bildirimi şablonu; rozet çekincesi.
- **14.9-N1 [SAHİP, ACİL]** Yurt dışı aktarım (T1): Supabase, Vercel, R2, Resend, Expo, Apify için standart sözleşme (Kurul metni) imza + 5 iş günü içinde
  Kurum'a bildirim (noter onaylı çeviri; KEP teyitli değilse fiziki evrak). Ek metinleri ve üst yazı avukat cevabında. Avukat imzaya kadar Apify, mobil push,
  Speed Insights, isteğe bağlı e-postalar, R2'ye yeni yükleme ve yeni Google bağlantısını durdurmayı; Supabase / Vercel için imza ya da taşınmayı söylüyor.
  **Sahip kararı (2026-12-07):** öncelik Supabase ve Vercel'de kalmak → imza süreci başlatıldı (İngilizce talep e-postaları, doldurulmuş ekler,
  Kurum üst yazısı ve adım listesi repoda değil, `avukat_gonder/standart_sozlesme_supabase_vercel.md`'de; kimlik içeriyor). Durdurulanlar 14.9-N15'te.
  Apify ve Resend (geçişe kadar) açık kalıyor; Google ile kayıt açılıyor (14.9-N16) — avukat T1.4 üçü için de "durdurun" diyor, risk sahip kararıyla alındı.
- **14.9-N2 [SAHİP]** Vercel'e `NEXT_PUBLIC_LEGAL_OPERATOR_NAME` ve `NEXT_PUBLIC_LEGAL_OPERATOR_ADDRESS` girilip yeniden yayın.
- **14.9-N3 [SAHİP]** BTK yer sağlayıcı bildirimi (S4) ve ETBİS kaydı (S5) şimdi, gerçek kişi adına; şirkette yeniden.
- **14.9-N4 [SAHİP]** VERBİS: muafiyet mali ölçütü gerçek kişi / şirket için ayrı belgelenir; envanter ve saklama-imha politikası yine tutulur (T7 a–b).
- ✅ ~~**14.9-N5 [KOD]**~~ (2026-12-07: `collaboration_license_documents` + özel kova `license-documents` (`20261207000060`, canlıda), `lib/collaborations/collaboration-license-doc.ts`, web `LicenseDocumentCard`, mobil `LicenseDocument`, uç `/api/(mobile/)collaborations/[id]/license-document`. Markaya kullanım izni seçildiyse belge yüklenene / anlaşma sürümü için yenilenene kadar "marka kullanamaz" uyarısı) Lisans belgesi kapısı (S2 "DEĞİŞTİRİN").
- **14.9-N6 [KOD]** Anlaşma özetine S2 tablosundaki alanlar (taraf kimliği ve temsil, kabul ölçütü, marka yanıt süresi, vergi / belge sorumlusu, vade başlangıcı,
  ürün lojistiği ve kalıcı / ödünç, lisans başlangıcı, iptal ve teslim sorunu, reklam açıklaması) + sözleşme öncesi ekranda "hizmeti sunan / alan taraf" (S5).
- ✅ ~~**14.9-N7 [KOD]**~~ (2026-12-07: `traffic_log` (`20261207000050`, canlıda): middleware yazma isteklerini (GET dışı) + `/auth/callback`'i yanıtı bekletmeden yazar (`lib/moderation/traffic-log.ts`): IP, sunucu UTC zamanı, yöntem + yol, oturum kullanıcısı. Gövde / çerez / belirteç yazılmaz. Ekle-yalnız (tetikleyici), satırlar SHA-256 zincirli, `verify_traffic_log()`, koruma `hold_traffic_log()`, 13 ay sonra pg_cron ile silinir. Mobilin doğrudan Supabase'e yazdıkları kapsanmaz; port yok) 5651 trafik günlüğü (S4.1).
- ✅ ~~**14.9-N8 [KOD]**~~ (2026-12-07: `takedown_records` + `/admin/support` "Bildirim ve kaldırma kayıtları" (avukat form alanları); destekte "Hak İhlali Bildirimi" konusu (web + mobil), talep numarası gösterilir) Bildirim-kaldırma kayıt formu (S4.2) ve kayıt numaralı ihlal kanalı (S5).
- **14.9-N9 [KOD]** Başka alıcının adresi girildiğinde alıcıya aydınlatmanın ulaştığını gösterebilen süreç (T3.b uygulama kararı).
- **14.9-N10 [AVUKAT T4, YÜKSEK]** Hesap silmede onaylı anlaşma ve uyuşmazlık kanıtının ayrı saklanması, karşı tarafa indirme fırsatı (T7 d). Kısıtlı saklama modeli T4 ile gelecek.
- **14.9-N11 [SONRA, sahip kararı]** Pazarlama izinleri: e-posta / SMS / arama için üç ayrı, işaretsiz kutu (T3.f); gönderici belli olunca (şirket / haftalık e-postalar).
  Ayarlardaki "Pazarlama iletileri" e-posta tercihi de o zaman bu metne bağlanır.
- **14.9-N12 [AVUKAT]** Yazılamayanlar ("devam" ile istenecek): T4 saklama tablosu, T5 başvuru usulü, T6 ihlal planı, S6 reklam / görevler, S7 fikrî mülkiyet,
  M1–M4 satış / abonelik, M5 İYS, M6 çerez politikası, M7 mağaza beyanları, M8 şirkete geçiş, M9 ek riskler, M10 takvim.
- **14.9-N14 [AVUKAT]** Aydınlatma 2.10 "uygulama veri tabanında genel amaçlı IP/trafik günlüğü tutulmaz" diyor; 5651 günlüğü (14.9-N7) kurulunca bu cümle
  ve saklama tablosu güncellenmeli ("devam" mesajında sor).
- **14.9-N13 [ŞİRKET]** Şirkete geçişte sözleşme devri için ayrı onay ekranı (T7 e, TBK 205).
- ✅ ~~**14.9-N15 [KOD]**~~ (2026-12-07, sahip kararı, avukat T1.4: **Expo push kapalı** — `lib/notifications/push.ts` `PUSH_ENABLED=false` (gönderim yok), `/api/mobile/push-token`
  yeni token saklamaz (silme çalışır), mobil `utils/notifications.js` izin istemez / token almaz, Ayarlar'daki "Push bildirimleri" satırı gizli; canlıda kayıtlı token 0.
  **Speed Insights kaldırıldı** (paket + bileşen); isteğe bağlı araç kalmadığı için çerez bandı kendiliğinden açılmaz, "Çerez tercihleri" yalnızca zorunlu çerez
  bilgisini gösterir (`OPTIONAL_TOOLS_ACTIVE=false`). **R2'ye yeni yükleme durdu** — `R2_UPLOADS_PAUSED=true` (`lib/platform/r2-shared.ts`), `isR2UploadEnabled()`:
  sohbet görselleri Supabase'deki gizli `chat-attachments` kovasına sıkıştırılmış önizleme olarak doğrudan yüklenir (Vercel'den geçmez; tam boy saklanmaz),
  teslimat taslakları link ile gönderilir. R2'de dosya yoktu, Vercel'de R2 anahtarları da tanımlı değil) Sözleşmeye kadar durdurulan aktarımlar.
- **14.9-N16 [SAHİP]** Google ile kayıt açılıyor (sahip kararı): mobil `GOOGLE_AUTH_ENABLED=true`; web için Supabase → Authentication → Providers → Google açılmalı
  (Google Cloud OAuth istemcisi, yönlendirme `https://aiftdpagcnwqzzemtkwt.supabase.co/auth/v1/callback`, Redirect URLs'e `influmatch://**`), sonra Vercel'e
  `NEXT_PUBLIC_GOOGLE_AUTH_ENABLED=true` + yeniden yayın. Canlıda Google kimliği yok (yalnızca e-posta). Avukat: Google için veri sorumlusu → veri sorumlusu
  değerlendirmesi ve giden verinin tespiti (T1.1, T1.2 "Google" satırı).
- ✅ ~~**14.9-N17 [DEPO]**~~ (2026-12-07, sahip onayıyla: `storage_avatar_orphans` / `storage_large_avatars` (`20261207000070`, canlıda, yalnızca service_role),
  `lib/platform/storage-maintenance.ts` saatlik bakımda: 1 günden eski ve hiçbir `users.avatar_url`'de geçmeyen avatarlar silinir (ilk turda 137 dosya / 138 MB; başka
  tabloda ve auth meta verisinde geçmedikleri doğrulandı), 300 KB üstü kullanılan avatarlar sunucuda (sharp) 512 px WebP'ye küçültülür, adres yalnızca hâlâ
  eskisiyse güncellenir, eski dosya silinir (tur başına 15; ~193 dosya / 427 MB). Fotoğraf değiştirince kalan eski dosyalar da artık kendiliğinden temizlenir.
  Mobil avatar yüklemesi küçültmeden yüklüyor; büyükse aynı bakım küçültür) Supabase 1 GB depo: `avatars` 574 MB tutuyordu.

---

## 15. Güvenli iş birliği (2026-11-23; `claude/trust-influcash`)

> Emanet yok: platform para tutmaz, ödeme taraflar arasında (CLAUDE.md 2026-10-15). Kayıt, süre, hatırlatma ve hesap kısıtı.
> Kurallar `lib/collaborations/collaboration-trust-shared.ts` (mobil kopyası `mobile-app/constants/trust.js`, parite testi), sunucu `lib/collaborations/collaboration-trust.ts`,
> `lib/collaborations/collaboration-disputes.ts`, `lib/collaborations/collaboration-record.ts`, `lib/badges/trust-badges.ts`. SQL `supabase/manual/2026-11-23_guvenli_is_birligi.sql`
> (= `supabase/migrations/20261123000020_trust_collaboration.sql`). **SQL canlıda değil**: çalıştırılana kadar bütün özellik gizli, eski akış sürer.

### 15.1 Yapılanlar
- ✅ ~~**15.1-N1 [ÖZELLİK]**~~ (marka taahhüdü) İlk ilan / ilk tekliften önce bir kez: `collaboration_commitments` (kullanıcı + metin sürümü + zaman + web/mobil).
  Web: panel kabuğunda pencere (`components/trust/CommitmentDialog.tsx`, oturumda bir kez kendiliğinden, teklif / ilan / toplu davet hatasında yeniden);
  mobil: `/api/mobile/commitment` + sistem penceresi (`mobile-app/lib/commitment.js`). Sunucuda `trustGateFor` (`createOfferAs`, yeni `saveAdvertAs`), veritabanında
  `enforce_trust_rules` tetikleyicisi (offers / advert_projects / advert_applications, yalnızca istemci oturumu). Mevcut markalar da bir kez onaylar.
  Kısa hali anlaşma özetinde ve ödeme bölümünde (web + mobil).
- ✅ ~~**15.1-N2**~~ (ödeme vadesi) `collaboration_agreements.payment_due_date`; ücret zaten `fee_amount` (₺). Nakit ödemede kayıtta zorunlu (özellik açıkken),
  barter'da isteğe bağlı; eski anlaşmalar vadesiz kalabilir. Vade değişikliği iki onayı sıfırlar. RPC `save_collaboration_agreement` vadeyi bilmediği için ayrı yazılır.
- ✅ ~~**15.1-N3**~~ (tek taraflı tamamlama yok) "Ödeme bekleniyor / Onay bekleniyor" çipi (iki taraf). Saatlik görev `processPaymentReminders`: markaya
  vade ile iş bitişinden geç olanından 0/3/7/14. gün, marka ödedi dedikten sonra influencer'a 2/5/10. gün (site içi + push + e-posta, `collab_payment_reminder` /
  `collab_receipt_reminder`); `collaboration_reminders` günlüğü (tekrar yok; geç kalan görev yalnızca güncel adımı gönderir). Açık ödeme anlaşmazlığında markaya hatırlatma gitmez.
- ✅ ~~**15.1-N4**~~ (ödeme alınamadı) Mevcut "Ödeme alamadım" destek kaydına ek `collaboration_disputes` kaydı: marka 7 gün içinde dekont (özel kova
  `payment-proofs/{kullanıcı}/{anlaşmazlık}/`, imzalı yükleme) / açıklama / "çözüldü"; influencer "çözüldü" teyidi (ödeme alındı işaretlenir) ya da
  "Destek ekibine taşı". 7 günde yanıt yoksa saatlik görev `escalateOverdueDisputes`: "İncelemede" + `account_holds` (review) → yeni ilan / teklif / başvuru kapalı,
  panelde bant (`/dashboard/account-status`), mobil ana sayfada bant. Admin `/admin/disputes` (menüde incelemedeki sayı): iki tarafın notları, kanıt, ödeme işaretleri,
  zaman çizelgesi, hatırlatmalar, iş birliği kaydı (sohbet dahil); karar: askıya al (neden zorunlu, `moderation_decisions` tür `collaboration_dispute` karar `suspended`,
  itiraz `/admin/appeals`; kabulde askı kalkar, anlaşmazlık yeniden incelemeye), kapat, ödendi olarak kapat. Kesin askıya alma yalnızca admin (sahip kararı).
- ✅ ~~**15.1-N5**~~ (teslim edilmedi) Marka, teslim tarihi + 3 gün geçmiş ve onaylanmamış teslimat için bildirir; aynı 7 gün / inceleme / admin kararı, influencer askıya alınabilir.
- ✅ ~~**15.1-N6**~~ (iş birliği kaydı) `/api/collaborations/[id]/record`: anlaşma, teslimatlar + tarihler, taslak geçmişi, ödeme işaretleri, olaylar, bildirimler,
  odadaki mesajlar (en fazla 2000); yazdırılabilir HTML, `?indir=1` dosya. Yalnızca taraflar + admin; her indirme `privacy_audit_log` (`collab_record_export`).
  Mobil `/api/mobile/collaborations/[id]/record` 10 dk geçerli imzalı bağlantı (HMAC, anahtar `RECORD_LINK_SECRET` ya da service role anahtarından türetilir).
- ✅ ~~**15.1-N7**~~ (rozetler) "Zamanında Ödeme" (marka) ve "Zamanında Teslim" (influencer); eşikler `TRUST_BADGE_RULES` (≥3, ≥%90, son 12 ayda haklı bulunmuş
  anlaşmazlık yok); saatlik görev `sweepTrustBadges`, kural bozulunca geri alınır. Profil "Güvenilirlik" kartında ve iş birliği sayfasında geç ödeme / geç teslim sayısı (yalnızca sayım).
- ✅ ~~**15.1-N8**~~ (mobil) `/api/mobile/commitment`, `/api/mobile/collaborations/[id]` (yeni işlemler: `report_nondelivery`, `dispute_respond`, `dispute_mark_resolved`,
  `dispute_confirm_resolved`, `dispute_escalate`), `/dispute-proof` (yükleme adresi / görüntüleme), `/record`; ekranlar: `CollaborationDetailScreen` (vade, uyarı, durum,
  `components/CollaborationTrust.js`), `AccountHoldNotice` (+ itiraz), teklif ve ilan formlarında taahhüt.

### 15.2 Açık
- ✅ ~~**15.2-S1 [YÜKSEK]**~~ (2026-11-24: sahip SQL Editor'de `BEKLEYEN_HEPSI_2026-11-24.sql` çalıştırdı; canlıda doğrulandı) SQL canlıya uygulanmadı: `supabase/manual/2026-11-23_guvenli_is_birligi.sql` (itiraz SQL'i ve KVKK SQL'inden sonra; önce çalıştırıldıysa sonra tekrar çalıştırın,
  tür / günlük kısıtları genişletilir). Yerel Postgres 16'da yer tutucu tablolarla iki kez çalıştırıldı, tetikleyici davranışı denendi.
- **15.2-N1 [AVUKAT]** Taahhüt metni kullanıcının verdiği şekliyle yazıldı; **avukat kontrolü bekliyor** (`COMMITMENT_TEXT`, metin değişirse `COMMITMENT_VERSION` değişir, markalar yeniden onaylar).
- **15.2-N2 [KARAR]** Askıya alınan hesap yalnızca yeni ilan / teklif / başvuru yapamaz; giriş, mesaj, süren iş birlikleri açık; keşifte görünmeye devam eder. Daha geniş kısıt istenirse karar.
- **15.2-N3** Kanıt dosyaları ve anlaşmazlık kayıtları için saklama süresi yok (14.4-S5 ile birlikte).

---

## 16. Influcash (puan, 2026-11-23; `claude/trust-influcash`)

> Sahip kararları: puan **paraya çevrilemez, devredilemez**; puanla Spotlight indirim kodu (`IM-…`, mevcut görev kodu yolu) ve Spotlight günü
> (görev ödülü yolu, `syncUserSpotlight` görür) alınır; markalar da kazanır; iş ortağı kuponları yalnızca altyapı. Bayrak `influcash_enabled`
> **varsayılan KAPALI**: kapalıyken hiçbir puan yazılmaz, arayüz gizli. Kurallar `lib/influcash/influcash-shared.ts` (mobil `mobile-app/constants/influcash.js`),
> sunucu `lib/influcash/influcash.ts`. SQL `supabase/manual/2026-11-23_influcash.sql` (= `supabase/migrations/20261123000030_influcash.sql`), **canlıda değil**.

### 16.1 Yapılanlar
- ✅ ~~**16.1-N1**~~ (defter) `influcash_ledger` (yalnızca ekleme; kullanıcı + neden + referans benzersiz → çift ödül yok), `influcash_balances` (aynı işlemde güncellenir),
  `influcash_apply` / `influcash_redeem` (yalnızca service role). RLS: kullanıcı yalnızca kendi hareket ve bakiyesini okur; istemci yazımı yok.
- ✅ ~~**16.1-N2**~~ (kazanım) tamamlanan iş birliği (iki taraf ödemeyi teyit edince, iki tarafa; ödeme işaretinde anlık + saatlik tarama), teslimat başına zamanında teslim,
  zamanında ödeme (marka), günlük giriş (İstanbul günü, 7 / 30 gün serisi, aylık üst sınır; web panel açılışı `DailyLoginPing`, mobil ana sayfa `InflucashDaily`),
  görev onayı (tür başına tutar), bir kez profil tamamlama ve hesap doğrulama. Tutarlar ve sınırlar `platform_settings.influcash_rules`, admin düzenler.
  Geri alım: iptal edilen iş birliği ve haklı bulunan (upheld) anlaşmazlık o iş birliğinin kazanımlarını eksi hareketle geri alır; harcamada eksi bakiye 0 sayılır.
- ✅ ~~**16.1-N3**~~ (katalog ve harcama) `influcash_catalog` (ad, puan, kitle, tür, paket / gün / yüzde, aktif, isteğe bağlı stok); harcama tek işlemde (bakiye kilidi,
  saatlik sınır, stok, ödül kaydı `task_rewards` kaynak `influcash`, harcama hareketi). İndirim kodu hemen kullanılabilir (ödeme sayfası); Spotlight günü satış açıksa hemen
  (abonelik kaydı `reward`), değilse "Ödülleri hesaplara işle" ile. `task_rewards.submission_id` boş olabilir (Görevler sayfası bu kayıtları göstermez).
- ✅ ~~**16.1-N4**~~ (arayüz) web `/dashboard/influcash` (bakiye, ödüller, nasıl kazanılır, alınan ödüller + kodlar, geçmiş), menüde bakiye çipi; admin `/admin/influcash`
  (bayraklar onaylı, kurallar, katalog, iş ortağı kodları, kullanıcı hareketleri, neden zorunlu elle düzeltme); mobil `Influcash` ekranı (Profil'den), `/api/mobile/influcash`
  (`?ozet=1`, POST harcama), `/api/mobile/influcash/daily`.

### 16.2 Açık
- **16.2-S1 [YÜKSEK]** SQL canlıya uygulanmadı: `supabase/manual/2026-11-23_influcash.sql` (görev ve ödeme SQL'lerinden sonra). Yerel Postgres 16'da iki kez çalıştırıldı;
  harcama fonksiyonu (kitle, stok, bakiye, saatlik sınır, kod) denendi.
- **16.2-N1 [KARAR]** Influcash toplu testten sonra admin açar; katalog boş gelir (ödüller ve puan tutarları sahibin kararı; varsayılan tutarlar yer tutucudur).
- **16.2-N2** İş ortağı kuponları yalnızca altyapı (`influcash_partner_coupons_enabled` kapalı); iş ortaklığı başlayınca açılır.
- **16.2-N3** "Verilerimi indir" (`lib/account/data-export.ts`) Influcash hareketlerini henüz içermiyor (görev ödülleri içeriyor); eklenmeli.
- **16.2-N4** İndirim yüzdesi için iyzico'da indirimli plan olmalı (`scripts/iyzico-sync-plans.mjs --discounts=…`); katalogdaki yüzdeler betikle eşleşmeli.
