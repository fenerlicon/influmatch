'use client'

import { useState, useTransition } from 'react'
import { Button, Field, Input, Notice, Textarea } from '@/components/ui'
import { requestAccountDeletion } from './actions'

export default function DeletionRequestForm() {
  const [email, setEmail] = useState('')
  const [note, setNote] = useState('')
  const [result, setResult] = useState<{ ok: boolean; text: string } | null>(null)
  const [pending, start] = useTransition()

  if (result?.ok) return <Notice tone="success">{result.text}</Notice>

  return (
    <form
      className="grid gap-4"
      onSubmit={(e) => {
        e.preventDefault()
        setResult(null)
        start(async () => {
          const r = await requestAccountDeletion(email, note).catch(() => ({ success: false as const, error: 'Bağlantı hatası. Lütfen tekrar dene.' }))
          setResult(r.success ? { ok: true, text: r.message } : { ok: false, text: r.error })
        })
      }}
    >
      <Field label="Hesabındaki e-posta adresi">
        {(p) => <Input {...p} type="email" required autoComplete="email" maxLength={254} value={email} onChange={(e) => setEmail(e.target.value)} />}
      </Field>
      <Field label="Not" hint="İsteğe bağlı">
        {(p) => <Textarea {...p} rows={3} maxLength={500} value={note} onChange={(e) => setNote(e.target.value)} />}
      </Field>
      {result && !result.ok && <Notice tone="danger">{result.text}</Notice>}
      <div className="flex justify-end">
        <Button type="submit" variant="danger" loading={pending}>
          Silme talebi gönder
        </Button>
      </div>
    </form>
  )
}
