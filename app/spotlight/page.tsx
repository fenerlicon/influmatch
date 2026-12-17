'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ArrowRight, Check } from 'lucide-react'
import ProductStageHeader from '@/components/landing/ProductStageHeader'
import PremiumFooter from '@/components/landing/PremiumFooter'
import { planFeatures, planPrice, type BillingInterval, type SpotlightPlanCode } from '@/lib/spotlight/spotlight-plans'
import '@/components/landing/landing.css'

// Herkese açık Spotlight sayfası (2026-12-17): ana sayfa ile aynı premium dil (components/landing/landing.css, .spl).
// Fiyat ve maddeler lib/spotlight/spotlight-plans.ts'ten (kullanıcı kararı 2026-10-15; fiyatlar KDV hariç, 2026-12-07).
// Fiyat rakamları Geist ile (Instrument Serif'te ₺ yok, rakamlar serif'te zayıf okunuyordu).

type Role = 'brand' | 'influencer'

const PLANS: Record<Role, [SpotlightPlanCode, SpotlightPlanCode]> = {
  influencer: ['ibasic', 'ipro'],
  brand: ['mbasic', 'mpro'],
}

const INTRO: Record<Role, string> = {
  influencer: 'Keşifte üst sıralarda listelen, profilini kimin gördüğünü takip et, uygun ilanlardan anında haberin olsun.',
  brand: 'Bütün profilleri gör, akıllı eşleştirme önerileri ve uyum skorlarıyla doğru içerik üreticisini daha hızlı bul.',
}

export default function PublicSpotlightPage() {
  const [role, setRole] = useState<Role>('influencer')
  const [interval, setInterval] = useState<BillingInterval>('mo')
  const [basic, pro] = PLANS[role]

  return (
    <div className="lp">
      <ProductStageHeader current="spotlight" />
      <main>
        <section className="sp-hero" style={{ paddingBottom: 0 }}>
          <div className="wrap">
            <span className="eyebrow gold">Spotlight</span>
            <h1>
              Öne çıkmak <em>isteyenler</em> için.
            </h1>
            <div className="under">
              <p className="lede">{INTRO[role]}</p>
              <div className="cta">
                <small>Kayıt ve temel kullanım ücretsiz. Spotlight isteğe bağlı, ücretli bir görünürlük paketidir.</small>
              </div>
            </div>
          </div>
        </section>

        <section className="spl">
          <div className="wrap">
            <div className="spl-controls">
              <div className="spl-seg" role="radiogroup" aria-label="Paket türü">
                {(['influencer', 'brand'] as Role[]).map((r) => (
                  <button key={r} type="button" role="radio" aria-checked={role === r} className={role === r ? 'on' : ''} onClick={() => setRole(r)}>
                    {r === 'influencer' ? 'Influencer ve UGC' : 'Markalar'}
                  </button>
                ))}
              </div>
              <div className="spl-seg" role="radiogroup" aria-label="Ödeme dönemi">
                {(['mo', 'yr'] as BillingInterval[]).map((i) => (
                  <button key={i} type="button" role="radio" aria-checked={interval === i} className={interval === i ? 'on' : ''} onClick={() => setInterval(i)}>
                    {i === 'mo' ? 'Aylık' : 'Yıllık'}
                  </button>
                ))}
              </div>
            </div>

            <div className="spl-plans">
              {[
                { code: basic, name: 'Basic', pro: false },
                { code: pro, name: 'Pro', pro: true },
              ].map((p) => (
                <article key={p.code} className={p.pro ? 'spl-plan pro' : 'spl-plan'}>
                  <div className="spl-head">
                    <h2>
                      Spotlight <em>{p.name}</em>
                    </h2>
                    {p.pro && <span className="spl-tag">Önerilen</span>}
                  </div>
                  <p className="spl-price">
                    <b>{planPrice(p.code, interval).price}</b>
                    <span>/ {interval === 'mo' ? 'ay' : 'yıl'} · KDV hariç</span>
                  </p>
                  <ul>
                    {planFeatures(p.code).map((f) => (
                      <li key={f.text} className={f.highlight ? 'hi' : ''}>
                        <Check aria-hidden />
                        {f.text}
                      </li>
                    ))}
                  </ul>
                  <Link className={p.pro ? 'btn btn-primary' : 'btn btn-ghost'} href={`/signup?role=${role}`}>
                    Ücretsiz kayıt ol
                    {p.pro && <ArrowRight aria-hidden />}
                  </Link>
                </article>
              ))}
            </div>
            <p className="spl-note">Yıllık ödemede iki ay ücretsiz. Paket satın alma yakında açılıyor; kayıt ve temel kullanım ücretsiz.</p>
          </div>
        </section>
      </main>
      <PremiumFooter />
    </div>
  )
}
