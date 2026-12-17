import type { Metadata } from 'next'
import Link from 'next/link'
import { SITE_URL, breadcrumbJsonLd, faqJsonLd, jsonLdGraph } from '@/lib/platform/seo'
import {
  ArrowUpRight,
  Building2,
  CalendarCheck,
  ChevronRight,
  ClipboardCheck,
  Clapperboard,
  FileText,
  Mic,
  Plus,
  Radio,
  Sparkles,
  Users,
} from 'lucide-react'
import ProductStageHeader from '@/components/landing/ProductStageHeader'
import PremiumFooter from '@/components/landing/PremiumFooter'
import BackToTop from '@/components/landing/BackToTop'
import { SPONSORSHIP_EMAIL, SPONSORSHIP_MAILTO } from '@/components/landing/sponsorship'
import MeetingForm from '@/components/landing/MeetingForm'
import { createSupabaseAdminClient } from '@/utils/supabase/admin'
import { loadAvailability } from '@/lib/sponsorship/server'
import { DEFAULT_SETTINGS, availableSlots } from '@/lib/sponsorship/shared'
import '@/components/landing/landing.css'

// Influmatch Sponsorluk (ROADMAP 2026-12-14): yönetilen, ücretli hizmet. Görüşme formu (2026-12-17): boş saatler admin
// "Görüşme Talepleri" takviminden; tablo yoksa (SQL çalışmadıysa) e-posta bağlantısı kalır.
export const dynamic = 'force-dynamic'
// Arayüze fiyat, kâr payı, garanti yazılmaz (kural 7). Tasarım: design/premium/sponsorluk.html (Yön C diline uyarlandı).
export const metadata: Metadata = {
  title: 'Influmatch Sponsorluk | Program sponsorluğu ve yönetilen kampanyalar',
  description:
    'Sponsor arayan YouTube programlarını, podcast’leri ve yayıncıları markalarla buluşturuyor; UGC ve influencer kampanyalarını markalar adına yönetiyoruz.',
  alternates: { canonical: '/sponsorluk' },
  openGraph: {
    url: '/sponsorluk',
    title: 'Influmatch Sponsorluk | Program sponsorluğu ve yönetilen kampanyalar',
    description: 'YouTube programları, podcast’ler ve yayıncılar için sponsor; markalar için program sponsorluğu ve yönetilen UGC / influencer kampanyaları.',
  },
}

// Yapılandırılmış veri: hizmet + konum + sık sorulan sorular (fiyat yazılmaz, kural 7).
const SPONSORSHIP_FAQ = [
  {
    q: 'Influmatch Sponsorluk nedir?',
    a: 'Sponsor arayan YouTube programlarını, podcast’leri ve yayıncıları markalarla buluşturan; UGC ve influencer kampanyalarını markalar adına yöneten, Influmatch ekibinin yürüttüğü bir hizmettir.',
  },
  {
    q: 'Kimler başvurabilir?',
    a: 'Bir programa sponsor olmak ya da kampanyasını tek muhatapla yürütmek isteyen markalar ve reklam alanına uygun sponsor arayan programlar, podcast’ler ve yayıncılar.',
  },
  {
    q: 'Ücret nasıl belirleniyor?',
    a: 'Influmatch Sponsorluk ücretli bir hizmettir; kapsam ve bedel görüşmede belirlenir ve ayrı bir hizmet sözleşmesiyle yürür. İçerik üreticilerinden ücret alınmaz.',
  },
  {
    q: 'Görüşme nasıl talep edilir?',
    a: 'Sponsorluk sayfasındaki formdan uygun gün ve saati seçip iletişim bilgilerinizi bırakırsınız; ekip görüşmeyi teyit eder.',
  },
]

const SPONSORSHIP_LD = jsonLdGraph(
  {
    '@type': 'Service',
    '@id': `${SITE_URL}/sponsorluk#service`,
    name: 'Influmatch Sponsorluk',
    serviceType: ['Program ve yayın sponsorluğu', 'Yönetilen UGC ve influencer kampanyası'],
    description: 'Sponsor arayan YouTube programlarını, podcast’leri ve yayıncıları markalarla buluşturma; UGC ve influencer kampanyalarını markalar adına yönetme.',
    provider: { '@id': `${SITE_URL}/#organization` },
    areaServed: { '@type': 'Country', name: 'Türkiye' },
    url: `${SITE_URL}/sponsorluk`,
  },
  breadcrumbJsonLd([
    { name: 'Influmatch', path: '/' },
    { name: 'Sponsorluk', path: '/sponsorluk' },
  ]),
  faqJsonLd(SPONSORSHIP_FAQ),
)

const STEPS = [
  { t: 'Görüşme', d: 'Hedefinizi, takviminizi ve beklentinizi dinleriz. Formdan seçtiğiniz saati biz teyit ederiz.' },
  { t: 'Eşleştirme', d: 'Markaya uygun programları ya da programa uygun markaları belirler, size kısa bir liste sunarız.' },
  { t: 'Teklif ve sözleşme', d: 'Kapsam, takvim ve bedel netleşir; ayrı bir hizmet sözleşmesi imzalanır.' },
  { t: 'Yürütme', d: 'İletişim, içerik onayı ve yayın takvimi bizde. Her aşamada bilgilendiririz.' },
  { t: 'Kapanış', d: 'Yayın linkleri ve kampanya özetiyle iş kapanır.' },
]

const COMPARE = [
  { k: 'Kim yürütür', a: 'Marka ve içerik üreticisi, kendi başına', b: 'Influmatch' },
  {
    k: 'Ücret',
    a: 'Kayıt ücretsiz; anlaşmalardan komisyon alınmaz. Spotlight isteğe bağlı.',
    b: 'Ücretli hizmet; kapsam ve bedel görüşmede belirlenir',
  },
  { k: 'Ödeme', a: 'Taraflar arasında; platform üzerinden yapılmaz', b: 'Hizmet sözleşmesine göre' },
  { k: 'Sözleşme', a: 'Kullanıcı Sözleşmesi', b: 'Ayrı hizmet sözleşmesi' },
]

export default async function SponsorshipPage() {
  const admin = createSupabaseAdminClient()
  const live = admin ? await loadAvailability(admin).catch(() => null) : null
  // Yalnızca yerel geliştirmede: tablolar yoksa formu varsayılan takvimle göster (gönderim yine sunucuda reddedilir).
  const availability = live ?? (process.env.NODE_ENV === 'development' ? { days: availableSlots(DEFAULT_SETTINGS, [], []) } : null)
  const meetingHref = availability ? '#gorusme' : SPONSORSHIP_MAILTO
  return (
    <div className="lp">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: SPONSORSHIP_LD }} />
      <ProductStageHeader current="sponsorluk" cta={{ href: meetingHref, label: 'Görüşme talep et' }} />
      <BackToTop />

      <nav className="crumb" aria-label="Konum">
        <div className="wrap">
          <Link href="/">Influmatch</Link>
          <ChevronRight aria-hidden />
          <span>Sponsorluk</span>
        </div>
      </nav>

      <main>
        <section className="sp-hero">
          <div className="wrap">
            <span className="eyebrow gold">Influmatch Sponsorluk</span>
            <h1>
              Sponsorluğu <em>baştan sona</em> biz yürütürüz.
            </h1>
            <div className="under">
              <p className="lede">
                Sponsor arayan YouTube programlarını, podcast&apos;leri ve yayıncıları bütçeli markalarla buluşturuyor; UGC ve influencer
                kampanyalarını markalar adına yönetiyoruz.
              </p>
              <div className="cta">
                <div className="cta-row">
                  <a className="btn btn-primary" href={meetingHref}>
                    Görüşme talep et
                    <ArrowUpRight aria-hidden />
                  </a>
                  <a className="btn btn-ghost" href="#surec">
                    Süreci gör
                  </a>
                </div>
                <small>{availability ? 'Formdan size uygun bir saat seçin; ekibimiz görüşmeyi teyit eder.' : `Görüşme talebi e-postayla alınır: ${SPONSORSHIP_EMAIL}`}</small>
              </div>
            </div>
          </div>
        </section>

        <section className="sp-sec">
          <div className="wrap">
            <div className="sp-label">
              <span className="n">I.</span>
              <span className="eyebrow">Ne yapıyoruz</span>
            </div>
            <div>
              <h2>
                İki hizmet, <em>tek muhatap.</em>
              </h2>
              <p className="intro">
                Platformda marka ile içerik üreticisi kendi başına anlaşır. Influmatch Sponsorluk&apos;ta ise süreci sizin adınıza biz yürütürüz.
              </p>
              <div className="services">
                <article>
                  <span className="k">a.</span>
                  <h3>Program ve yayın sponsorluğu</h3>
                  <p>Markanıza uygun bir YouTube programı, podcast ya da yayıncı; sponsorluk görüşmesinden yayına kadar.</p>
                  <ul>
                    <li><Mic aria-hidden />YouTube programları ve podcast&apos;ler</li>
                    <li><Radio aria-hidden />Yayıncılar</li>
                    <li><CalendarCheck aria-hidden />Görüşme, anlaşma ve yayın takibi</li>
                  </ul>
                </article>
                <article>
                  <span className="k">b.</span>
                  <h3>Yönetilen UGC ve influencer kampanyası</h3>
                  <p>Brief&apos;ten yayına kampanyanın tamamı: üretici seçimi, iletişim, içerik onayı ve yayın takibi.</p>
                  <ul>
                    <li><Users aria-hidden />Doğrulanmış influencer ve UGC üreticileri</li>
                    <li><ClipboardCheck aria-hidden />İçerik onayı ve teslim takibi</li>
                    <li><FileText aria-hidden />Yayın linkleri ve kampanya özeti</li>
                  </ul>
                </article>
              </div>
            </div>
          </div>
        </section>

        <section className="sp-sec">
          <div className="wrap">
            <div className="sp-label">
              <span className="n">II.</span>
              <span className="eyebrow">Kimler için</span>
            </div>
            <div>
              <h2>
                Markalar ve <em>sponsor arayan</em> programlar.
              </h2>
              <div className="who">
                <div>
                  <Building2 aria-hidden />
                  <h3>Markalar</h3>
                  <p>Bir programa sponsor olmak ya da UGC ve influencer kampanyasını tek muhatapla yürütmek isteyen markalar.</p>
                </div>
                <div>
                  <Clapperboard aria-hidden />
                  <h3>Programlar ve yayıncılar</h3>
                  <p>Reklam alanına uygun sponsor arayan YouTube programları, podcast&apos;ler ve yayıncılar.</p>
                </div>
                <div>
                  <Sparkles aria-hidden />
                  <h3>İçerik üreticileri</h3>
                  <p>Yönetilen kampanyalarda yer alan influencer ve UGC üreticilerinden ücret alınmaz.</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="sp-sec" id="surec">
          <div className="wrap">
            <div className="sp-label">
              <span className="n">III.</span>
              <span className="eyebrow">Süreç</span>
            </div>
            <div>
              <h2>
                Görüşmeden <em>yayına.</em>
              </h2>
              <ol className="steps">
                {STEPS.map((s, i) => (
                  <li key={s.t}>
                    <span className="n">{String(i + 1).padStart(2, '0')}</span>
                    <h3>{s.t}</h3>
                    <p>{s.d}</p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        <section className="sp-sec">
          <div className="wrap">
            <div className="sp-label">
              <span className="n">IV.</span>
              <span className="eyebrow">Platformla farkı</span>
            </div>
            <div>
              <h2>
                Aynı güven, <em>farklı</em> yapı.
              </h2>
              <table className="cmp">
                <thead>
                  <tr>
                    <th scope="col"><span className="sr-only">Konu</span></th>
                    <th scope="col">Platform</th>
                    <th scope="col" className="us">Influmatch Sponsorluk</th>
                  </tr>
                </thead>
                <tbody>
                  {COMPARE.map((r) => (
                    <tr key={r.k}>
                      <th scope="row">{r.k}</th>
                      <td data-k="Platform">{r.a}</td>
                      <td className="us" data-k="Influmatch Sponsorluk">{r.b}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <section className="sp-sec" id="sss">
          <div className="wrap">
            <div className="sp-label">
              <span className="n">V.</span>
              <span className="eyebrow">S.S.S.</span>
            </div>
            <div>
              <h2>Sık sorulanlar</h2>
              <div className="faq" style={{ marginTop: 48 }}>
                {SPONSORSHIP_FAQ.map((item) => (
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
          </div>
        </section>

        <section className="contact" id="gorusme">
          <div className="wrap">
            <span className="eyebrow gold">Görüşme</span>
            <h2>
              Projenizi <em>konuşalım.</em>
            </h2>
            {availability ? (
              <MeetingForm days={availability.days} />
            ) : (
              <>
                <div className="cta-row">
                  <a className="btn btn-primary" href={SPONSORSHIP_MAILTO}>
                    Görüşme talep et
                    <ArrowUpRight aria-hidden />
                  </a>
                  <a className="mail" href={`mailto:${SPONSORSHIP_EMAIL}`}>
                    {SPONSORSHIP_EMAIL}
                  </a>
                </div>
                <small>E-postanıza markanızı ya da programınızı, hedefinizi ve düşündüğünüz takvimi yazmanız yeterli.</small>
              </>
            )}
          </div>
        </section>
      </main>

      <PremiumFooter />
    </div>
  )
}
