'use client'

import { useSearchParams } from 'next/navigation'
import { Suspense, useState, useEffect } from 'react'
import LandingHeader from '@/components/landing/LandingHeader'
import LandingFooter from '@/components/landing/LandingFooter'
import { Card, Eyebrow, Tabs } from '@/components/ui'
import PrivacyText from './texts/PrivacyText'
import TermsText from './texts/TermsText'
import CollabTermsText from './texts/CollabTermsText'

const tabs = [
  // Aydınlatma, Kullanıcı Sözleşmesi ve İş Birliği Koşulları: avukat metni (2026-12-07), app/legal/texts/.
  { key: 'privacy', label: 'KVKK Aydınlatma Metni' },
  { key: 'terms', label: 'Kullanıcı Sözleşmesi' },
  { key: 'collab-terms', label: 'İş Birliği ve Takas Koşulları' },
  { key: 'cookies', label: 'Çerez Politikası' },
  // Ödeme (2026-11-23): metinler AVUKATTAN gelecek; şimdilik yalnızca boş yer tutucu (Claude yasal metin yazmaz, CLAUDE.md).
  // Satış bayrağı (payments_enabled) bu metinler yerleşmeden açılmamalı (docs/PAYMENTS.md).
  { key: 'distance-sales', label: 'Mesafeli Satış Sözleşmesi' },
  { key: 'pre-information', label: 'Ön Bilgilendirme Formu' },
  { key: 'subscription-terms', label: 'Abonelik ve İptal Koşulları' },
] as const

/** Avukat metni gelene kadar gösterilen boş yer tutucu (içerik yazılmaz). */
function PendingLegalText({ title }: { title: string }) {
  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-semibold text-ink">{title}</h2>
      <p className="border-l-2 border-gold pl-4 text-sm italic text-ink-faint">Avukat metni bekleniyor.</p>
    </div>
  )
}

type TabKey = (typeof tabs)[number]['key']

function LegalPageContent() {
  const searchParams = useSearchParams()
  const tabParam = searchParams.get('tab') as TabKey | null
  const [activeTab, setActiveTab] = useState<TabKey>(tabParam && tabs.some((t) => t.key === tabParam) ? tabParam : 'privacy')

  useEffect(() => {
    if (tabParam && tabs.some((t) => t.key === tabParam)) {
      setActiveTab(tabParam)
    }
  }, [tabParam])

  // #teslimat, #saklama gibi bağlantılar: içerik çizildikten sonra ilgili başlığa kaydır.
  useEffect(() => {
    const id = typeof window !== 'undefined' ? window.location.hash.slice(1) : ''
    if (!id) return
    const t = window.setTimeout(() => document.getElementById(id)?.scrollIntoView({ block: 'start' }), 50)
    return () => window.clearTimeout(t)
  }, [activeTab])

  const getContent = (tab: TabKey) => {
    switch (tab) {
      case 'privacy':
        return <PrivacyText />
      case 'terms':
        return <TermsText />
      case 'collab-terms':
        return <CollabTermsText />
      case 'cookies':
        return (
          <div className="space-y-8">
            <h2 className="text-2xl font-semibold text-ink">Çerez Politikası</h2>
            <div className="space-y-6 text-ink-muted">
              <p>
                Influmatch olarak, web sitemizdeki deneyiminizi kişiselleştirmek ve geliştirmek amacıyla çerezler (cookies) kullanmaktayız.
              </p>

              <div>
                <h3 className="text-lg font-bold text-ink mb-2">1. Çerez Nedir?</h3>
                <p>Tarayıcınız aracılığıyla cihazınıza kaydedilen ve siteyi tekrar ziyaret ettiğinizde sizi hatırlamamıza yarayan küçük veri dosyalarıdır.</p>
              </div>

              <div>
                <h3 className="text-lg font-bold text-ink mb-2">2. Hangi Çerezleri Kullanıyoruz?</h3>
                <ul className="list-disc pl-6 space-y-1 marker:text-gold">
                  <li><strong>Zorunlu Çerezler:</strong> Oturum açma, güvenli form gönderme gibi temel işlevler için gereklidir. Kapatılamaz.</li>
                  <li><strong>Analitik Çerezler:</strong> Ziyaretçi sayıları, en çok gezilen sayfalar gibi istatistikleri tutar (Google Analytics vb.).</li>
                  <li><strong>Pazarlama Çerezleri:</strong> İlgi alanlarınıza uygun reklamlar göstermek için kullanılır.</li>
                </ul>
              </div>

              <div>
                <h3 className="text-lg font-bold text-ink mb-2">3. Çerez Yönetimi</h3>
                <p>
                  Tarayıcınızın ayarlarından çerezleri dilediğiniz zaman silebilir veya engelleyebilirsiniz. Ancak, zorunlu çerezlerin engellenmesi sitenin çalışmasını bozabilir.
                </p>
              </div>
            </div>
          </div>
        )
      case 'distance-sales':
        return <PendingLegalText title="Mesafeli Satış Sözleşmesi" />
      case 'pre-information':
        return <PendingLegalText title="Ön Bilgilendirme Formu" />
      case 'subscription-terms':
        return <PendingLegalText title="Abonelik, Otomatik Yenileme ve İptal Koşulları" />
      default:
        return null
    }
  }

  return (
    <div className="min-h-screen bg-background text-ink">
      <LandingHeader />
      <main className="mx-auto max-w-[860px] px-4 py-10 sm:px-6 md:py-14">
        <Eyebrow>Hukuki metinler</Eyebrow>
        <h1 className="mb-2 mt-3 font-display text-[36px] font-normal leading-[1.1] md:text-[44px]">Yasal bilgiler</h1>
        <p className="mb-6 text-ink-muted">Platform kullanımına ilişkin sözleşme ve politikalar.</p>
        <Tabs
          className="mb-6"
          label="Yasal metin"
          value={activeTab}
          onSelect={(value) => setActiveTab(value as TabKey)}
          items={tabs.map((tab) => ({ value: tab.key, label: tab.label }))}
        />
        <Card padded className="p-6 text-[14.5px] leading-relaxed md:p-8">{getContent(activeTab)}</Card>
      </main>
      <LandingFooter />
    </div>
  )
}

export default function LegalPage() {
  return (
    <Suspense fallback={null}>
      <LegalPageContent />
    </Suspense>
  )
}
