'use client'

import Link from 'next/link'
import { useState } from 'react'
import { Menu, X } from 'lucide-react'

const NAV = [
  { href: '/#urun', label: 'Ürün', key: 'urun' },
  { href: '/sponsorluk', label: 'Sponsorluk', key: 'sponsorluk' },
  { href: '/spotlight', label: 'Spotlight', key: 'spotlight' },
  { href: '/#sss', label: 'S.S.S.', key: 'sss' },
]

/**
 * Tanıtım sayfalarının üst menüsü (ana sayfa, /sponsorluk); dar ekranda açılır menü. Stiller components/landing/landing.css.
 * `current` verilen madde etkin görünür. `cta` sağdaki altın düğmeyi değiştirir (ör. /sponsorluk'ta "Görüşme talep et").
 */
export default function ProductStageHeader({ current, cta }: { current?: string; cta?: { href: string; label: string } }) {
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)
  const action = cta ?? { href: '/signup', label: 'Ücretsiz başla' }
  return (
    <header className="hdr">
      <div className="wrap">
        <Link className="logo" href="/" aria-label="Influmatch ana sayfa">
          INFLU<b>MATCH</b>
        </Link>
        <nav className="nav" aria-label="Ana menü">
          {NAV.map((item) => (
            <Link key={item.key} href={item.href} aria-current={current === item.key ? 'page' : undefined}>
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="hdr-cta">
          <Link className="login" href="/login">
            Giriş yap
          </Link>
          <a className="btn btn-primary btn-sm" href={action.href}>
            {action.label}
          </a>
        </div>
        <button
          className="menu-btn"
          type="button"
          aria-expanded={open}
          aria-controls="lp-menu"
          aria-label={open ? 'Menüyü kapat' : 'Menüyü aç'}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X aria-hidden /> : <Menu aria-hidden />}
        </button>
      </div>
      <div className={`m-panel${open ? ' open' : ''}`} id="lp-menu">
        {NAV.map((item) => (
          <Link key={item.key} href={item.href} onClick={close}>
            {item.label}
          </Link>
        ))}
        <Link href="/login" onClick={close}>
          Giriş yap
        </Link>
        <a className="btn btn-primary" href={action.href} onClick={close}>
          {action.label}
        </a>
      </div>
    </header>
  )
}
