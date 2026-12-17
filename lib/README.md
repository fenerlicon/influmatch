# lib/ — konu klasörleri (2026-12-17)

Sunucu ve ortak iş mantığı konu konu ayrıdır. Bir işe başlarken yalnızca o konunun klasörüne bakılır; paralel
oturumlar farklı klasörlerde çalışınca çakışma azalır. `*-shared.ts` dosyaları istemcide de kullanılabilir (veritabanı yok).

| Klasör | Ne var |
|---|---|
| `account/` | Hesap: rol (`viewer-role`), kabuk kullanıcısı, kayıt / onboarding, Google girişi, şifre sıfırlama, yaş ve açık rıza, telefon, hesap silme, veri dışa aktarma, ilk adımlar, eksik profil |
| `verification/` | Doğrulama: vergi numarası ve levhası (yerelde, kural 1), kurumsal e-posta, içerik üreticisi doğrulama kodu |
| `badges/` | Rozetler: mavi tik kuralı, sarı tik (resmi işletme), Kurucu Üye, aktivite rozetleri, güven rozetleri |
| `adverts/` | İlanlar ve ilan alarmları |
| `offers/` | Teklifler, teklif şablonları, İşler sayfası verisi (`works`) |
| `collaborations/` | İş birliği akışı: çalışma alanı, teslimatlar ve dosyalar, kargo, güven / taahhüt, anlaşmazlık, kayıt belgesi, sonuç ölçümü (`post-metrics`), portföy sonuçları |
| `campaigns/` | Kampanya sihirbazı, toplu davet, kampanya panosu |
| `messaging/` | Mesajlar, sohbet ekleri ve görseller, okundu bilgisi, oda kapama, çevrimiçi durumu |
| `notifications/` | Bildirim (`notify`), push, e-posta (Resend) ve tercihleri, haftalık özet |
| `discovery/` | Keşfet filtreleri, keşif çarkı, liyakatli sıralama, kategori eşlemesi, favoriler, marka sınırları |
| `profile/` | Profil okuma / güncelleme, görüntülenmeler, fiyat kartı, müsaitlik, sosyal istatistikler (Apify), profil analizi |
| `spotlight/` | Spotlight paketleri, fiyatlar, erişim ve süre sonu |
| `tasks/` | Görevler ve davet kodları |
| `influcash/` | Influcash puanı (bayrak kapalı) |
| `moderation/` | Moderasyon kararları ve itiraz, admin uyarıları, bildirim-kaldırma kaydı, trafik günlüğü, destek talepleri, geri bildirim |
| `content-plan/` | `/toplanti` içerik planı |
| `platform/` | Platform ayarları, API anahtarları, R2 depolama, görsel sıkıştırma, arka plan işleri, SEO / GEO tanımları (`seo`) |
| `admin/` | Admin yetki kataloğu ve tek yetki kapısı (`permissions`, `access`), çalışan hesapları (`staff`) |
| `sponsorship/` | Influmatch Sponsorluk görüşme talepleri ve takvim |
| `payments/` | iyzico ve mağaza içi satın alma |
| `supabase/` | Eski oturum çerezi dönüştürücüsü |

Kurallar:
- Yeni dosya konu klasörüne konur; `lib/` köküne dosya eklenmez.
- İçe aktarma tam yolla: `@/lib/<konu>/<dosya>`.
- Bir dosya iki konuya da ait gibiyse, verinin sahibi olan konuya konur (ör. sarı tik `badges/`, vergi levhası `verification/`).
