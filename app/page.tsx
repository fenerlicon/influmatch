import type { Metadata } from 'next'
import Link from 'next/link'
import { SITE_DESCRIPTION, faqJsonLd, jsonLdGraph, webPageJsonLd } from '@/lib/platform/seo'
import { redirect } from 'next/navigation'
import { ArrowRight, ArrowUpRight, Plus } from 'lucide-react'
import ProductStageHeader from '@/components/landing/ProductStageHeader'
import PremiumFooter from '@/components/landing/PremiumFooter'
import BackToTop from '@/components/landing/BackToTop'
import RevealOnScroll from '@/components/landing/RevealOnScroll'
import '@/components/landing/landing.css'

// Ana sayfa (2026-12-17): OpenDesign "Influmatch Premium Yönleri" → Yön C · Ürün sahnesi (premium), kopyası design/premium/.
// Örnek arayüz parçaları gerçek akışların sadeleştirilmiş görünümüdür; rakam yerine gizli değer çubuğu (uydurma sayı yok).
// Influmatch Sponsorluk ücretli, yönetilen hizmet; "komisyonsuz" yalnızca platformdaki kendi kendine eşleştirme için yazılır.
export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  alternates: { canonical: '/' },
  openGraph: { url: '/' },
}

interface HomeProps {
  searchParams: { [key: string]: string | string[] | undefined }
}

// S.S.S. (2026-12-17 güncellemesi): platform ile Influmatch Sponsorluk ayrımı, komisyon, UGC, görünürlük.
// Rakam, fiyat ve garanti yazılmaz (kural 7); fiyatlar Spotlight sayfasında.
const FAQS = [
  {
    q: 'Influmatch nedir?',
    a: 'Influmatch, markaları doğrulanmış influencer ve UGC içerik üreticileriyle buluşturan bir iş birliği platformudur. Markalar profilleri keşfeder, teklif gönderir ya da ilan açar; iş birliği anlaşmadan yayına kadar tek yerden takip edilir ve sonuç yayın linkinden raporlanır. Program sponsorluğu ve yönetilen kampanyalar için ayrıca Influmatch Sponsorluk hizmeti vardır.',
  },
  {
    q: 'Influmatch sosyal medya şifremi istiyor mu?',
    a: 'Hayır. Influmatch sosyal medya şifrenizi hiçbir zaman istemez; hesap doğrulaması biyografinize eklediğiniz kodla yapılır.',
  },
  { q: 'Kayıt olmak ücretli mi?', a: 'Hayır, kayıt ve temel kullanım ücretsizdir. Spotlight isteğe bağlı, ücretli bir görünürlük paketidir; paketler Spotlight sayfasında.' },
  {
    q: 'Influmatch iş birliklerinden komisyon alıyor mu?',
    a: 'Platformda kendi kurduğunuz iş birliklerinden komisyon alınmaz. Ödeme taraflar arasında yapılır, platform üzerinden geçmez.',
  },
  {
    q: 'Doğrulama nasıl yapılıyor?',
    a: 'İçerik üreticileri panelde verilen kodu sosyal medya biyografilerine ekler. Markalar vergi levhası, kurumsal kimlik ve şirket alan adlı kurumsal e-postayla doğrulanır.',
  },
  {
    q: 'Influencer ile UGC üreticisi arasındaki fark ne?',
    a: 'Influencer içeriği kendi hesabında paylaşır. UGC üreticisi ise markanın kendi hesaplarında ya da reklamlarında kullanacağı içeriği üretir. Kayıt olurken hesap türünü seçersiniz.',
  },
  {
    q: 'Profilim kimlere görünür?',
    a: 'Profiller yalnızca giriş yapmış kullanıcılara görünür; Keşfet’te yalnızca doğrulanmış profiller listelenir.',
  },
  { q: 'Marka ile içerik üreticisi arasında aracı var mı?', a: 'Platformda yok. Taraflar birbirini doğrudan bulur, teklifleşir ve platform içinden mesajlaşır.' },
  {
    q: 'Influmatch Sponsorluk nedir?',
    a: 'Program ve yayın sponsorluğu ile yönetilen UGC / influencer kampanyaları için süreci Influmatch ekibinin yürüttüğü ayrı bir hizmettir. Görüşme talebini Sponsorluk sayfasından takviminize uygun bir saat seçerek bırakabilirsiniz.',
  },
  {
    q: 'Sponsorluk hizmetinin ücreti nasıl belirleniyor?',
    a: 'Influmatch Sponsorluk ücretli bir hizmettir; kapsam ve bedel görüşmede belirlenir ve ayrı bir hizmet sözleşmesiyle yürür. Yönetilen işlerde yer alan içerik üreticilerinden ücret alınmaz.',
  },
  {
    q: 'Sonuç raporundaki veriler nereden geliyor?',
    a: 'İş birliğine kaydedilen yayın linkinden: beğeni, yorum ve izlenme. 1000 izlenme başı maliyet bu verilerden ve anlaşılan ücretten hesaplanır.',
  },
]

const Redact = () => <span className="redact" aria-label="örnek değer" />

export default function Home({ searchParams }: HomeProps) {
  // Supabase e-posta doğrulama bağlantısından gelen hata parametreleri giriş sayfasına yönlendirilir.
  const error = typeof searchParams.error === 'string' ? searchParams.error : null
  const errorCode = typeof searchParams.error_code === 'string' ? searchParams.error_code : null
  if (error || errorCode) {
    let errorMessage = 'verification_failed'
    if (errorCode === 'otp_expired') errorMessage = 'email_link_expired'
    else if (error === 'access_denied') errorMessage = 'verification_denied'
    redirect(`/login?error=${errorMessage}`)
  }

  return (
    <div className="lp">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdGraph(webPageJsonLd('/', 'Influmatch | Influencer Bulma ve UGC İş Birliği Platformu', SITE_DESCRIPTION), faqJsonLd(FAQS)) }}
      />
      <ProductStageHeader />
      <RevealOnScroll />
      <BackToTop />

      <main>
        <section className="hero">
          <div className="wrap">
            <div>
              <h1>
                İş birliğinin tamamı, <em>tek ekranda.</em>
              </h1>
              <p className="lede">Doğrulanmış influencer ve UGC üreticilerini bul, teklifini gönder, içeriği ve sonucu tek yerden takip et.</p>
              <div className="cta-row">
                <Link className="btn btn-primary" href="/signup">
                  Ücretsiz başla
                  <ArrowRight aria-hidden />
                </Link>
                <a className="btn btn-ghost" href="#urun">
                  Ürünü gez
                </a>
              </div>
              <p className="note">Kayıt ücretsiz. Anlaşmalardan komisyon alınmaz.</p>
              <Link className="aside" href="/sponsorluk">
                <span className="eyebrow gold">Influmatch Sponsorluk</span>
                <span className="t">
                  <b>Kampanyanı bize bırak.</b> Program sponsorluğundan UGC ve influencer işlerine kadar süreci senin yerine biz yürütelim.
                </span>
                <span className="go">
                  Sponsorluğu incele
                  <ArrowRight aria-hidden />
                </span>
              </Link>
            </div>

            <div className="scene" role="img" aria-label="Influmatch arayüzünden örnek görünüm: İşler listesi ve yeni teklif kartı">
              <span className="label eyebrow" aria-hidden="true">
                Örnek arayüz
              </span>
              <div className="win w-jobs" aria-hidden="true">
                <div className="bar">
                  <b>İşler</b>
                  <div className="tabs">
                    <span className="on">Aktif</span>
                    <span>Teklifler</span>
                    <span>Tamamlanan</span>
                  </div>
                </div>
                <div className="row-j">
                  <span className="av" />
                  <div>
                    <div className="tt">Bahar koleksiyonu · Reels</div>
                    <div className="ss">Örnek marka · Instagram</div>
                  </div>
                  <span className="stat">
                    <i />
                    İçerik hazırlanıyor
                  </span>
                </div>
                <div className="row-j">
                  <span className="av" />
                  <div>
                    <div className="tt">Ürün inceleme videosu</div>
                    <div className="ss">Örnek marka · TikTok</div>
                  </div>
                  <span className="stat live">
                    <i />
                    Yayında
                  </span>
                </div>
                <div className="row-j">
                  <span className="av" />
                  <div>
                    <div className="tt">Cilt bakımı UGC seti</div>
                    <div className="ss">Örnek marka · UGC</div>
                  </div>
                  <span className="stat ok">
                    <i />
                    Tamamlandı
                  </span>
                </div>
              </div>
              <div className="win w-offer" aria-hidden="true">
                <div className="k">Yeni teklif</div>
                <h3>Yaz kampanyası için kısa video</h3>
                <div className="kv">
                  <span>Platform</span>
                  <span>TikTok</span>
                </div>
                <div className="kv">
                  <span>Teslimat</span>
                  <span>Video + kapak</span>
                </div>
                <div className="kv">
                  <span>Bütçe</span>
                  <Redact />
                </div>
                <div className="acts">
                  <span className="mbtn solid">Teklifi incele</span>
                  <span className="mbtn">Soru sor</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="sec" id="urun">
          <div className="wrap">
            <div className="head">
              <div>
                <span className="eyebrow">Ürünün içinden</span>
                <h2>
                  Her adımın <em>kendi ekranı</em> var.
                </h2>
              </div>
              <p>Keşiften sonuca üç ekran. Aşağıdaki parçalar Influmatch&apos;teki gerçek akışların sadeleştirilmiş görünümleridir.</p>
            </div>
            <div className="feats">
              <div className="feat rv">
                <div className="mini" aria-hidden="true">
                  <div className="chips">
                    <span className="chipx sel">Güzellik</span>
                    <span className="chipx sel">İstanbul</span>
                    <span className="chipx">Takipçi</span>
                    <span className="chipx">Bütçe</span>
                  </div>
                  <div className="thumbs">
                    <span />
                    <span />
                    <span />
                  </div>
                </div>
                <h3>Keşfet</h3>
                <p>Kategori, şehir, takipçi aralığı, etkileşim ve bütçe. Listede yalnızca doğrulanmış profiller.</p>
              </div>
              <div className="feat rv d1">
                <div className="mini" aria-hidden="true">
                  <div className="cap">Şu an: Yayında</div>
                  <div className="stages">
                    <span className="d" />
                    <span className="d" />
                    <span className="n" />
                    <span />
                  </div>
                  <div className="kv push">
                    <span>Revize</span>
                    <span>1 / 2</span>
                  </div>
                  <div className="kv">
                    <span>Ödeme teyidi</span>
                    <span>Bekleniyor</span>
                  </div>
                </div>
                <h3>Anlaş ve takip et</h3>
                <p>Anlaşma özeti, teslimatlar, revize sayacı, yayın linki ve ödeme teyidi aynı yerde.</p>
              </div>
              <div className="feat rv d2">
                <div className="mini" aria-hidden="true">
                  <div className="cap">Sonuç raporu · yayın linkinden</div>
                  <div className="bars">
                    <div>
                      Beğeni
                      <Redact />
                    </div>
                    <div>
                      İzlenme
                      <Redact />
                    </div>
                    <div>
                      Yorum
                      <Redact />
                    </div>
                    <div>
                      1000 izlenme başı
                      <Redact />
                    </div>
                  </div>
                </div>
                <h3>Ölç</h3>
                <p>Beğeni, yorum ve izlenme yayın linkinden; harcamanın karşılığı 1000 izlenme başı maliyetle.</p>
              </div>
            </div>
          </div>
        </section>

        <section className="sec" id="dogrulama">
          <div className="wrap">
            <div className="head">
              <div>
                <span className="eyebrow">Doğrulama ve güven</span>
                <h2>
                  Herkes doğrulanmış. <em>İki taraf da.</em>
                </h2>
              </div>
              <p>Keşfet&apos;te yalnızca doğrulanmış profiller görünür; markalar da şirket bilgileriyle doğrulanır.</p>
            </div>
            <div className="verify">
              <div className="rv">
                <span className="eyebrow">Influencer ve UGC üreticisi</span>
                <h3>Biyografine bir kod ekle.</h3>
                <p>Panelde sana özel bir kod oluşur; biyografine eklediğinde hesabın doğrulanır.</p>
                <div className="code">
                  Örnek kod <b>IM-7K2Q</b>
                </div>
              </div>
              <div className="rv d1">
                <span className="eyebrow">Marka</span>
                <h3>Şirketin, belgeleriyle.</h3>
                <p>Vergi levhası, kurumsal kimlik ve şirket alan adlı kurumsal e-posta (ad@sirketiniz.com).</p>
              </div>
            </div>
          </div>
        </section>

        <section className="spon" id="sponsorluk">
          <div className="wrap">
            <div>
              <span className="eyebrow gold">Influmatch Sponsorluk</span>
              <h2>
                Büyük işleri <em>biz yürütürüz.</em>
              </h2>
              <p className="lede">Program ve yayın sponsorluğu, yönetilen UGC ve influencer kampanyaları. Tek muhatap, ayrı hizmet sözleşmesi.</p>
              <div className="cta-row">
                <Link className="btn btn-primary" href="/sponsorluk#gorusme">
                  Görüşme talep et
                  <ArrowUpRight aria-hidden />
                </Link>
                <Link className="btn btn-ghost" href="/sponsorluk">
                  Nasıl çalışır
                </Link>
              </div>
              <p className="small">
                Ücretli bir hizmettir; kapsam ve bedel görüşmede belirlenir. Platformdaki kendi kendine eşleştirme ücretsiz ve komisyonsuz kalır.
              </p>
            </div>
            <dl>
              <div>
                <dt className="eyebrow">Markalar</dt>
                <dd>
                  <b>Programınızı bulalım.</b>
                  <span>YouTube programı, podcast ya da yayıncıyla sponsorluk; veya kampanyanızın tamamı.</span>
                </dd>
              </div>
              <div>
                <dt className="eyebrow">Programlar</dt>
                <dd>
                  <b>Sponsorunuzu bulalım.</b>
                  <span>Reklam alanınıza uygun markalar; görüşmeden yayına takip.</span>
                </dd>
              </div>
              <div>
                <dt className="eyebrow">Üreticiler</dt>
                <dd>
                  <b>Ücret alınmaz.</b>
                  <span>İçerik üreticisinden Influmatch Sponsorluk için ücret alınmaz.</span>
                </dd>
              </div>
            </dl>
          </div>
        </section>

        <section className="sec" id="sss" style={{ borderTop: 0 }}>
          <div className="wrap">
            <div className="spot-row rv" id="spotlight">
              <div>
                <span className="eyebrow">Ücretli görünürlük paketi</span>
                <h3>Spotlight</h3>
                <p>Keşifte öncelik, eşleşme önerileri, sonuç raporları. Aylık ya da yıllık.</p>
              </div>
              <Link className="btn btn-ghost" href="/spotlight">
                Spotlight&apos;ı incele
              </Link>
            </div>

            <div className="head" style={{ marginTop: 'clamp(88px, 11vw, 152px)' }}>
              <div>
                <span className="eyebrow">S.S.S.</span>
                <h2>Sık sorulanlar</h2>
              </div>
            </div>
            <div className="faq">
              {FAQS.map((item) => (
                <details key={item.q}>
                  <summary>
                    {item.q}
                    <Plus aria-hidden />
                  </summary>
                  <p>{item.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="close">
          <div className="wrap">
            <h2>
              İlk iş birliğini <em>bugün</em> kur.
            </h2>
            <div className="cta-row">
              <Link className="btn btn-primary" href="/signup">
                Ücretsiz başla
                <ArrowRight aria-hidden />
              </Link>
              <Link className="btn btn-ghost" href="/login">
                Giriş yap
              </Link>
            </div>
          </div>
        </section>
      </main>

      <PremiumFooter />
    </div>
  )
}
