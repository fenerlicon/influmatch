// SEO / GEO ortak tanımları (2026-12-17). Arama motorları ve yapay zekâ arama araçları (ChatGPT, Perplexity, Gemini,
// Claude, Copilot) için tek kaynak: site adresi, kurum bilgisi ve schema.org JSON-LD üreticileri.
// Kural: rakam, ortaklık, garanti, "en iyi / lider" iddiası yazılmaz (CLAUDE.md kural 7); profil verisi yok (kural 2).

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://influmatch.net').replace(/\/+$/, '')
export const SITE_NAME = 'Influmatch'
export const CONTACT_EMAIL = 'info@influmatch.net'

export const SITE_DESCRIPTION =
  'Influmatch, markaları doğrulanmış influencer ve UGC içerik üreticileriyle buluşturan iş birliği platformudur. Keşfet, teklif gönder, içeriği takip et, sonucu gör. Kayıt ücretsiz; program sponsorluğu ve yönetilen kampanyalar için Influmatch Sponsorluk.'

/**
 * Kurumun resmi sosyal medya / dizin adresleri (schema.org sameAs). Yalnızca gerçekten Influmatch'e ait hesaplar
 * eklenir; boşsa alan yazılmaz. Adresler kullanıcıdan gelince buraya eklenir (docs/SEO_GEO.md).
 */
export const SAME_AS: string[] = [
  'https://www.instagram.com/influmatchnet',
  'https://www.linkedin.com/company/influmatchnet',
  'https://www.tiktok.com/@influmatchnet',
]

const ORG_ID = `${SITE_URL}/#organization`
const SITE_ID = `${SITE_URL}/#website`

export function organizationJsonLd() {
  return {
    '@type': 'Organization',
    '@id': ORG_ID,
    name: SITE_NAME,
    url: SITE_URL,
    logo: { '@type': 'ImageObject', url: `${SITE_URL}/icon.png` },
    description: SITE_DESCRIPTION,
    email: CONTACT_EMAIL,
    areaServed: { '@type': 'Country', name: 'Türkiye' },
    address: { '@type': 'PostalAddress', addressCountry: 'TR' },
    contactPoint: [{ '@type': 'ContactPoint', contactType: 'customer support', email: CONTACT_EMAIL, availableLanguage: ['Turkish'] }],
    ...(SAME_AS.length ? { sameAs: SAME_AS } : {}),
  }
}

export function websiteJsonLd() {
  return {
    '@type': 'WebSite',
    '@id': SITE_ID,
    url: SITE_URL,
    name: SITE_NAME,
    inLanguage: 'tr-TR',
    publisher: { '@id': ORG_ID },
  }
}

export function webPageJsonLd(path: string, name: string, description: string) {
  return {
    '@type': 'WebPage',
    '@id': `${SITE_URL}${path}#webpage`,
    url: `${SITE_URL}${path}`,
    name,
    description,
    inLanguage: 'tr-TR',
    isPartOf: { '@id': SITE_ID },
    about: { '@id': ORG_ID },
  }
}

export function faqJsonLd(items: Array<{ q: string; a: string }>) {
  return {
    '@type': 'FAQPage',
    mainEntity: items.map((i) => ({ '@type': 'Question', name: i.q, acceptedAnswer: { '@type': 'Answer', text: i.a } })),
  }
}

export function breadcrumbJsonLd(items: Array<{ name: string; path: string }>) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: `${SITE_URL}${it.path}` })),
  }
}

/** Birden çok düğümü tek @graph olarak yazar (sayfa başına bir <script type="application/ld+json">). */
export function jsonLdGraph(...nodes: object[]) {
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': nodes }).replace(/</g, '\\u003c')
}
