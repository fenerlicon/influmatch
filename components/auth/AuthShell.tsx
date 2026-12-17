import Link from 'next/link'
import type { ReactNode } from 'react'
import { Eyebrow } from '@/components/ui'
import AuthArt from '@/components/auth/AuthArt'

function Logo() {
  return (
    <Link href="/" className="text-[15px] font-bold tracking-[0.02em] text-ink" aria-label="Influmatch ana sayfa">
      INFLU<span className="text-gold">MATCH</span>
    </Link>
  )
}

const POINTS = [
  'Her influencer hesabı biyografi koduyla doğrulanır.',
  'Markalar vergi levhası ve kurumsal e-postayla onaylanır.',
  'Her iş birliği tekliften yayına adım adım takip edilir.',
]

/**
 * Giriş / kayıt / şifre ekranlarının ortak kabuğu. Sol panel (geniş ekranda, 2026-12-17 premium dokunuş):
 * gradient yerine soyut "eşleşme takımyıldızı" çizimi (AuthArt), büyük serif başlık, ince çizgili numaralı liste,
 * Influmatch Sponsorluk'a tek satır bağlantı. Form tarafı ve akış aynı.
 */
export default function AuthShell({ eyebrow, title, description, children }: { eyebrow: string; title: ReactNode; description?: ReactNode; children: ReactNode }) {
  return (
    <div className="grid min-h-screen bg-background text-ink lg:grid-cols-[0.9fr_1.1fr]">
      <aside className="hidden flex-col border-r border-line px-12 py-10 lg:flex">
        <Logo />
        <div className="flex flex-1 items-center justify-center py-8">
          <AuthArt className="h-auto w-full max-w-[520px]" />
        </div>
        <div className="max-w-[460px]">
          <h2 className="font-display text-[52px] font-normal leading-[1] tracking-[-0.02em]">
            Doğrulanmış profiller, <em className="text-champagne">net</em> anlaşmalar.
          </h2>
          <ol className="mt-8 border-t border-line-strong">
            {POINTS.map((p, i) => (
              <li key={p} className="grid grid-cols-[40px_1fr] gap-3 border-b border-line py-3.5 text-[14.5px] text-ink-muted">
                <span className="font-display text-[17px] italic text-gold">{['i.', 'ii.', 'iii.'][i]}</span>
                {p}
              </li>
            ))}
          </ol>
          <p className="mt-6 text-[13px] text-ink-faint">
            Program sponsorluğu ya da yönetilen kampanya mı arıyorsunuz?{' '}
            <Link href="/sponsorluk" className="border-b border-line-strong text-ink-muted hover:border-champagne hover:text-ink">
              Influmatch Sponsorluk
            </Link>
          </p>
        </div>
      </aside>

      <main className="flex flex-col px-5 py-8 sm:px-6 lg:items-center lg:justify-center lg:py-10">
        <div className="mb-10 lg:hidden">
          <Logo />
        </div>
        <div className="w-full max-w-[400px] sm:mx-auto lg:mx-0">
          <Eyebrow>{eyebrow}</Eyebrow>
          <h1 className="mt-3 font-display text-[44px] font-normal leading-[1.02] tracking-[-0.02em] lg:text-[52px]">{title}</h1>
          {description && <p className="mt-3 text-[14.5px] text-ink-muted">{description}</p>}
          <div className="mt-8">{children}</div>
        </div>
      </main>
    </div>
  )
}
