'use client'

import { useMemo, useState, useTransition } from 'react'
import Link from 'next/link'
import { ArrowRight, Check, CheckCircle2 } from 'lucide-react'
import { submitMeetingRequest } from '@/app/sponsorluk/actions'
import { REQUESTER_TYPES, SERVICES, validateRequest, type DaySlots, type RequestInput } from '@/lib/sponsorship/shared'
import { SPONSORSHIP_EMAIL, SPONSORSHIP_MAILTO } from '@/components/landing/sponsorship'

// /sponsorluk görüşme formu (2026-12-17): kim, ne, ne zaman, iletişim. Boş saatler sunucudan gelir (lib/sponsorship);
// gönderimde seçilen saat sunucuda yeniden doğrulanır. Stiller components/landing/landing.css (.mf).

type Errors = Partial<Record<keyof RequestInput, string>>

export default function MeetingForm({ days }: { days: DaySlots[] }) {
  const [form, setForm] = useState<RequestInput>({
    requesterType: 'brand',
    service: '',
    company: '',
    contactName: '',
    email: '',
    phone: '',
    description: '',
    slotStart: '',
    privacyAck: false,
    website: '',
  })
  const [dayIdx, setDayIdx] = useState(0)
  const [errors, setErrors] = useState<Errors>({})
  const [serverError, setServerError] = useState<string | null>(null)
  const [done, setDone] = useState<string | null>(null)
  const [taken, setTaken] = useState<Set<string>>(new Set())
  const [pending, start] = useTransition()

  const set = <K extends keyof RequestInput>(k: K, v: RequestInput[K]) => {
    setForm((f) => ({ ...f, [k]: v }))
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }))
  }

  // Program / yayıncı seçilince "sponsor arıyorum" öne çıkar; marka için o seçenek gizlenir.
  const services = useMemo(
    () => SERVICES.filter((s) => (form.requesterType === 'program' ? s.id === 'find_sponsor' || s.id === 'other' : s.id !== 'find_sponsor')),
    [form.requesterType],
  )

  const day = days[dayIdx]

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    setServerError(null)
    const v = validateRequest(form)
    if (v) {
      setErrors(v)
      const first = Object.keys(v)[0]
      document.getElementById(`mf-${first}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      return
    }
    start(async () => {
      const res = await submitMeetingRequest(form)
      if (res.ok) {
        setDone(res.slotLabel)
        return
      }
      if (res.slotTaken) {
        setTaken((t) => new Set(t).add(form.slotStart))
        setForm((f) => ({ ...f, slotStart: '' }))
      }
      if (res.field) setErrors((er) => ({ ...er, [res.field as keyof RequestInput]: res.error }))
      setServerError(res.error)
    })
  }

  if (done !== null) {
    return (
      <div className="mf-done" role="status">
        <CheckCircle2 aria-hidden />
        <h3>Talebiniz alındı.</h3>
        <p>
          {done ? (
            <>
              Seçtiğiniz zaman: <b>{done}</b> (Türkiye saati).{' '}
            </>
          ) : null}
          Ekibimiz görüşmeyi teyit etmek için sizinle iletişime geçecek. Onay e-postası {form.email ? <b>{form.email}</b> : 'adresinize'} gönderildi.
        </p>
      </div>
    )
  }

  if (days.length === 0) {
    return (
      <div className="mf-done">
        <h3>Şu an boş görüşme saati yok.</h3>
        <p>
          Bize e-postayla yazın, uygun bir zaman ayarlayalım: <a href={SPONSORSHIP_MAILTO}>{SPONSORSHIP_EMAIL}</a>
        </p>
      </div>
    )
  }

  return (
    <form className="mf" onSubmit={submit} noValidate>
      {/* Bot tuzağı: ekran okuyucudan ve görünümden gizli */}
      <div aria-hidden="true" className="mf-hp">
        <label>
          Web sitesi
          <input tabIndex={-1} autoComplete="off" value={form.website} onChange={(e) => set('website', e.target.value)} />
        </label>
      </div>

      <fieldset className="mf-step" id="mf-requesterType">
        <legend>
          <span className="n">01</span>Ne istiyorsunuz?
        </legend>
        <div className="mf-seg" role="radiogroup">
          {REQUESTER_TYPES.map((t) => (
            <button
              key={t.id}
              type="button"
              role="radio"
              aria-checked={form.requesterType === t.id}
              className={form.requesterType === t.id ? 'on' : ''}
              onClick={() => {
                set('requesterType', t.id)
                set('service', '')
              }}
            >
              {t.label}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset className="mf-step" id="mf-service">
        <legend>
          <span className="n">02</span>Ne konuşalım?
        </legend>
        <div className="mf-options" role="radiogroup">
          {services.map((s) => (
            <button
              key={s.id}
              type="button"
              role="radio"
              aria-checked={form.service === s.id}
              className={form.service === s.id ? 'on' : ''}
              onClick={() => set('service', s.id)}
            >
              <span className="tick">{form.service === s.id && <Check aria-hidden />}</span>
              <span>
                <b>{s.label}</b>
                <small>{s.hint}</small>
              </span>
            </button>
          ))}
        </div>
        {errors.service && <p className="mf-err">{errors.service}</p>}
      </fieldset>

      <fieldset className="mf-step" id="mf-slotStart">
        <legend>
          <span className="n">03</span>Ne zaman görüşelim?
        </legend>
        <p className="mf-help">Size uygun günü ve saati seçin. Saatler Türkiye saatidir.</p>
        <div className="mf-days" role="tablist" aria-label="Gün">
          {days.map((d, i) => (
            <button key={d.date} type="button" role="tab" aria-selected={i === dayIdx} className={i === dayIdx ? 'on' : ''} onClick={() => setDayIdx(i)}>
              <small>{d.weekday}</small>
              <b>{d.label}</b>
            </button>
          ))}
        </div>
        <div className="mf-times" role="radiogroup" aria-label={`${day.label} ${day.weekday} saatleri`}>
          {day.slots
            .filter((s) => !taken.has(s.start))
            .map((s) => {
              const label = s.start.slice(11, 16)
              const on = form.slotStart === s.start
              return (
                <button key={s.start} type="button" role="radio" aria-checked={on} className={on ? 'on' : ''} onClick={() => set('slotStart', s.start)}>
                  {label}
                </button>
              )
            })}
        </div>
        {errors.slotStart && <p className="mf-err">{errors.slotStart}</p>}
      </fieldset>

      <fieldset className="mf-step">
        <legend>
          <span className="n">04</span>İletişim bilgileri
        </legend>
        <div className="mf-grid">
          <label className="mf-field" id="mf-company">
            <span>{form.requesterType === 'program' ? 'Program / kanal adı' : 'Firma adı'}</span>
            <input value={form.company} onChange={(e) => set('company', e.target.value)} autoComplete="organization" maxLength={120} />
            {errors.company && <em>{errors.company}</em>}
          </label>
          <label className="mf-field" id="mf-contactName">
            <span>Ad soyad</span>
            <input value={form.contactName} onChange={(e) => set('contactName', e.target.value)} autoComplete="name" maxLength={80} />
            {errors.contactName && <em>{errors.contactName}</em>}
          </label>
          <label className="mf-field" id="mf-email">
            <span>E-posta</span>
            <input type="email" value={form.email} onChange={(e) => set('email', e.target.value)} autoComplete="email" maxLength={160} />
            {errors.email && <em>{errors.email}</em>}
          </label>
          <label className="mf-field" id="mf-phone">
            <span>Telefon</span>
            <input type="tel" value={form.phone} onChange={(e) => set('phone', e.target.value)} autoComplete="tel" placeholder="05xx xxx xx xx" maxLength={24} />
            {errors.phone && <em>{errors.phone}</em>}
          </label>
          <label className="mf-field wide" id="mf-description">
            <span>Kısa açıklama</span>
            <textarea
              rows={4}
              value={form.description}
              onChange={(e) => set('description', e.target.value)}
              maxLength={1500}
              placeholder={form.requesterType === 'program' ? 'Programınız, izleyici kitleniz ve sponsorluk alanlarınız.' : 'Markanız, hedefiniz ve düşündüğünüz takvim.'}
            />
            {errors.description && <em>{errors.description}</em>}
          </label>
        </div>
      </fieldset>

      <label className="mf-consent" id="mf-privacyAck">
        <input type="checkbox" checked={form.privacyAck} onChange={(e) => set('privacyAck', e.target.checked)} />
        <span>
          <Link href="/legal?tab=privacy" target="_blank">
            Gizlilik Politikası
          </Link>
          &apos;nı okudum; iletişim bilgilerimin bu görüşme talebi için kullanılmasını onaylıyorum.
        </span>
      </label>
      {errors.privacyAck && <p className="mf-err">{errors.privacyAck}</p>}

      {serverError && !Object.values(errors).some(Boolean) && <p className="mf-err" role="alert">{serverError}</p>}

      <div className="mf-submit">
        <button type="submit" className="btn btn-primary" disabled={pending}>
          {pending ? 'Gönderiliyor…' : 'Görüşme talep et'}
          {!pending && <ArrowRight aria-hidden />}
        </button>
        <small>Talebiniz ekibimize ulaşır; görüşmeyi e-posta ya da telefonla teyit ederiz.</small>
      </div>
    </form>
  )
}
