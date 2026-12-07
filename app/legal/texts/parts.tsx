// Yasal metin sayfasındaki ortak yazım parçaları (yalnızca biçim; içerik avukat metinlerinden aynen).
import type { ReactNode } from 'react'

export const LEGAL_PUBLISHED_AT = '7 Aralık 2026'

/** Veri sorumlusu / işletmeci kimliği: açık repoya yazılmaz, Vercel ortam değişkeninden okunur (sahip kararı 2026-12-07). */
export const OPERATOR_NAME = process.env.NEXT_PUBLIC_LEGAL_OPERATOR_NAME || '[İşletmeci adı eklenecek]'
export const OPERATOR_ADDRESS = process.env.NEXT_PUBLIC_LEGAL_OPERATOR_ADDRESS || '[Adres eklenecek]'

export function H2({ children }: { children: ReactNode }) {
  return <h2 className="text-2xl font-semibold text-ink">{children}</h2>
}
export function H3({ id, children }: { id?: string; children: ReactNode }) {
  return (
    <h3 id={id} className="mb-2 scroll-mt-24 text-lg font-bold text-ink">
      {children}
    </h3>
  )
}
export function H4({ id, children }: { id?: string; children: ReactNode }) {
  return (
    <h4 id={id} className="mb-1.5 mt-4 scroll-mt-24 font-semibold text-ink">
      {children}
    </h4>
  )
}
export function Meta({ children }: { children: ReactNode }) {
  return <div className="space-y-0.5 border-l-2 border-gold pl-4 text-sm text-ink-faint">{children}</div>
}
export function Ul({ children }: { children: ReactNode }) {
  return <ul className="list-disc space-y-1 pl-6 marker:text-gold">{children}</ul>
}
/** Avukat metninde henüz doldurulmamış alan (köşeli parantez); sitede açıkça "tamamlanacak" olarak görünür. */
export function Pending({ children }: { children: ReactNode }) {
  return <span className="italic text-gold">[{children} — tamamlanacak]</span>
}
