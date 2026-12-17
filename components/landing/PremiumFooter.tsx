import Link from 'next/link'
import { SPONSORSHIP_EMAIL } from '@/components/landing/sponsorship'

/** Ana sayfa ve /sponsorluk alt bilgisi (Yön C · premium). Platform adıyla sınırlayan ifade yok (2026-12-17 kararı). */
export default function PremiumFooter() {
  return (
    <footer className="ftr">
      <div className="wrap">
        <div>
          <Link className="logo" href="/" aria-label="Influmatch ana sayfa">
            INFLU<b>MATCH</b>
          </Link>
          <p className="about">Markalar, içerik üreticileri ve programlar için iş birliği platformu.</p>
        </div>
        <div>
          <h4>Platform</h4>
          <ul>
            <li><Link href="/#urun">Ürün</Link></li>
            <li><Link href="/spotlight">Spotlight</Link></li>
            <li><Link href="/badges">Rozetler</Link></li>
          </ul>
        </div>
        <div>
          <h4>Sponsorluk</h4>
          <ul>
            <li><Link href="/sponsorluk">Influmatch Sponsorluk</Link></li>
            <li><a href={`mailto:${SPONSORSHIP_EMAIL}`}>{SPONSORSHIP_EMAIL}</a></li>
          </ul>
        </div>
        <div>
          <h4>Kurumsal</h4>
          <ul>
            <li><Link href="/legal">Yasal</Link></li>
            <li><Link href="/legal?tab=privacy">Gizlilik</Link></li>
            <li><Link href="/feedback">Geri bildirim</Link></li>
          </ul>
        </div>
        <div className="legal">
          <span>© {new Date().getFullYear()} Influmatch</span>
          <span>{SPONSORSHIP_EMAIL}</span>
        </div>
      </div>
    </footer>
  )
}
