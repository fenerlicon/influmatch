'use client'

import { DELETE_ACCOUNT_NOTICE } from '@/lib/account/account-deletion-notes'
import { useEffect, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { deleteAccount } from '@/app/dashboard/influencer/settings/actions'
import PasswordInput from '@/components/auth/PasswordInput'
import { Button, Field, Input, Modal, Notice } from '@/components/ui'
import type { DeletionPreview } from '@/lib/account/account-deletion-preview'

interface DeleteAccountModalProps {
  isOpen: boolean
  onClose: () => void
}

const CONFIRM_TEXT = 'SİL'

export default function DeleteAccountModal({ isOpen, onClose }: DeleteAccountModalProps) {
  const [confirmText, setConfirmText] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()
  const router = useRouter()
  const isConfirmed = confirmText === CONFIRM_TEXT
  // Silmeden önce iş birliği kayıtları ve açık anlaşmazlıklar (14.8-S13).
  const [preview, setPreview] = useState<DeletionPreview | null>(null)
  useEffect(() => {
    if (!isOpen || preview) return
    fetch('/api/account/deletion-preview', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((data: DeletionPreview | null) => setPreview(data ?? { collaborations: [], openDisputes: 0 }))
      .catch(() => setPreview({ collaborations: [], openDisputes: 0 }))
  }, [isOpen, preview])

  const close = () => {
    if (isPending) return
    setConfirmText('')
    setPassword('')
    setError(null)
    onClose()
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    if (!isConfirmed) {
      setError(`Onaylamak için "${CONFIRM_TEXT}" yazın`)
      return
    }
    if (!password) {
      setError('Şifrenizi girin')
      return
    }
    startTransition(async () => {
      const result = await deleteAccount(password)
      if (result.success) {
        if (result.redirect) {
          router.push(result.redirect)
          router.refresh()
        } else {
          router.push('/login')
        }
      } else {
        setError(result.error || 'Hesap silinemedi')
      }
    })
  }

  return (
    <Modal
      open={isOpen}
      onClose={close}
      dismissible={!isPending}
      size="sm"
      title="Hesabı sil"
      description="Bu işlem geri alınamaz."
      footer={
        <>
          <Button variant="ghost" size="sm" onClick={close} disabled={isPending} data-autofocus>Vazgeç</Button>
          <Button variant="danger" size="sm" type="submit" form="delete-account" loading={isPending} disabled={!isConfirmed || !password}>
            Hesabı sil
          </Button>
        </>
      }
    >
      <form id="delete-account" onSubmit={handleSubmit} className="grid gap-4">
        <p className="text-[13px] leading-relaxed text-ink-muted">{DELETE_ACCOUNT_NOTICE}</p>
        <p className="text-[13px] text-ink-muted">Aktif Spotlight üyeliğiniz varsa hesabınızla birlikte sona erer.</p>
        {preview && preview.openDisputes > 0 && (
          <Notice tone="danger">
            {preview.openDisputes} açık anlaşmazlığınız var. Hesabı silerseniz bu bildirimleri platform üzerinden takip edemezsiniz.
          </Notice>
        )}
        {preview && preview.collaborations.length > 0 && (
          <div className="grid gap-1.5">
            <p className="text-[13px] text-ink">Silmeden önce iş birliği kayıtlarınızı indirebilirsiniz:</p>
            <ul className="grid max-h-40 gap-1 overflow-y-auto text-[13px]">
              {preview.collaborations.map((c) => (
                <li key={c.id} className="flex items-center justify-between gap-2">
                  <span className="truncate text-ink-muted">
                    {c.title} <span className="text-ink-faint">· {c.status}</span>
                  </span>
                  <a href={`/api/collaborations/${c.id}/record?indir=1`} className="shrink-0 text-gold underline-offset-4 hover:underline">
                    Kaydı indir
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
        <Field label={`Onaylamak için "${CONFIRM_TEXT}" yazın`}>
          {(props) => (
            <Input {...props} value={confirmText} onChange={(e) => setConfirmText(e.target.value.toLocaleUpperCase('tr-TR'))} disabled={isPending} placeholder={CONFIRM_TEXT} autoComplete="off" />
          )}
        </Field>
        <Field label="Şifreniz">
          {(props) => (
            <PasswordInput {...props} value={password} onChange={(e) => setPassword(e.target.value)} disabled={isPending} placeholder="Mevcut şifreniz" autoComplete="current-password" />
          )}
        </Field>
        {error && <Notice tone="danger">{error}</Notice>}
      </form>
    </Modal>
  )
}
