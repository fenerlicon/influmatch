// Giriş / kayıt sol paneli için soyut "eşleşme takımyıldızı" (2026-12-17).
// Kareler markaları, daireler içerik üreticilerini anlatır; ince çizgiler olası bağlantılar, altın çizgi kurulan eşleşme.
// Gerçek profil ya da veri değildir (kural 2: giriş yapmadan profil gösterilmez). Glow / blur yok; hareket azaltma açıksa durur.

const CREATORS: Array<[number, number, number]> = [
  [62, 70, 9], [150, 38, 6], [214, 112, 7], [330, 54, 8], [392, 150, 6], [118, 176, 7],
  [262, 214, 9], [52, 268, 6], [176, 300, 8], [344, 288, 7], [404, 252, 5], [236, 26, 5],
]
const BRANDS: Array<[number, number, number]> = [
  [286, 128, 14], [100, 116, 11], [190, 226, 12], [372, 206, 10], [300, 330, 9],
]
const LINKS: Array<[number, number]> = [
  // [marka, üretici]
  [0, 2], [0, 3], [0, 4], [0, 6], [1, 0], [1, 1], [1, 5], [2, 5], [2, 7], [2, 8], [3, 4], [3, 9], [3, 10], [4, 8], [4, 9], [0, 11],
]
// Öne çıkan eşleşme: marka 0 ↔ üretici 6
const HL: [number, number] = [0, 6]

export default function AuthArt({ className }: { className?: string }) {
  const [bx, by] = BRANDS[HL[0]]
  const [cx, cy] = CREATORS[HL[1]]
  return (
    <svg viewBox="0 0 440 360" className={className} role="img" aria-label="Markaları ve içerik üreticilerini bağlayan soyut çizim">
      <style>{`
        .aa-flow { stroke-dasharray: 6 10; animation: aa-flow 2.4s linear infinite; }
        .aa-pulse { transform-box: fill-box; transform-origin: center; animation: aa-pulse 3.2s ease-in-out infinite; }
        @keyframes aa-flow { to { stroke-dashoffset: -32; } }
        @keyframes aa-pulse { 0%, 100% { opacity: .35; transform: scale(1); } 50% { opacity: .9; transform: scale(1.35); } }
        @media (prefers-reduced-motion: reduce) { .aa-flow, .aa-pulse { animation: none; } }
      `}</style>

      {/* Arka plandaki ince yörüngeler */}
      <g fill="none" stroke="rgba(255,255,255,0.07)">
        <circle cx={bx} cy={by} r="70" />
        <circle cx={bx} cy={by} r="140" />
        <circle cx={bx} cy={by} r="210" />
      </g>

      {/* Olası bağlantılar */}
      <g stroke="rgba(247,231,206,0.16)" strokeWidth="1">
        {LINKS.map(([b, c]) => (
          <line key={`${b}-${c}`} x1={BRANDS[b][0]} y1={BRANDS[b][1]} x2={CREATORS[c][0]} y2={CREATORS[c][1]} />
        ))}
      </g>

      {/* Kurulan eşleşme */}
      <line x1={bx} y1={by} x2={cx} y2={cy} stroke="#D4AF37" strokeWidth="1.5" />
      <line x1={bx} y1={by} x2={cx} y2={cy} stroke="#F7E7CE" strokeWidth="1.5" className="aa-flow" opacity="0.8" />

      {/* İçerik üreticileri */}
      {CREATORS.map(([x, y, r], i) =>
        i === HL[1] ? null : <circle key={`c${i}`} cx={x} cy={y} r={r} fill="#121318" stroke="rgba(247,231,206,0.34)" />,
      )}
      {/* Markalar */}
      {BRANDS.map(([x, y, s], i) =>
        i === HL[0] ? null : <rect key={`b${i}`} x={x - s} y={y - s} width={s * 2} height={s * 2} rx={s * 0.35} fill="#121318" stroke="rgba(247,231,206,0.34)" />,
      )}

      {/* Öne çıkan çift */}
      <circle cx={cx} cy={cy} r="22" fill="none" stroke="rgba(212,175,55,0.35)" className="aa-pulse" />
      <circle cx={cx} cy={cy} r={CREATORS[HL[1]][2] + 3} fill="#D4AF37" />
      <rect x={bx - 17} y={by - 17} width="34" height="34" rx="9" fill="#0C0D10" stroke="#F7E7CE" strokeWidth="1.5" />
      <rect x={bx - 6} y={by - 6} width="12" height="12" rx="3" fill="#F7E7CE" />
    </svg>
  )
}
