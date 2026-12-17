'use client'

// Bildirim-kaldırma kayıt defteri (avukat S4.2, SYSTEM_MAP 14.9-N8). Alanlar avukatın formuyla aynı;
// talep, inceleme, işlem ve yanıt saatleri aynı kayıtta tutulur. Kullanıcı şikâyetleri destekte "Hak İhlali Bildirimi" ile gelir.

import { useState, useTransition } from 'react'
import { toast } from 'sonner'
import { Button, Card, CardBody, CardHeader, Chip, Field, Input, Select, Textarea } from '@/components/ui'
import { saveTakedownRecord } from '@/app/admin/support/actions'
import {
  TAKEDOWN_ACTION_LABELS,
  TAKEDOWN_ACTIONS,
  TAKEDOWN_SOURCE_LABELS,
  TAKEDOWN_SOURCES,
  type TakedownInput,
  type TakedownRecord,
} from '@/lib/moderation/takedown-shared'

const fmt = (v: string | null | undefined) => (v ? new Date(v).toLocaleString('tr-TR', { timeZone: 'Europe/Istanbul' }) : '—')
const toLocalInput = (v: string | null | undefined) => {
  if (!v) return ''
  const d = new Date(v)
  return new Date(d.getTime() - d.getTimezoneOffset() * 60_000).toISOString().slice(0, 16)
}

const EMPTY: TakedownInput = {
  received_at: '',
  source: 'user',
  reference_no: '',
  content_ref: '',
  reason_and_deadline: '',
  identity_check: '',
  action: '',
  action_at: '',
  reply: '',
  preserved_scope: '',
  destroy_on: '',
  handler: '',
}

export default function TakedownRegisterPanel({ records }: { records: TakedownRecord[] }) {
  const [form, setForm] = useState<TakedownInput | null>(null)
  const [editId, setEditId] = useState<string | null>(null)
  const [pending, start] = useTransition()

  const set = (key: keyof TakedownInput) => (e: { target: { value: string } }) => setForm((f) => (f ? { ...f, [key]: e.target.value } : f))
  const open = (r?: TakedownRecord) => {
    setEditId(r?.id ?? null)
    setForm(
      r
        ? {
            ...EMPTY,
            ...Object.fromEntries(Object.entries(r).map(([k, v]) => [k, v ?? ''])),
            received_at: toLocalInput(r.received_at),
            action_at: toLocalInput(r.action_at),
            action: r.action ?? '',
          }
        : { ...EMPTY, received_at: toLocalInput(new Date().toISOString()) },
    )
  }
  const save = () =>
    start(async () => {
      if (!form) return
      const payload = {
        ...form,
        received_at: form.received_at ? new Date(form.received_at).toISOString() : '',
        action_at: form.action_at ? new Date(form.action_at).toISOString() : '',
      }
      const r = await saveTakedownRecord(payload, editId)
      if (!r.success) return void toast.error(r.error)
      toast.success('Kayıt kaydedildi.')
      setForm(null)
      setEditId(null)
    })

  return (
    <Card className="mt-6">
      <CardHeader
        title="Bildirim ve kaldırma kayıtları (5651)"
        description="Yetkili makam taleplerinde göndereni, yetkiyi, belgeyi, kapsamı ve süreyi doğrulayın; işlemi yalnız belirtilen içerik veya kayıt üzerinde uygulayın. Kullanıcı şikâyeti kendiliğinden bağlayıcı makam kararı değildir."
        action={
          !form && (
            <Button size="sm" onClick={() => open()}>
              Yeni kayıt
            </Button>
          )
        }
      />
      <CardBody className="grid gap-3">
        {form && (
          <form
            className="grid gap-3 rounded-lg border border-line p-3"
            onSubmit={(e) => {
              e.preventDefault()
              save()
            }}
          >
            <div className="grid gap-3 sm:grid-cols-3">
              <Field label="Geliş tarihi ve saati">{(p) => <Input {...p} type="datetime-local" required value={form.received_at} onChange={set('received_at')} />}</Field>
              <Field label="Kaynak">
                {(p) => (
                  <Select {...p} value={form.source} onChange={set('source')}>
                    {TAKEDOWN_SOURCES.map((s) => (
                      <option key={s} value={s}>
                        {TAKEDOWN_SOURCE_LABELS[s]}
                      </option>
                    ))}
                  </Select>
                )}
              </Field>
              <Field label="Belge veya başvuru no">{(p) => <Input {...p} value={form.reference_no ?? ''} onChange={set('reference_no')} />}</Field>
            </div>
            <Field label="İçeriğin kimliği veya bağlantısı">{(p) => <Input {...p} required value={form.content_ref} onChange={set('content_ref')} />}</Field>
            <Field label="Gerekçe ve uygulanacak süre">{(p) => <Textarea {...p} rows={2} required value={form.reason_and_deadline} onChange={set('reason_and_deadline')} />}</Field>
            <Field label="Kimlik ve yetki kontrolü (sonuç)">{(p) => <Input {...p} value={form.identity_check ?? ''} onChange={set('identity_check')} />}</Field>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="İşlem">
                {(p) => (
                  <Select {...p} value={form.action ?? ''} onChange={set('action')}>
                    <option value="">Henüz yok</option>
                    {TAKEDOWN_ACTIONS.map((a) => (
                      <option key={a} value={a}>
                        {TAKEDOWN_ACTION_LABELS[a]}
                      </option>
                    ))}
                  </Select>
                )}
              </Field>
              <Field label="İşlem tarihi ve saati">{(p) => <Input {...p} type="datetime-local" value={form.action_at ?? ''} onChange={set('action_at')} />}</Field>
            </div>
            <Field label="Muhataba yanıt (tarih ve kanal)">{(p) => <Input {...p} value={form.reply ?? ''} onChange={set('reply')} />}</Field>
            <div className="grid gap-3 sm:grid-cols-3">
              <Field label="Korunan kayıt (kapsam)">{(p) => <Input {...p} value={form.preserved_scope ?? ''} onChange={set('preserved_scope')} />}</Field>
              <Field label="İmha tarihi">{(p) => <Input {...p} type="date" value={form.destroy_on ?? ''} onChange={set('destroy_on')} />}</Field>
              <Field label="Sorumlu">{(p) => <Input {...p} value={form.handler ?? ''} onChange={set('handler')} />}</Field>
            </div>
            <div className="flex gap-2">
              <Button type="submit" size="sm" variant="primary" loading={pending}>
                Kaydet
              </Button>
              <Button type="button" size="sm" variant="ghost" onClick={() => setForm(null)} disabled={pending}>
                Vazgeç
              </Button>
            </div>
          </form>
        )}
        {!records.length && !form && <p className="text-[13px] text-ink-faint">Henüz kayıt yok.</p>}
        {records.map((r) => (
          <div key={r.id} className="flex flex-wrap items-start justify-between gap-2 border-b border-line pb-2 text-[13px] last:border-0">
            <div className="grid gap-0.5">
              <p className="text-ink">
                #{r.record_no} · {TAKEDOWN_SOURCE_LABELS[r.source]} · {fmt(r.received_at)}
              </p>
              <p className="break-all text-ink-muted">{r.content_ref}</p>
              <p className="text-ink-faint">{r.reason_and_deadline}</p>
            </div>
            <div className="flex items-center gap-2">
              <Chip tone={r.action ? 'success' : 'warning'}>{r.action ? TAKEDOWN_ACTION_LABELS[r.action] : 'İşlem bekliyor'}</Chip>
              <Button size="sm" variant="ghost" onClick={() => open(r)}>
                Düzenle
              </Button>
            </div>
          </div>
        ))}
      </CardBody>
    </Card>
  )
}
