'use client'

// Telefon numarası formu (Ayarlar; eski panel kapısı /onboarding/phone). İsteğe bağlı (avukat T3.a): boş kayıt numarayı siler.
// Yalnızca platform görür (lib/account/user-contact.ts). Pazarlama izni ayrı kanal kutularıyla sonra eklenecek.

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowRight } from 'lucide-react'
import { Button, Card, CardBody, Field, Input, Notice } from '@/components/ui'
import { savePhoneAction } from '@/app/onboarding/actions'
import { PHONE_FIELD_LABEL, PHONE_PURPOSE_NOTE, formatPhone, normalizeOptionalPhone } from '@/lib/account/phone-shared'

export default function PhoneForm({
  initialPhone = null,
  mode = 'gate',
}: {
  initialPhone?: string | null
  /** gate: kaydedince panele geçer; settings: yerinde kalır. */
  mode?: 'gate' | 'settings'
}) {
  const router = useRouter()
  const [phone, setPhone] = useState(formatPhone(initialPhone))
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<{ tone: 'danger' | 'success'; text: string } | null>(null)

  const save = async () => {
    setMessage(null)
    const checked = normalizeOptionalPhone(phone)
    if ('error' in checked) return setMessage({ tone: 'danger', text: checked.error })
    setSaving(true)
    const result = await savePhoneAction({ phone: checked.phone ?? '' }).catch(() => ({ success: false as const, error: 'Bağlantı hatası.' }))
    setSaving(false)
    if (!result.success) return setMessage({ tone: 'danger', text: result.error })
    if (mode === 'gate') {
      router.replace('/dashboard')
      router.refresh()
    } else {
      setPhone(formatPhone(checked.phone))
      setMessage({ tone: 'success', text: checked.phone ? 'Kaydedildi.' : 'Numara silindi.' })
    }
  }

  const body = (
    <form
      className="grid gap-4"
      onSubmit={(e) => {
        e.preventDefault()
        void save()
      }}
    >
      <Field label={PHONE_FIELD_LABEL} hint={PHONE_PURPOSE_NOTE}>
        {(props) => (
          <Input {...props} type="tel" inputMode="tel" autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="0532 123 45 67" />
        )}
      </Field>
      {message && <Notice tone={message.tone}>{message.text}</Notice>}
      <div className={mode === 'gate' ? 'flex justify-end border-t border-line pt-5' : ''}>
        <Button type="submit" variant="primary" size={mode === 'gate' ? 'lg' : 'sm'} loading={saving} rightIcon={mode === 'gate' ? <ArrowRight /> : undefined}>
          {mode === 'gate' ? 'Kaydet ve devam et' : 'Kaydet'}
        </Button>
      </div>
    </form>
  )

  return mode === 'gate' ? (
    <Card>
      <CardBody>{body}</CardBody>
    </Card>
  ) : (
    body
  )
}
