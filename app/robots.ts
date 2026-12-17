import { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/platform/seo'

// Tanıtım sayfaları herkese ve yapay zekâ arama botlarına açık (GEO, 2026-12-17); panel, profil, admin, giriş kapalı.
// Profiller giriş gerektirir (kural 2): /profile/ her botta kapalı kalır.
const DISALLOW = [
  '/dashboard/',
  '/profile/',
  '/admin/',
  '/toplanti',
  '/api/',
  '/onboarding/',
  '/login',
  '/signup',
  '/signup-role',
  '/chat/',
  '/auth/',
  '/feedback',
  '/forgot-password',
]
const ALLOW = ['/', '/sponsorluk', '/spotlight', '/badges', '/legal', '/llms.txt']

// Yapay zekâ arama / alıntı botları: ChatGPT arama, Perplexity, Claude, Gemini (Google-Extended), Apple, Copilot (Bing).
const AI_BOTS = [
  'GPTBot',
  'OAI-SearchBot',
  'ChatGPT-User',
  'PerplexityBot',
  'Perplexity-User',
  'ClaudeBot',
  'Claude-SearchBot',
  'Claude-User',
  'Google-Extended',
  'Applebot-Extended',
  'bingbot',
]

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: '*', allow: ALLOW, disallow: DISALLOW },
      { userAgent: AI_BOTS, allow: ALLOW, disallow: DISALLOW },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  }
}
