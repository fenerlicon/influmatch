'use client'

import { useMemo, useState, useTransition } from 'react'
import { toast } from 'sonner'
import { CalendarClock, CalendarX, Mail, Phone, Trash2 } from 'lucide-react'
import {
  addSponsorshipBlock,
  removeSponsorshipBlock,
  saveSponsorshipSettings,
  updateSponsorshipRequest,
} from '@/app/admin/sponsorluk/actions'
import type { SponsorshipBlock, SponsorshipRequest } from '@/lib/sponsorship/server'
import { STATUSES, formatSlot, requesterLabel, serviceLabel, statusOf, type RequestStatus, type SponsorshipSettings } from '@/lib/sponsorship/shared'
import { Button, Card, Chip, EmptyState, Field, Input, Modal, Notice, PageHeader, Select, Switch, Tabs, Textarea, type ChipTone } from '@/components/ui'

// Görüşme talepleri (liste + ayrıntı penceresi) ve takvim ayarları (gün/saat, kapalı zamanlar).
// Veri ve kurallar: lib/sponsorship/*; işlemler app/admin/sponsorluk/actions.ts.

type Tab = 'upcoming' | 'new' | 'past' | 'settings'
const WEEKDAYS = [
  { id: 1, label: 'Pzt' },
  { id: 2, label: 'Sal' },
  { id: 3, label: 'Çar' },
  { id: 4, label: 'Per' },
  { id: 5, label: 'Cum' },
  { id: 6, label: 'Cmt' },
  { id: 7, label: 'Paz' },
]

export default function SponsorshipAdmin({
  requests,
  settings,
  blocks,
  team,
  openId,
}: {
  requests: SponsorshipRequest[]
  settings: SponsorshipSettings
  blocks: SponsorshipBlock[]
  team: { id: string; name: string }[]
  openId: string | null
}) {
  const [tab, setTab] = useState<Tab>('upcoming')
  const [selectedId, setSelectedId] = useState<string | null>(openId)
  const selected = requests.find((r) => r.id === selectedId) ?? null
  const now = Date.now()

  const groups = useMemo(() => {
    const open = (r: SponsorshipRequest) => r.status === 'new' || r.status === 'confirmed'
    return {
      upcoming: requests.filter((r) => open(r) && new Date(r.slotEnd).getTime() >= now),
      new: requests.filter((r) => r.status === 'new'),
      past: requests
        .filter((r) => !open(r) || new Date(r.slotEnd).getTime() < now)
        .sort((a, b) => b.slotStart.localeCompare(a.slotStart)),
    }
  }, [requests, now])

  const list = tab === 'settings' ? [] : groups[tab]

  return (
    <div>
      <PageHeader
        title="Görüşme Talepleri"
        description="Influmatch Sponsorluk formundan gelen görüşmeler. Saatler Türkiye saatidir; formda yalnızca boş saatler görünür."
      />
      <Tabs
        className="mb-5"
        value={tab}
        onSelect={(v) => setTab(v as Tab)}
        items={[
          { value: 'upcoming', label: 'Yaklaşan', count: groups.upcoming.length },
          { value: 'new', label: 'Yeni', count: groups.new.length },
          { value: 'past', label: 'Geçmiş ve kapanan' },
          { value: 'settings', label: 'Takvim ayarları' },
        ]}
      />

      {tab === 'settings' ? (
        <SettingsView settings={settings} blocks={blocks} />
      ) : list.length === 0 ? (
        <Card className="p-2">
          <EmptyState
            icon={CalendarClock}
            title={tab === 'new' ? 'Yeni talep yok' : tab === 'upcoming' ? 'Yaklaşan görüşme yok' : 'Kayıt yok'}
            description="Formdan talep gelince burada görünür; sana ve yetkili çalışanlara bildirim gider."
          />
        </Card>
      ) : (
        <Card>
          <ul className="divide-y divide-line">
            {list.map((r) => {
              const st = statusOf(r.status)
              return (
                <li key={r.id}>
                  <button type="button" onClick={() => setSelectedId(r.id)} className="flex w-full flex-col gap-2 px-5 py-4 text-left transition-colors hover:bg-surface-2 md:flex-row md:items-center md:gap-6">
                    <div className="w-[190px] flex-none">
                      <div className="text-[14px] font-medium text-ink">{formatSlot(r.slotStart)}</div>
                      <div className="text-[12px] text-ink-faint">{new Date(r.createdAt).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' })} tarihinde geldi</div>
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[14px] text-ink">
                        {r.company} <span className="text-ink-faint">· {r.contactName}</span>
                      </div>
                      <div className="truncate text-[12.5px] text-ink-muted">
                        {requesterLabel(r.requesterType)} · {serviceLabel(r.service)}
                      </div>
                    </div>
                    <Chip tone={st.tone as ChipTone}>{st.label}</Chip>
                  </button>
                </li>
              )
            })}
          </ul>
        </Card>
      )}

      {selected && <RequestModal key={selected.id} request={selected} team={team} onClose={() => setSelectedId(null)} />}
    </div>
  )
}

function RequestModal({ request, team, onClose }: { request: SponsorshipRequest; team: { id: string; name: string }[]; onClose: () => void }) {
  const [status, setStatus] = useState<RequestStatus>(request.status)
  const [notes, setNotes] = useState(request.adminNotes ?? '')
  const [assigned, setAssigned] = useState(request.assignedTo ?? '')
  const [pending, start] = useTransition()

  const save = () =>
    start(async () => {
      const res = await updateSponsorshipRequest(request.id, { status, adminNotes: notes, assignedTo: assigned || null })
      if ('error' in res && res.error) return void toast.error(res.error)
      toast.success('Talep güncellendi.')
      onClose()
    })

  return (
    <Modal
      open
      onClose={onClose}
      dismissible={!pending}
      size="lg"
      title={request.company}
      description={`${requesterLabel(request.requesterType)} · ${serviceLabel(request.service)}`}
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={pending}>
            Kapat
          </Button>
          <Button variant="primary" loading={pending} onClick={save}>
            Kaydet
          </Button>
        </>
      }
    >
      <div className="grid gap-5">
        <div className="grid gap-3 rounded-xl border border-line p-4 sm:grid-cols-2">
          <div>
            <div className="text-[11px] uppercase tracking-[0.14em] text-ink-faint">Görüşme</div>
            <div className="mt-1 text-[14px] text-ink">{formatSlot(request.slotStart)}</div>
          </div>
          <div>
            <div className="text-[11px] uppercase tracking-[0.14em] text-ink-faint">Kişi</div>
            <div className="mt-1 text-[14px] text-ink">{request.contactName}</div>
          </div>
          <a href={`mailto:${request.email}`} className="flex items-center gap-2 text-[13.5px] text-ink-muted hover:text-ink">
            <Mail className="h-4 w-4" aria-hidden />
            {request.email}
          </a>
          <a href={`tel:${request.phone}`} className="flex items-center gap-2 text-[13.5px] text-ink-muted hover:text-ink">
            <Phone className="h-4 w-4" aria-hidden />
            {request.phone}
          </a>
        </div>
        <div>
          <div className="mb-1.5 text-[12.5px] font-medium text-ink-muted">Açıklama</div>
          <p className="whitespace-pre-wrap text-[14px] leading-relaxed text-ink">{request.description}</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Durum">
            {(p) => (
              <Select {...p} value={status} onChange={(e) => setStatus(e.target.value as RequestStatus)}>
                {STATUSES.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </Select>
            )}
          </Field>
          <Field label="Sorumlu">
            {(p) => (
              <Select {...p} value={assigned} onChange={(e) => setAssigned(e.target.value)}>
                <option value="">Atanmadı</option>
                {team.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </Select>
            )}
          </Field>
        </div>
        <Field label="İç not" hint="Yalnızca ekip görür">
          {(p) => <Textarea {...p} rows={4} value={notes} onChange={(e) => setNotes(e.target.value)} maxLength={4000} />}
        </Field>
        {status === 'cancelled' && request.status !== 'cancelled' && <Notice tone="info">İptal edilen talebin saati formda yeniden boşa çıkar.</Notice>}
      </div>
    </Modal>
  )
}

function SettingsView({ settings, blocks }: { settings: SponsorshipSettings; blocks: SponsorshipBlock[] }) {
  const [s, setS] = useState(settings)
  const [pending, start] = useTransition()
  const [block, setBlock] = useState({ date: '', from: '', to: '', note: '' })

  const save = () =>
    start(async () => {
      const res = await saveSponsorshipSettings(s)
      if ('error' in res && res.error) return void toast.error(res.error)
      toast.success('Takvim ayarları kaydedildi.')
    })

  const add = () =>
    start(async () => {
      if (!block.date) return void toast.error('Tarih seçin.')
      const from = block.from || '00:00'
      const to = block.to || '23:59'
      const res = await addSponsorshipBlock({ start: `${block.date}T${from}:00+03:00`, end: `${block.date}T${to}:00+03:00`, note: block.note })
      if ('error' in res && res.error) return void toast.error(res.error)
      toast.success('Kapalı zaman eklendi.')
      setBlock({ date: '', from: '', to: '', note: '' })
    })

  const remove = (id: string) =>
    start(async () => {
      const res = await removeSponsorshipBlock(id)
      if ('error' in res && res.error) return void toast.error(res.error)
      toast.success('Kaldırıldı.')
    })

  return (
    <div className="grid gap-5 lg:grid-cols-[1.1fr_1fr]">
      <Card className="p-5">
        <div className="mb-4 flex items-center justify-between gap-4">
          <div>
            <div className="text-[15px] font-medium text-ink">Görüşme saatleri</div>
            <div className="text-[12.5px] text-ink-muted">Formda bu aralıktaki boş saatler gösterilir.</div>
          </div>
          <Switch checked={s.accepting} onChange={(v) => setS({ ...s, accepting: v })} label={s.accepting ? 'Talep alınıyor' : 'Talep alınmıyor'} />
        </div>
        <div className="mb-4">
          <div className="mb-1.5 text-[12.5px] font-medium text-ink-muted">Günler</div>
          <div className="flex flex-wrap gap-1.5">
            {WEEKDAYS.map((d) => {
              const on = s.weekdays.includes(d.id)
              return (
                <button
                  key={d.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setS({ ...s, weekdays: on ? s.weekdays.filter((x) => x !== d.id) : [...s.weekdays, d.id] })}
                  className={on ? 'rounded-lg border border-gold bg-gold/10 px-3 py-2 text-[13px] text-ink' : 'rounded-lg border border-line px-3 py-2 text-[13px] text-ink-muted hover:text-ink'}
                >
                  {d.label}
                </button>
              )
            })}
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Başlangıç">{(p) => <Input {...p} type="time" value={s.dayStart} onChange={(e) => setS({ ...s, dayStart: e.target.value })} />}</Field>
          <Field label="Bitiş">{(p) => <Input {...p} type="time" value={s.dayEnd} onChange={(e) => setS({ ...s, dayEnd: e.target.value })} />}</Field>
          <Field label="Görüşme süresi">
            {(p) => (
              <Select {...p} value={String(s.slotMinutes)} onChange={(e) => setS({ ...s, slotMinutes: Number(e.target.value) })}>
                {[15, 20, 30, 45, 60].map((m) => (
                  <option key={m} value={m}>
                    {m} dakika
                  </option>
                ))}
              </Select>
            )}
          </Field>
          <Field label="En erken" hint="Şu andan kaç saat sonrası seçilebilir">
            {(p) => <Input {...p} type="number" min={0} max={336} value={s.minNoticeHours} onChange={(e) => setS({ ...s, minNoticeHours: Number(e.target.value) })} />}
          </Field>
          <Field label="En geç" hint="Kaç gün ileriye kadar">
            {(p) => <Input {...p} type="number" min={1} max={90} value={s.horizonDays} onChange={(e) => setS({ ...s, horizonDays: Number(e.target.value) })} />}
          </Field>
        </div>
        <div className="mt-5 flex justify-end">
          <Button variant="primary" loading={pending} onClick={save}>
            Kaydet
          </Button>
        </div>
      </Card>

      <Card className="p-5">
        <div className="mb-1 text-[15px] font-medium text-ink">Kapalı zamanlar</div>
        <div className="mb-4 text-[12.5px] text-ink-muted">İzin, tatil ya da başka toplantı. Saat boş bırakılırsa bütün gün kapanır.</div>
        <div className="grid gap-3 sm:grid-cols-3">
          <Field label="Tarih">{(p) => <Input {...p} type="date" value={block.date} onChange={(e) => setBlock({ ...block, date: e.target.value })} />}</Field>
          <Field label="Başlangıç">{(p) => <Input {...p} type="time" value={block.from} onChange={(e) => setBlock({ ...block, from: e.target.value })} />}</Field>
          <Field label="Bitiş">{(p) => <Input {...p} type="time" value={block.to} onChange={(e) => setBlock({ ...block, to: e.target.value })} />}</Field>
        </div>
        <div className="mt-3 flex gap-2">
          <Input value={block.note} onChange={(e) => setBlock({ ...block, note: e.target.value })} placeholder="Not (isteğe bağlı)" aria-label="Not" />
          <Button onClick={add} disabled={pending}>
            Ekle
          </Button>
        </div>
        <ul className="mt-4 divide-y divide-line border-t border-line">
          {blocks.length === 0 && <li className="py-3 text-[13px] text-ink-faint">Kapalı zaman yok.</li>}
          {blocks.map((b) => (
            <li key={b.id} className="flex items-center gap-3 py-3">
              <CalendarX className="h-4 w-4 flex-none text-ink-faint" aria-hidden />
              <div className="min-w-0 flex-1 text-[13.5px]">
                <div className="text-ink">
                  {formatSlot(b.start)} – {formatSlot(b.end, false)}
                </div>
                {b.note && <div className="truncate text-[12px] text-ink-faint">{b.note}</div>}
              </div>
              <Button size="sm" variant="ghost" iconOnly aria-label="Kaldır" disabled={pending} onClick={() => remove(b.id)}>
                <Trash2 className="h-4 w-4" aria-hidden />
              </Button>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  )
}
