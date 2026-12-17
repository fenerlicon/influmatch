import { ImageResponse } from 'next/og'

// Paylaşım görseli (Open Graph / X kartı), 2026-12-17. Bütün sayfalar bunu kullanır; sayfa kendi görselini vermezse.
// Yazı tipi Geist (yerel TTF, assets/og); rakam ve iddia yok.
export const runtime = 'edge'
export const alt = 'Influmatch: influencer bulma ve UGC iş birliği platformu'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default async function OpengraphImage() {
  const [medium, regular] = await Promise.all([
    fetch(new URL('../assets/og/Geist-Medium.ttf', import.meta.url)).then((r) => r.arrayBuffer()),
    fetch(new URL('../assets/og/Geist-Regular.ttf', import.meta.url)).then((r) => r.arrayBuffer()),
  ])
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', background: '#0C0D10', padding: '64px 72px', fontFamily: 'Geist', color: '#F4F1EA' }}>
        <div style={{ display: 'flex', fontSize: 30, fontWeight: 500, letterSpacing: 1 }}>
          <span>INFLU</span>
          <span style={{ color: '#D4AF37' }}>MATCH</span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', marginTop: 'auto' }}>
          <div style={{ fontSize: 76, lineHeight: 1.04, letterSpacing: -2, fontWeight: 500, display: 'flex', flexWrap: 'wrap' }}>
            <span>İş birliğinin tamamı,&nbsp;</span>
            <span style={{ color: '#F7E7CE' }}>tek ekranda.</span>
          </div>
          <div style={{ marginTop: 28, fontSize: 30, color: 'rgba(244,241,234,0.64)', fontWeight: 400 }}>
            Doğrulanmış influencer ve UGC üreticileri · Influmatch Sponsorluk
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', marginTop: 48, paddingTop: 28, borderTop: '1px solid rgba(255,255,255,0.14)', fontSize: 24, color: 'rgba(244,241,234,0.42)' }}>
          <span>influmatch.net</span>
          <span style={{ marginLeft: 'auto', color: '#D4AF37' }}>Kayıt ücretsiz</span>
        </div>
      </div>
    ),
    { ...size, fonts: [{ name: 'Geist', data: medium, weight: 500 }, { name: 'Geist', data: regular, weight: 400 }] },
  )
}
