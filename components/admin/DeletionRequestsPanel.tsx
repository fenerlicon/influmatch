'use client'

import { useTransition } from 'react'
import { toast } from 'sonner'
import { Button, Card, CardBody, CardHeader, Chip } from '@/components/ui'
import { resolveDeletionRequest } from '@/app/admin/support/actions'
import type { DeletionRequestRow } from '@/lib/account/public-deletion-request'

const fmt = (v: string) => new Date(v).toLocaleDateString('tr-TR', { timeZone: 'Europe/Istanbul' })

/** Giriş yapmadan gelen hesap silme talepleri (14.8-S14). Admin e-postayla doğrular, hesabı Kullanıcılar'dan siler, burada kapatır. */
export default function DeletionRequestsPanel({ requests }: { requests: DeletionRequestRow[] }) {
  const [pending, start] = useTransition()
  if (!requests.length) return null
  const act = (id: string, status: 'done' | 'rejected') =>
    start(async () => {
      const r = await resolveDeletionRequest(id, status)
      if ('error' in r && r.error) toast.error(r.error)
      else toast.success('Talep kapatıldı.')
    })
  return (
    <Card className="mt-6">
      <CardHeader
        title="Hesap silme talepleri (giriş yapmadan)"
        description="Talebi hesaptaki e-posta adresinden doğrula, hesabı Kullanıcılar ekranından sil, sonra burada kapat. Yanıt süresi 30 gün."
      />
      <CardBody className="grid gap-2">
        {requests.map((r) => {
          const days = Math.ceil((new Date(r.due_at).getTime() - Date.now()) / 86_400_000)
          return (
            <div key={r.id} className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-line bg-surface-2 p-3 text-[13px]">
              <div className="grid gap-0.5">
                <p className="text-ink">
                  {r.email} {r.matched_user_id ? <Chip tone="info">Hesap eşleşti</Chip> : <Chip tone="neutral">Eşleşen hesap yok</Chip>}
                </p>
                {r.note && <p className="text-ink-muted">{r.note}</p>}
                <p className="text-xs text-ink-faint">
                  {fmt(r.created_at)}
                  {r.status === 'open' ? ` · ${days < 0 ? `süre ${-days} gün geçti` : `yanıt için ${days} gün`}` : ` · ${r.status === 'done' ? 'tamamlandı' : 'reddedildi'} ${r.handled_at ? fmt(r.handled_at) : ''}`}
                </p>
              </div>
              {r.status === 'open' && (
                <div className="flex gap-2">
                  <Button size="sm" variant="secondary" disabled={pending} onClick={() => act(r.id, 'done')}>Tamamlandı</Button>
                  <Button size="sm" variant="ghost" disabled={pending} onClick={() => act(r.id, 'rejected')}>Reddet</Button>
                </div>
              )}
            </div>
          )
        })}
      </CardBody>
    </Card>
  )
}
