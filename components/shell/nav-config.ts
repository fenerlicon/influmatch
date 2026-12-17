import {
  Bell, Briefcase, CalendarDays, Clapperboard, Coins, CreditCard, Gavel, Building2, Compass, Flag, Home, KeyRound, LifeBuoy, LineChart, Link2, Megaphone, MessageSquare,
  MessagesSquare, Scale, SlidersHorizontal, Target, Trophy, UserRound, Users, CalendarClock, UserCog, type LucideIcon,
} from 'lucide-react'

export type ShellRole = 'influencer' | 'brand' | 'admin'

export interface NavItem {
  id: string
  label: string
  href: string
  icon: LucideIcon
  /** Yalnızca tam eşleşmede etkin (ana sayfalar). */
  exact?: boolean
  /** Bu önekler de bu maddeyi etkin yapar (ör. favori listesi detayları). */
  alsoActive?: string[]
  /** Okunmamış mesaj rozeti. */
  unread?: boolean
  /** Sayı rozeti: AppShell `navCounts[countKey]` (ör. admin açık itiraz sayısı). */
  countKey?: string
}

export interface NavGroup {
  label?: string
  items: NavItem[]
}

// Menü (docs/REDESIGN.md). Teklifler + iş birlikleri "İşler"de (3. aşama); rozetler menüde değil, profil sayfalarından açılır.
// Eski teklif/iş birliği adresleri (yönlendirme ve iş detayı) İşler'i etkin gösterir.
const WORKS_ALIASES = ['/dashboard/collaborations', '/dashboard/offers', '/dashboard/brand/offers', '/dashboard/influencer/offers']
const INFLUENCER: NavGroup[] = [
  { items: [{ id: 'home', label: 'Ana Sayfa', href: '/dashboard/influencer', icon: Home, exact: true }] },
  {
    label: 'Çalış',
    items: [
      { id: 'works', label: 'İşler', href: '/dashboard/works', icon: Briefcase, alsoActive: WORKS_ALIASES },
      { id: 'messages', label: 'Mesajlar', href: '/dashboard/messages', icon: MessageSquare, unread: true },
    ],
  },
  {
    label: 'Fırsatlar',
    items: [
      { id: 'adverts', label: 'İlanlar', href: '/dashboard/influencer/advert', icon: Megaphone },
      { id: 'discover', label: 'Keşfet', href: '/dashboard/influencer/discover', icon: Compass },
    ],
  },
  {
    label: 'Ben',
    items: [
      { id: 'profile', label: 'Profilim', href: '/dashboard/influencer/profile', icon: UserRound, alsoActive: ['/dashboard/influencer/badges'] },
      { id: 'stats', label: 'İstatistikler', href: '/dashboard/influencer/stats', icon: LineChart },
      // Görevler (2026-10-18): tanıtım, davet ve ilk iş görevleri; ödül satış başlayınca.
      { id: 'tasks', label: 'Görevler', href: '/dashboard/tasks', icon: Trophy },
    ],
  },
]

const BRAND: NavGroup[] = [
  { items: [{ id: 'home', label: 'Ana Sayfa', href: '/dashboard/brand', icon: Home, exact: true }] },
  {
    label: 'Bul',
    items: [
      // Önerilenler ve Favoriler/Listeler Keşfet'in sekmeleri (docs/REDESIGN.md).
      {
        id: 'discover',
        label: 'Keşfet',
        href: '/dashboard/brand/discover',
        icon: Compass,
        alsoActive: ['/dashboard/brand/ai', '/dashboard/brand/favorites', '/dashboard/brand/inflist'],
      },
      { id: 'adverts', label: 'İlanlar', href: '/dashboard/brand/advert', icon: Megaphone },
    ],
  },
  {
    label: 'Çalış',
    items: [
      { id: 'works', label: 'İşler', href: '/dashboard/works', icon: Briefcase, alsoActive: WORKS_ALIASES },
      // Kampanyalar (3.19): brief, toplu davet ve kampanya panosu.
      { id: 'campaigns', label: 'Kampanyalar', href: '/dashboard/brand/campaigns', icon: Target },
      { id: 'messages', label: 'Mesajlar', href: '/dashboard/messages', icon: MessageSquare, unread: true },
    ],
  },
  {
    label: 'Marka',
    items: [
      { id: 'profile', label: 'Profilim', href: '/dashboard/brand/profile', icon: Building2, alsoActive: ['/dashboard/brand/badges'] },
      { id: 'tasks', label: 'Görevler', href: '/dashboard/tasks', icon: Trophy },
    ],
  },
]

const ADMIN: NavGroup[] = [
  { items: [{ id: 'admin', label: 'Kullanıcılar', href: '/admin', icon: Users, exact: true }] },
  // Influmatch Sponsorluk görüşme talepleri (2026-12-17).
  { label: 'Sponsorluk', items: [{ id: 'sponsorship', label: 'Görüşme Talepleri', href: '/admin/sponsorluk', icon: CalendarClock, countKey: 'sponsorship' }] },
  {
    label: 'Destek',
    items: [
      { id: 'support', label: 'Destek Talepleri', href: '/admin/support', icon: LifeBuoy },
      { id: 'feedback', label: 'Geri Bildirimler', href: '/admin/feedback', icon: MessagesSquare },
      { id: 'reports', label: 'Raporlanan Mesajlar', href: '/admin/messages', icon: Flag },
      { id: 'appeals', label: 'İtirazlar', href: '/admin/appeals', icon: Gavel, countKey: 'appeals' },
      // Güvenli iş birliği (2026-11-23): ödeme / teslim anlaşmazlıkları; sayı = incelemedeki (karar bekleyen) kayıtlar.
      { id: 'disputes', label: 'Anlaşmazlıklar', href: '/admin/disputes', icon: Scale, countKey: 'disputes' },
      { id: 'messages', label: 'Mesajlar', href: '/dashboard/messages', icon: MessageSquare, unread: true },
    ],
  },
  {
    label: 'İçerik',
    items: [
      { id: 'adverts', label: 'İlanlar', href: '/admin/adverts', icon: Megaphone },
      { id: 'notify', label: 'Bildirim Gönder', href: '/admin/notifications', icon: Bell },
      { id: 'tasks', label: 'Görevler', href: '/admin/tasks', icon: Trophy },
      { id: 'content-plan', label: 'İçerik Planı', href: '/admin/icerik-plani', icon: Clapperboard },
      { id: 'weekly-preview', label: 'Haftalık Özet Önizleme', href: '/admin/weekly-preview', icon: CalendarDays },
    ],
  },
  {
    label: 'Sistem',
    items: [
      { id: 'limits', label: 'Marka Sınırları', href: '/admin/limits', icon: SlidersHorizontal },
      // Influcash (2026-11-23): bayraklar, puan kuralları, katalog, kullanıcı hareketleri, elle düzeltme.
      { id: 'influcash', label: 'Influcash', href: '/admin/influcash', icon: Coins },
      // Ödemeler (2026-11-23): abonelikler, tahsilat, iade, satış bayrağı, 0₺ dönemi.
      { id: 'billing', label: 'Ödemeler', href: '/admin/billing', icon: CreditCard },
      { id: 'api-keys', label: 'API Anahtarları', href: '/admin/api-keys', icon: KeyRound },
      { id: 'manual-connect', label: 'Manuel Instagram Bağlama', href: '/admin/manual-connect', icon: Link2 },
      // Çalışan (mini yönetici) hesapları ve yetkileri (2026-12-17): yalnızca yönetici görür.
      { id: 'staff', label: 'Çalışanlar', href: '/admin/staff', icon: UserCog },
    ],
  },
]

export const NAV: Record<ShellRole, NavGroup[]> = { influencer: INFLUENCER, brand: BRAND, admin: ADMIN }

/**
 * Rolün menüsü; `allow` verilirse yalnızca kimliği listedeki maddeler kalır (çalışan hesabı, lib/admin/permissions.ts),
 * boşalan gruplar düşer. `allow` yoksa menü olduğu gibi.
 */
export function navFor(role: ShellRole, allow?: string[] | null): NavGroup[] {
  if (!allow) return NAV[role]
  const set = new Set(allow)
  return NAV[role].map((g) => ({ ...g, items: g.items.filter((i) => set.has(i.id)) })).filter((g) => g.items.length > 0)
}

/** Mobil alt sekme çubuğundaki maddeler (sonuncusu her zaman "Menü"). */
export const MOBILE_TABS: Record<ShellRole, string[]> = {
  influencer: ['home', 'works', 'adverts', 'messages'],
  brand: ['home', 'discover', 'works', 'messages'],
  admin: ['admin', 'sponsorship', 'support', 'messages'],
}

export const SETTINGS_HREF: Record<ShellRole, string | null> = {
  influencer: '/dashboard/influencer/settings',
  brand: '/dashboard/brand/settings',
  admin: null,
}

// Spotlight menüsü doğrudan rolün paket sayfasını açar (ara seçim sayfası yok).
export const SPOTLIGHT_HREF: Record<ShellRole, string | null> = {
  influencer: '/dashboard/spotlight/influencer',
  brand: '/dashboard/spotlight/brand',
  admin: null,
}

export function isNavActive(item: NavItem, pathname: string) {
  const match = (p: string) => pathname === p || pathname.startsWith(`${p}/`)
  if (item.exact) return pathname === item.href
  return match(item.href) || (item.alsoActive ?? []).some(match)
}

/** Üst çubuktaki başlık: etkin menü maddesi ya da bilinen sayfa. */
export function titleFor(role: ShellRole, pathname: string): string {
  for (const group of NAV[role]) {
    for (const item of group.items) if (isNavActive(item, pathname)) return item.label
  }
  if (pathname.startsWith('/profile/')) return 'Profil'
  if (pathname.includes('/settings')) return 'Ayarlar'
  if (pathname.startsWith('/dashboard/spotlight')) return 'Spotlight'
  if (pathname.startsWith('/dashboard/influcash')) return 'Influcash'
  if (pathname.startsWith('/dashboard/account-status')) return 'Hesap durumu'
  return 'Panel'
}
