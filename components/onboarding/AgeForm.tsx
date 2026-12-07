'use client'

// 18 yaş onayı (panel kapısı /onboarding/age; kural lib/age-shared.ts, sunucu lib/age.ts). Doğum yılı saklanmaz.

import { useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowRight } from 'lucide-react'
import { Button, Card, CardBody, Field, Notice, Select } from '@/components/ui'
import { confirmAgeAction } from '@/app/onboarding/actions'
import { AGE_CONFIRM_LABEL, AGE_NOTE, birthYearOptions, checkAge } from '@/lib/age-shared'

export default function AgeForm() {
  const router = useRouter()
  const years = useMemo(() => birthYearOptions(), [])
  const [birthYear, setBirthYear] = useState('')
  const [confirmed, setConfirmed] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const save = async () => {
    setError(null)
    const checked = checkAge({ birthYear, confirmed })
    if ('error' in checked) return setError(checked.error)
    setSaving(true)
    const result = await confirmAgeAction({ birthYear, confirmed }).catch(() => ({ success: false as const, error: 'Bağlantı hatası.' }))
    setSaving(false)
    if (!result.success) return setError(result.error)
    router.replace('/dashboard')
    router.refresh()
  }

  return (
    <Card>
      <CardBody>
        <form
          className="grid gap-4"
          onSubmit={(e) => {
            e.preventDefault()
            void save()
          }}
        >
          <Field label="Doğum yılı" hint={AGE_NOTE}>
            {(props) => (
              <Select {...props} required value={birthYear} onChange={(e) => setBirthYear(e.target.value)}>
                <option value="">Seç</option>
                {/* Listede 18 yaşından küçüklerin yılı yok; en yeni yıl için de beyan istenir. */}
                {years.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
                <option value={new Date().getFullYear() - 17}>{new Date().getFullYear() - 17} veya sonrası</option>
              </Select>
            )}
          </Field>
          <label className="flex cursor-pointer items-start gap-2.5 text-[13px] text-ink-muted">
            <input type="checkbox" checked={confirmed} onChange={(e) => setConfirmed(e.target.checked)} className="mt-0.5 h-4 w-4 flex-none accent-gold" required />
            <span>{AGE_CONFIRM_LABEL}</span>
          </label>
          {error && <Notice tone="danger">{error}</Notice>}
          <div className="flex justify-end border-t border-line pt-5">
            <Button type="submit" variant="primary" size="lg" loading={saving} rightIcon={<ArrowRight />}>
              Onayla ve devam et
            </Button>
          </div>
        </form>
      </CardBody>
    </Card>
  )
}
