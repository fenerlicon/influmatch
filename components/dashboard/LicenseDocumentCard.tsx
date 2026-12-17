'use client'

// İmzalı lisans belgesi (avukat S2, SYSTEM_MAP 14.9-N5). Markaya kullanım izni seçildiyse görünür; taraflardan biri PDF yükler.

import { useCallback, useEffect, useRef, useState } from 'react'
import { FileUp, FileText } from 'lucide-react'
import { toast } from 'sonner'
import { Button, Notice } from '@/components/ui'
import { createSupabaseBrowserClient } from '@/utils/supabase/client'
import { LICENSE_DOC_MISSING, LICENSE_DOC_OK, LICENSE_DOC_OUTDATED, type LicenseDocStatus } from '@/lib/collaborations/collaboration-workspace-shared'

async function call(collaborationId: string, body: Record<string, unknown>) {
  const res = await fetch(`/api/collaborations/${collaborationId}/license-document`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  return res.json().catch(() => ({ success: false, error: 'Bağlantı hatası.' }))
}

export default function LicenseDocumentCard({ collaborationId, agreementVersion }: { collaborationId: string; agreementVersion: number }) {
  const [status, setStatus] = useState<LicenseDocStatus | null>(null)
  const [busy, setBusy] = useState(false)
  const input = useRef<HTMLInputElement>(null)

  const load = useCallback(() => {
    call(collaborationId, { action: 'status' }).then((r) => r?.success && setStatus(r.status))
  }, [collaborationId])
  useEffect(load, [load, agreementVersion])

  if (!status?.required) return null

  const upload = async (file: File) => {
    if (file.type !== 'application/pdf') return toast.error('Yalnızca PDF yükleyebilirsiniz.')
    if (file.size > 10 * 1024 * 1024) return toast.error('Dosya en fazla 10 MB olabilir.')
    setBusy(true)
    const signed = await call(collaborationId, { action: 'upload-url' })
    if (!signed?.success) {
      setBusy(false)
      return toast.error(signed?.error || 'Yüklenemedi.')
    }
    const { error } = await createSupabaseBrowserClient().storage.from(signed.bucket).uploadToSignedUrl(signed.path, signed.token, file, { contentType: 'application/pdf' })
    const confirmed = error ? null : await call(collaborationId, { action: 'confirm', path: signed.path })
    setBusy(false)
    if (!confirmed?.success) return toast.error(confirmed?.error || 'Yüklenemedi.')
    setStatus(confirmed.status)
    toast.success('Lisans belgesi yüklendi.')
  }

  const view = async () => {
    const r = await call(collaborationId, { action: 'view' })
    if (r?.success) window.open(r.url, '_blank', 'noopener,noreferrer')
    else toast.error(r?.error || 'Açılamadı.')
  }

  const tone = status.current ? 'success' : 'warning'
  const text = status.current ? LICENSE_DOC_OK : status.uploadedAt ? LICENSE_DOC_OUTDATED : LICENSE_DOC_MISSING
  return (
    <div className="grid gap-2">
      <Notice tone={tone}>{text}</Notice>
      <div className="flex flex-wrap gap-2">
        <input
          ref={input}
          type="file"
          accept="application/pdf"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0]
            e.target.value = ''
            if (f) void upload(f)
          }}
        />
        <Button size="sm" loading={busy} leftIcon={<FileUp />} onClick={() => input.current?.click()}>
          {status.uploadedAt ? 'Yeni lisans belgesi yükle' : 'İmzalı lisans belgesi yükle'}
        </Button>
        {status.uploadedAt && (
          <Button size="sm" variant="ghost" leftIcon={<FileText />} onClick={view}>
            Belgeyi aç
          </Button>
        )}
      </div>
    </div>
  )
}
