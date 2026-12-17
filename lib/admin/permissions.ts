// Admin yetki kataloğu (2026-12-17): yönetici (users.role = 'admin') hepsine sahiptir; çalışan (users.role = 'staff')
// yalnızca yöneticinin verdiği yetkilere. Kimlikler admin menüsündeki (components/shell/nav-config.ts ADMIN) madde
// kimlikleriyle aynıdır; menü bu listeye göre süzülür. İstemcide de kullanılabilir (sunucuya özel bir şey yok).
// Yeni bir admin bölümü eklenince buraya bir satır eklenir ve sayfa/işlem `requireAdminPermission` ile korunur.

export const ADMIN_PERMISSIONS = [
  { id: 'users', group: 'Kullanıcılar', label: 'Kullanıcılar', hint: 'Hesap onayı ve reddi, notlar, rozet, mavi tik, Spotlight, vergi levhası, e-posta doğrulama' },
  { id: 'users-delete', group: 'Kullanıcılar', label: 'Kullanıcı silme', hint: 'Hesabı kalıcı olarak silme (geri alınamaz)' },
  { id: 'users-contact', group: 'Kullanıcılar', label: 'Telefon numarası görme', hint: 'Her görüntüleme hassas erişim günlüğüne yazılır' },
  { id: 'sponsorship', group: 'Sponsorluk', label: 'Sponsorluk talepleri', hint: 'Görüşme talepleri, durum ve notlar, görüşme takvimi' },
  { id: 'support', group: 'Destek', label: 'Destek talepleri', hint: 'Talepleri yanıtlama ve kapatma' },
  { id: 'feedback', group: 'Destek', label: 'Geri bildirimler', hint: '' },
  { id: 'reports', group: 'Destek', label: 'Raporlanan mesajlar', hint: '' },
  { id: 'appeals', group: 'Destek', label: 'İtirazlar', hint: '' },
  { id: 'disputes', group: 'Destek', label: 'Anlaşmazlıklar', hint: 'Ödeme / teslim anlaşmazlıklarında karar' },
  { id: 'adverts', group: 'İçerik', label: 'İlanlar', hint: 'İlan ve başvuruları görme, ilan kaldırma' },
  { id: 'notify', group: 'İçerik', label: 'Bildirim gönder', hint: 'Kullanıcılara toplu bildirim' },
  { id: 'tasks', group: 'İçerik', label: 'Görevler', hint: 'Görev açma, kanıt onayı, ödüller' },
  { id: 'content-plan', group: 'İçerik', label: 'İçerik planı', hint: '' },
  { id: 'weekly-preview', group: 'İçerik', label: 'Haftalık özet önizleme', hint: '' },
  { id: 'limits', group: 'Sistem', label: 'Marka sınırları', hint: '' },
  { id: 'influcash', group: 'Sistem', label: 'Influcash', hint: '' },
  { id: 'billing', group: 'Sistem', label: 'Ödemeler', hint: 'Abonelikler, tahsilat, iade' },
  { id: 'api-keys', group: 'Sistem', label: 'API anahtarları', hint: '' },
  { id: 'manual-connect', group: 'Sistem', label: 'Manuel Instagram bağlama', hint: '' },
] as const

export type AdminPermission = (typeof ADMIN_PERMISSIONS)[number]['id']

const IDS = new Set<string>(ADMIN_PERMISSIONS.map((p) => p.id))

export function isAdminPermission(value: unknown): value is AdminPermission {
  return typeof value === 'string' && IDS.has(value)
}

/** Veritabanından gelen listeyi temizler: bilinmeyen ve tekrar eden kimlikler atılır. */
export function cleanPermissions(values: unknown): AdminPermission[] {
  if (!Array.isArray(values)) return []
  return Array.from(new Set(values.filter(isAdminPermission)))
}

export type AdminAccessSummary = {
  /** owner: users.role = 'admin' (bütün yetkiler + çalışan yönetimi); staff: çalışan. */
  kind: 'owner' | 'staff'
  permissions: AdminPermission[]
}

export function hasPermission(access: AdminAccessSummary | null | undefined, permission: AdminPermission): boolean {
  if (!access) return false
  return access.kind === 'owner' || access.permissions.includes(permission)
}
