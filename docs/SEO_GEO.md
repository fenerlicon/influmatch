# SEO, GEO (yapay zekâ aramaları) ve backlink planı (2026-12-17)

> Kod tarafı bu dalda yapıldı; aşağıdaki "Senin işin" maddeleri hesap/erişim gerektirdiği için kullanıcıda.
> Kural: rakam, ortaklık, garanti, "en iyi / lider" iddiası yazılmaz (CLAUDE.md kural 7); profiller giriş ister (kural 2).

## 1. Yapılanlar (kod)

| Konu | Dosya | Ne |
|---|---|---|
| Ortak tanımlar | `lib/platform/seo.ts` | Site adresi, kurum açıklaması (her yerde aynı cümle), schema.org üreticileri, `SAME_AS` listesi |
| Başlık / açıklama | `app/layout.tsx` | `metadataBase`, başlık şablonu (`… \| Influmatch`), Open Graph + X kartı, `max-image-preview: large`, arama konsolu doğrulama ortam değişkenleri. "Instagram ve TikTok" sınırlaması açıklamadan kalktı |
| Paylaşım görseli | `app/opengraph-image.tsx` | 1200×630, Geist, rakamsız |
| Yapılandırılmış veri | ana sayfa, `/sponsorluk`, `/spotlight` | Organization + WebSite (kök), WebPage + FAQPage (ana sayfa), Service + BreadcrumbList + FAQPage (Sponsorluk), Product/Offer (Spotlight, KDV hariç işaretli) + BreadcrumbList |
| Alıntılanabilir içerik | `app/page.tsx` S.S.S. | İlk soru "Influmatch nedir?" (yapay zekâ araçlarının alıntıladığı tanım cümlesi), "şifre istemez" sorusu; Sponsorluk sayfasında görünür S.S.S. (şema yalnızca görünen içerik için) |
| Botlar | `app/robots.ts` | Tanıtım sayfaları GPTBot, OAI-SearchBot, ChatGPT-User, PerplexityBot, ClaudeBot, Claude-SearchBot, Google-Extended, Applebot-Extended, bingbot için açık; panel/profil/admin kapalı |
| Yapay zekâ özeti | `public/llms.txt` | Platform, Sponsorluk, sayfalar, iletişim (llms.txt standardı) |
| Site haritası | `app/sitemap.ts` | `/sponsorluk` eklendi |
| Kanonik adres | ana sayfa, `/sponsorluk`, `/spotlight` | Sayfa başına `canonical` |

## 2. Senin işin (hesap gerekiyor)

1. **Google Search Console**: `influmatch.net` alan adı mülkü → doğrulama kodunu Vercel'e `GOOGLE_SITE_VERIFICATION` olarak ekle (ya da DNS ile) → `https://influmatch.net/sitemap.xml` gönder.
2. **Bing Webmaster Tools** (ChatGPT arama ve Copilot Bing dizinini kullanır): Search Console'dan içe aktar ya da `BING_SITE_VERIFICATION` → site haritasını gönder.
3. **Resmi hesaplar**: Instagram, LinkedIn, TikTok `lib/platform/seo.ts` `SAME_AS`'ta (2026-12-17). YouTube / X açılınca eklenir. Her hesabın biyografisinde aynı tanım cümlesi ve `influmatch.net` olsun.
4. **Google İşletme Profili**: şirket kurulunca (1 Ocak) resmi adresle.

## 3. Backlink planı (öncelik sırasıyla)

Satın alınan link paketi, PBN, forum/yorum spam'i **yok**: Google cezası ve marka güveni riski.

### A. Kurum profilleri (1–2 hafta, hızlı ve güvenli)
- LinkedIn şirket sayfası, Crunchbase, Product Hunt (lansman günü planlı), BetaList, SaaSHub, AlternativeTo ("influencer marketing platform" alternatifleri), G2 / Capterra (ürün listesi).
- Türkiye girişim veritabanları: startups.watch, Webrazzi ve Egirişim girişim listeleri.
- Her yerde aynı ad, aynı tanım cümlesi (`lib/platform/seo.ts` `SITE_DESCRIPTION`), aynı logo. Yapay zekâ araçları tutarlı varlık bilgisinden besleniyor.

### B. Kendi ağımız (hemen)
- socialartajans.com alt bilgisine / "projelerimiz" sayfasına Influmatch bağlantısı (Arda'nın kendi sitesi; ilişki açıkça yazılır).
- Influmatch hesaplarının bio bağlantıları; YouTube açıklamaları.

### C. Ürünün kendi ürettiği bağlantılar (Ocak, karar gerekiyor)
- Görevler modülündeki tanıtım Reels/TikTok görevine "açıklamaya influmatch.net bağlantısı" maddesi eklenebilir (reklam etiketi zorunlu kalır).
- Doğrulanmış üreticilere "Influmatch'te doğrulandım" link-in-bio bağlantısı (profiller kapalı olduğu için `/badges` ya da genel bir doğrulama sayfasına gider). **Karar senin.**

### D. İçerik (GEO'nun asıl yakıtı; Ocak–Şubat)
- `/rehber` bölümü: "UGC nedir, influencer'dan farkı", "Markalar için influencer brief'i nasıl yazılır" (indirilebilir şablon), "Reklam Kurulu sosyal medya etkileyicileri kılavuzu: özet" (kaynak gösterilerek), "Program sponsorluğu nasıl işler". Yapay zekâ araçları net tanım + adım + kaynak içeren sayfaları alıntılıyor.
- İlk program sponsorluğu vakası **tarafların yazılı izniyle** vaka çalışması olarak → haber sitelerine ve podcast'lere hikâye olarak gönderilir.
- Platform verisi yeterince birikince anonim, toplu bir "Türkiye UGC iş birlikleri" raporu (yalnızca gerçek veriyle; uydurma sayı yok). Rapor, en güçlü doğal backlink kaynağıdır.

### E. PR ve ortaklıklar (sürekli)
- Pazarlama / girişim podcast'lerinde konukluk, üniversite iletişim kulüplerine sunum, ajans ağları.

## 4. Ölçüm
- Search Console ve Bing: gösterim, tıklama, dizine eklenen sayfa.
- Analitikte `chatgpt.com`, `perplexity.ai`, `copilot.microsoft.com`, `gemini.google.com` yönlendirmeleri (yapay zekâ kaynaklı trafik).
- Ayda bir: "influencer bulma platformu", "UGC içerik üreticisi bul", "youtube program sponsorluğu" sorularını ChatGPT / Perplexity / Gemini'ye sorup Influmatch'in geçip geçmediğine bak.

## 5. Not
- Eski `claude/geo-faq` dalı (Kasım, birleşmedi; `C:\projeler\influmatch-geo`) bu işle aşıldı; dal kapatılabilir.
