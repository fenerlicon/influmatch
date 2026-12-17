'use client'

// 18 yaş onayı (panel kapısı /onboarding/age; kural lib/account/age-shared.ts, sunucu lib/account/age.ts). Doğum bilgisi saklanmaz;
// sınır yılda (bu yıl - 18) ay ve gün de sorulur (avukat T3.d).

import { useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowRight } from 'lucide-react'
import { Button, Card, CardBody, Field, Notice, Select } from '@/components/ui'
import { confirmAgeAction } from '@/app/onboarding/actions'
import { AGE_CONFIRM_LABEL, AGE_NOTE, birthYearOptions, checkAge, daysInMonth, needsBirthDay } from '@/lib/account/age-shared'

const MONTHS = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık']

export default function AgeForm() {
  const router = useRouter()
  const years = useMemo(() => birthYearOptions(), [])
  const [birthYear, setBirthYear] = useState('')
  const [birthMonth, setBirthMonth] = useState('')
  const [birthDay, setBirthDay] = useState('')
  const askDay = needsBirthDay(birthYear)
  const dayCount = askDay && birthMonth ? daysInMonth(Number(birthYear), Number(birthMonth)) : 31
  const [confirmed, setConfirmed] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const save = async () => {
    setError(null)
    const checked = checkAge({ birthYear, birthMonth, birthDay, confirmed })
    if ('error' in checked) return setError(checked.error)
    setSaving(true)
    const result = await confirmAgeAction({ birthYear, birthMonth: askDay ? birthMonth : undefined, birthDay: askDay ? birthDay : undefined, confirmed }).catch(() => ({ success: false as const, error: 'Bağlantı hatası.' }))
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
          {askDay && (
            <div className="grid grid-cols-2 gap-3">
              <Field label="Doğum ayı">
                {(props) => (
                  <Select {...props} required value={birthMonth} onChange={(e) => setBirthMonth(e.target.value)}>
                    <option value="">Seç</option>
                    {MONTHS.map((m, i) => (
                      <option key={m} value={i + 1}>
                        {m}
                      </option>
                    ))}
                  </Select>
                )}
              </Field>
              <Field label="Doğum günü">
                {(props) => (
                  <Select {...props} required value={birthDay} onChange={(e) => setBirthDay(e.target.value)}>
                    <option value="">Seç</option>
                    {Array.from({ length: dayCount }, (_, i) => i + 1).map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </Select>
                )}
              </Field>
            </div>
          )}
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
