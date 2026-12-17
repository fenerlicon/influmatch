import './globals.css'
import type { Metadata } from 'next'
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL, jsonLdGraph, organizationJsonLd, websiteJsonLd } from '@/lib/platform/seo'
import { Instrument_Serif } from 'next/font/google'
import { GeistSans } from 'geist/font/sans'
import { Toaster } from 'sonner'
import CookieConsent from '@/components/consent/CookieConsent'
import AuthProvider from '@/components/providers/AuthProvider'

// Başlık yazı tipi; arayüz Geist (tailwind font-sans / font-display)
const display = Instrument_Serif({
  subsets: ['latin', 'latin-ext'],
  weight: '400',
  style: ['normal', 'italic'],
  variable: '--font-display',
  display: 'swap',
})

// SEO / GEO (2026-12-17): ortak tanımlar lib/platform/seo.ts. Sayfalar kendi başlığını template ile yazar ("… | Influmatch").
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Influmatch | Influencer Bulma ve UGC İş Birliği Platformu',
    template: '%s | Influmatch',
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: [
    'influencer bulma platformu',
    'influencer arama',
    'ugc içerik üreticisi bul',
    'ugc creator',
    'influencer marketing platformu',
    'marka iş birliği',
    'program sponsorluğu',
    'youtube sponsorluk',
    'podcast sponsorluğu',
    'yönetilen influencer kampanyası',
    'türkiye influencer platformu',
  ],
  openGraph: {
    type: 'website',
    locale: 'tr_TR',
    siteName: SITE_NAME,
    title: 'Influmatch | Influencer Bulma ve UGC İş Birliği Platformu',
    description: SITE_DESCRIPTION,
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Influmatch | Influencer Bulma ve UGC İş Birliği Platformu',
    description: SITE_DESCRIPTION,
  },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 } },
  // Arama konsolu doğrulama kodları ortam değişkeninden (yoksa yazılmaz): docs/SEO_GEO.md.
  verification: {
    ...(process.env.GOOGLE_SITE_VERIFICATION ? { google: process.env.GOOGLE_SITE_VERIFICATION } : {}),
    ...(process.env.BING_SITE_VERIFICATION ? { other: { 'msvalidate.01': process.env.BING_SITE_VERIFICATION } } : {}),
  },
  other: {
    'geo.region': 'TR',
    'geo.placename': 'Türkiye',
  },
}

const jsonLd = jsonLdGraph(organizationJsonLd(), websiteJsonLd())

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="tr" className={`${GeistSans.variable} ${display.variable}`}>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLd }}
        />
      </head>
      <body className="font-sans">
        <AuthProvider>
          {children}
          <Toaster position="top-center" richColors />
          {/* Çerez bilgisi / tercihi (isteğe bağlı araç şu an yok) */}
          <CookieConsent />
        </AuthProvider>
      </body>
    </html>
  )
}

