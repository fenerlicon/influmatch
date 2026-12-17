import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { SITE_URL, breadcrumbJsonLd, jsonLdGraph } from '@/lib/platform/seo'
import { SPOTLIGHT_PLAN_PRICES } from '@/lib/spotlight/spotlight-plans'

// /spotlight sayfası istemci bileşeni olduğu için başlık ve yapılandırılmış veri burada (2026-12-17).
export const metadata: Metadata = {
  title: 'Spotlight paketleri',
  description:
    'Influmatch Spotlight: influencer ve UGC üreticileri için keşifte öncelik ve profil görüntülenmeleri; markalar için akıllı eşleştirme önerileri, uyum skoru ve daha yüksek teklif sınırları. Kayıt ücretsiz.',
  alternates: { canonical: '/spotlight' },
  openGraph: { url: '/spotlight', title: 'Influmatch Spotlight paketleri' },
}

// Fiyatlar lib/spotlight/spotlight-plans.ts'ten (KDV hariç; schema'da valueAddedTaxIncluded: false).
const PLAN_NAMES: Record<string, string> = {
  ibasic: 'Spotlight Basic (influencer)',
  ipro: 'Spotlight Pro (influencer)',
  mbasic: 'Spotlight Basic (marka)',
  mpro: 'Spotlight Pro (marka)',
}

function priceNumber(label: string) {
  return label.replace(/[^\d]/g, '')
}

const LD = jsonLdGraph(
  {
    '@type': 'Product',
    '@id': `${SITE_URL}/spotlight#product`,
    name: 'Influmatch Spotlight',
    description: 'Influmatch üzerinde isteğe bağlı, ücretli görünürlük ve eşleştirme paketleri.',
    brand: { '@id': `${SITE_URL}/#organization` },
    offers: Object.entries(SPOTLIGHT_PLAN_PRICES).map(([code, prices]) => ({
      '@type': 'Offer',
      name: PLAN_NAMES[code] ?? code,
      priceCurrency: 'TRY',
      price: priceNumber(prices.mo),
      priceSpecification: { '@type': 'UnitPriceSpecification', price: priceNumber(prices.mo), priceCurrency: 'TRY', unitText: 'MONTH', valueAddedTaxIncluded: false },
      url: `${SITE_URL}/spotlight`,
    })),
  },
  breadcrumbJsonLd([
    { name: 'Influmatch', path: '/' },
    { name: 'Spotlight', path: '/spotlight' },
  ]),
)

export default function SpotlightLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: LD }} />
      {children}
    </>
  )
}
