'use client'

import { useMemo, useState, useTransition } from 'react'
import { toast } from 'sonner'
import { Mail, Plus, ShieldCheck, UserCog } from 'lucide-react'
import { createStaffAction, resendStaffAccessAction, updateStaffAction } from '@/app/admin/staff/actions'
import { ADMIN_PERMISSIONS, type AdminPermission } from '@/lib/admin/permissions'
import type { StaffRow } from '@/lib/admin/staff'
import { Avatar, Button, Card, Chip, EmptyState, Field, Input, Modal, Notice, PageHeader, Switch } from '@/components/ui'
import { cn } from '@/utils/cn'

// Çalışanlar (yalnızca yönetici): ekle, bölüm yetkilerini ver / al, pasife al, şifre bağlantısını yeniden gönder.
// Yetki kimlikleri lib/admin/permissions.ts; menü ve her sayfa / işlem bu listeye göre açılır.

const GROUPS = Array.from(new Set(ADMIN_PERMISSIONS.map((p) => p.group)))
const LABEL = new Map<string, string>(ADMIN_PERMISSIONS.map((p) => [p.id, p.label]))

function PermissionPicker({ value, onChange }: { value: AdminPermission[]; onChange: (next: AdminPermission[]) => void }) {
  const set = new Set(value)
  const toggle = (id: AdminPermission) => onChange(set.has(id) ? value.filter((v) => v !== id) : [...value, id])
  return (
    <div className="grid gap-4">
      {GROUPS.map((group) => {
        const items = ADMIN_PERMISSIONS.filter((p) => p.group === group)
        const all = items.every((p) => set.has(p.id))
        return (
          <div key={group}>
            <div className="mb-1.5 flex items-center justify-between">
              <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-ink-faint">{group}</span>
              <button
                type="button"
                className="text-[12px] text-ink-muted hover:text-ink"
                onClick={() => onChange(all ? value.filter((v) => !items.some((p) => p.id === v)) : Array.from(new Set([...value, ...items.map((p) => p.id)])))}
              >
                {all ? 'Hepsini kaldır' : 'Hepsini seç'}
              </button>
            </div>
            <div className="grid gap-1">
              {items.map((p) => (
                <label
                  key={p.id}
                  className={cn(
                    'flex cursor-pointer items-start gap-3 rounded-lg border px-3 py-2.5 transition-colors',
                    set.has(p.id) ? 'border-gold/60 bg-gold/[0.06]' : 'border-line hover:border-line-strong',
                  )}
                >
                  <input type="checkbox" className="mt-0.5 h-4 w-4 accent-gold" checked={set.has(p.id)} onChange={() => toggle(p.id)} />
                  <span className="grid gap-0.5">
                    <span className="text-[13.5px] text-ink">{p.label}</span>
                    {p.hint && <span className="text-[12px] text-ink-faint">{p.hint}</span>}
                  </span>
                </label>
              ))}
            </div>
          </div>
        )
      })}
    </div>
  )
}

export default function StaffPanel({ staff }: { staff: StaffRow[] }) {
  const [adding, setAdding] = useState(false)
  const [editing, setEditing] = useState<StaffRow | null>(null)
  const [pending, start] = useTransition()

  const [form, setForm] = useState({ name: '', email: '', title: '', permissions: [] as AdminPermission[] })
  const [editPerms, setEditPerms] = useState<AdminPermission[]>([])
  const [editTitle, setEditTitle] = useState('')

  const activeCount = useMemo(() => staff.filter((s) => s.active).length, [staff])

  const submitNew = () =>
    start(async () => {
      const res = await createStaffAction(form)
      if ('error' in res && res.error) return void toast.error(res.error)
      if ('success' in res) {
        toast.success(res.message)
        if (res.warning) toast.warning(res.warning)
        setAdding(false)
        setForm({ name: '', email: '', title: '', permissions: [] })
      }
    })

  const saveEdit = () =>
    start(async () => {
      if (!editing) return
      const res = await updateStaffAction(editing.userId, { permissions: editPerms, title: editTitle })
      if ('error' in res && res.error) return void toast.error(res.error)
      toast.success('Yetkiler kaydedildi.')
      setEditing(null)
    })

  const setActive = (row: StaffRow, active: boolean) =>
    start(async () => {
      const res = await updateStaffAction(row.userId, { active })
      if ('error' in res && res.error) return void toast.error(res.error)
      toast.success(active ? `${row.name} yeniden aktif.` : `${row.name} pasife alındı; panele giremez.`)
    })

  const resend = (row: StaffRow) =>
    start(async () => {
      const res = await resendStaffAccessAction(row.userId)
      if ('error' in res && res.error) return void toast.error(res.error)
      if ('message' in res) toast.success(res.message)
    })

  return (
    <div>
      <PageHeader
        title="Çalışanlar"
        description="Ekip arkadaşlarına kendi girişleriyle yönetim paneli aç. Her çalışan yalnızca senin verdiğin bölümleri görür ve yönetir."
        actions={
          <Button variant="primary" leftIcon={<Plus className="h-4 w-4" aria-hidden />} onClick={() => setAdding(true)}>
            Çalışan ekle
          </Button>
        }
      />

      {staff.length === 0 ? (
        <Card className="p-2">
          <EmptyState
            icon={UserCog}
            title="Henüz çalışan yok"
            description="Çalışan eklediğinde e-postasına şifre belirleme bağlantısı gider. Çalışan influmatch.net/admin adresinden kendi bilgileriyle girer."
            action={
              <Button variant="primary" onClick={() => setAdding(true)}>
                İlk çalışanı ekle
              </Button>
            }
          />
        </Card>
      ) : (
        <Card>
          <div className="flex items-center justify-between border-b border-line px-5 py-3 text-[12.5px] text-ink-muted">
            <span>{staff.length} çalışan · {activeCount} aktif</span>
          </div>
          <ul className="divide-y divide-line">
            {staff.map((row) => (
              <li key={row.userId} className="flex flex-col gap-3 px-5 py-4 md:flex-row md:items-center">
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <Avatar name={row.name} />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="truncate text-[14px] font-medium text-ink">{row.name}</span>
                      {row.title && <span className="text-[12.5px] text-ink-faint">· {row.title}</span>}
                      {!row.active && <Chip tone="warning">Pasif</Chip>}
                    </div>
                    <div className="truncate text-[12.5px] text-ink-faint">
                      {row.email}
                      {' · '}
                      {row.lastSignInAt ? `son giriş ${new Date(row.lastSignInAt).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' })}` : 'henüz giriş yapmadı'}
                    </div>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {row.permissions.length === 0 ? (
                        <span className="text-[12px] text-ink-faint">Yetki verilmedi</span>
                      ) : (
                        row.permissions.map((p) => (
                          <Chip key={p} tone="neutral">
                            {LABEL.get(p)}
                          </Chip>
                        ))
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex flex-none items-center gap-2">
                  <Button
                    size="sm"
                    leftIcon={<ShieldCheck className="h-4 w-4" aria-hidden />}
                    onClick={() => {
                      setEditing(row)
                      setEditPerms(row.permissions)
                      setEditTitle(row.title ?? '')
                    }}
                  >
                    Yetkiler
                  </Button>
                  <Button size="sm" variant="ghost" leftIcon={<Mail className="h-4 w-4" aria-hidden />} disabled={pending} onClick={() => resend(row)}>
                    Bağlantı gönder
                  </Button>
                  <Switch checked={row.active} disabled={pending} onChange={(v) => setActive(row, v)} label={row.active ? 'Aktif' : 'Pasif'} />
                </div>
              </li>
            ))}
          </ul>
        </Card>
      )}

      <Modal
        open={adding}
        onClose={() => setAdding(false)}
        dismissible={!pending}
        size="lg"
        title="Çalışan ekle"
        description="Çalışan kendi e-postası ve belirleyeceği şifreyle girer. Var olan bir influencer / marka hesabı çalışana dönüştürülmez."
        footer={
          <>
            <Button variant="ghost" onClick={() => setAdding(false)} disabled={pending}>
              Vazgeç
            </Button>
            <Button variant="primary" loading={pending} onClick={submitNew}>
              Ekle ve bağlantı gönder
            </Button>
          </>
        }
      >
        <div className="grid gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Ad soyad">{(p) => <Input {...p} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Ad Soyad" />}</Field>
            <Field label="Unvan" hint="İsteğe bağlı">
              {(p) => <Input {...p} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Ör. Sponsorluk sorumlusu" />}
            </Field>
          </div>
          <Field label="E-posta">
            {(p) => <Input {...p} type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="ad@influmatch.net" />}
          </Field>
          <div>
            <div className="mb-2 text-[12.5px] font-medium text-ink-muted">Hangi bölümleri yönetebilsin?</div>
            <PermissionPicker value={form.permissions} onChange={(permissions) => setForm({ ...form, permissions })} />
          </div>
        </div>
      </Modal>

      <Modal
        open={!!editing}
        onClose={() => setEditing(null)}
        dismissible={!pending}
        size="lg"
        title={editing ? `${editing.name} · yetkiler` : 'Yetkiler'}
        description="Değişiklik çalışanın bir sonraki sayfa açılışında geçerli olur."
        footer={
          <>
            <Button variant="ghost" onClick={() => setEditing(null)} disabled={pending}>
              Vazgeç
            </Button>
            <Button variant="primary" loading={pending} onClick={saveEdit}>
              Kaydet
            </Button>
          </>
        }
      >
        <div className="grid gap-4">
          <Field label="Unvan" hint="İsteğe bağlı">
            {(p) => <Input {...p} value={editTitle} onChange={(e) => setEditTitle(e.target.value)} />}
          </Field>
          {editPerms.includes('users-delete') && <Notice tone="warning">Kullanıcı silme geri alınamaz; bu yetkiyi yalnızca güvendiğin kişiye ver.</Notice>}
          <PermissionPicker value={editPerms} onChange={setEditPerms} />
        </div>
      </Modal>
    </div>
  )
}
