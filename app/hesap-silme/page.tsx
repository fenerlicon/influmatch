import type { Metadata } from 'next'
import Link from 'next/link'
import LandingHeader from '@/components/landing/LandingHeader'
import { Card, CardBody, Eyebrow } from '@/components/ui'
import DeletionRequestForm from './DeletionRequestForm'
import { DELETION_INFO_URL, PUBLIC_DELETION_LINK_TEXT, PUBLIC_DELETION_NOTICE } from '@/lib/account/account-deletion-notes'

export const metadata: Metadata = {
  title: 'Hesap silme talebi · Influmatch',
  description: 'Influmatch hesabını ve verilerini silmek için talep gönder.',
}

// Giriş yapmadan hesap silme (14.8-S14; Google Play hesap silme bağlantısı). Giriş yapabilen kullanıcı hesabını
// Ayarlar'dan hemen silebilir; bu sayfa uygulamaya erişemeyenler içindir.
export default function AccountDeletionRequestPage() {
  return (
    <div className="min-h-screen bg-background text-ink">
      <LandingHeader />
      <main className="mx-auto max-w-[640px] px-4 py-10 sm:px-6 md:py-14">
        <Eyebrow>Hesap silme</Eyebrow>
        <h1 className="mb-2 mt-3 font-display text-[36px] font-normal leading-[1.1]">Influmatch hesabını sil</h1>
        <div className="mb-6 grid gap-2 text-ink-muted">
          <p>
            Giriş yapabiliyorsan hesabını hemen silebilirsin: web&apos;de <Link href="/login" className="text-gold underline-offset-4 hover:underline">giriş yap</Link>,
            Ayarlar → Hesabı sil; mobil uygulamada Ayarlar → Hesabı sil.
          </p>
          <p>
            {PUBLIC_DELETION_NOTICE}{' '}
            <Link href={DELETION_INFO_URL} className="text-gold underline-offset-4 hover:underline">
              {PUBLIC_DELETION_LINK_TEXT}
            </Link>
            ’ne bakın.
          </p>
        </div>
        <Card>
          <CardBody>
            <DeletionRequestForm />
          </CardBody>
        </Card>
      </main>
    </div>
  )
}
