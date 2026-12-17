import { needsPhone } from '@/lib/account/user-contact'
import { needsAgeConfirmation } from '@/lib/account/age'
import type { ReactNode } from 'react'
import { redirect } from 'next/navigation'
import AppShell from '@/components/shell/AppShell'
import ShellNotices, { type ShellNotice } from '@/components/shell/ShellNotices'
import { SHELL_USER_COLUMNS, buildShellUser } from '@/lib/account/shell-user'
import { createSupabaseServerClient } from '@/utils/supabase/server'

import RejectedScreen from '@/components/dashboard/RejectedScreen'
import AdminNoticeDialog from '@/components/shell/AdminNoticeDialog'
import { ADMIN_NOTICE_PARAM, type AdminNotice } from '@/lib/moderation/admin-notices-shared'
import { buttonClasses } from '@/components/ui'
import { createSupabaseAdminClient } from '@/utils/supabase/admin'
import { loadLatestDecision } from '@/lib/moderation/moderation'
import CommitmentDialog from '@/components/trust/CommitmentDialog'
import { getCommitmentStatus } from '@/lib/collaborations/collaboration-trust'
import { holdNoticeFor } from '@/lib/collaborations/collaboration-disputes'
import DailyLoginPing from '@/components/influcash/DailyLoginPing'
import { influcashChip } from '@/lib/influcash/influcash'
import { completionDeadline, formatDeadline, hasSocialLink, missingForApproval } from '@/lib/account/incomplete-profiles-shared'

const PROFILE_SELECT = `${SHELL_USER_COLUMNS}, verification_status, social_links, bio, category, city, created_at`

function ProfileLoadError() {
  return (
    <div className="grid min-h-screen place-items-center bg-background p-4">
      <div className="w-full max-w-md rounded-2xl border border-line bg-surface-1 p-7 text-center">
        <h1 className="font-display text-[24px] leading-tight text-ink">Profil yüklenemedi</h1>
        <p className="mt-2 text-[13.5px] text-ink-muted">Hesap bilgilerine şu anda ulaşamıyoruz. Birkaç saniye sonra tekrar dene.</p>
        <a href="/dashboard" className={buttonClasses({ variant: 'primary', className: 'mt-5' })}>
          Tekrar dene
        </a>
      </div>
    </div>
  )
}

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const supabase = createSupabaseServerClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Check email confirmation status
  const isEmailConfirmed = !!user.email_confirmed_at

  // Check verification status and profile completeness
  const { data: existingProfile, error: profileError } = await supabase
    .from('users')
    .select(PROFILE_SELECT)
    .eq('id', user.id)
    .maybeSingle()

  // Sorgu hatası "profil yok" demek değildir: bu durumda satır açmaya ya da onboarding'e
  // göndermeye çalışmak, geçici bir veritabanı hatasında dashboard ↔ onboarding döngüsü yaratıyordu.
  if (profileError) {
    console.error('[DashboardLayout] Profile query error:', profileError)
    return <ProfileLoadError />
  }

  let userProfile = existingProfile

  // If user profile doesn't exist in public.users
  if (!userProfile) {
    // Try to create a basic profile first (in case trigger didn't run)
    const { error: insertError } = await supabase
      .from('users')
      .insert({
        id: user.id,
        email: user.email || '',
        role: user.user_metadata?.role === 'brand' ? 'brand' : 'influencer',
        full_name: user.user_metadata?.full_name || null,
        username: user.user_metadata?.username || null,
      })

    // Çakışma: satır bu arada (ör. tetikleyiciyle) oluşmuş olabilir; bir kez daha okunur.
    if (insertError && insertError.code !== '23505') {
      console.error('[DashboardLayout] Profile insert error:', insertError)
      return <ProfileLoadError />
    }

    const { data: createdProfile, error: refetchError } = await supabase
      .from('users')
      .select(PROFILE_SELECT)
      .eq('id', user.id)
      .maybeSingle()

    if (refetchError || !createdProfile) {
      console.error('[DashboardLayout] Profile refetch error:', refetchError ?? 'profile still missing')
      return <ProfileLoadError />
    }
    userProfile = createdProfile
  }

  const finalUserProfile = userProfile

  // Çalışan hesabı (2026-12-17) kullanıcı paneline girmez; yalnızca /admin altında, verilen yetkilerle çalışır.
  if (finalUserProfile.role === 'staff') redirect('/admin')

  const verificationStatus = finalUserProfile.verification_status ?? 'pending'
  const socialLinks = (finalUserProfile.social_links as Record<string, string | null> | null) ?? {}

  // Check if account is rejected/banned
  if (verificationStatus === 'rejected') {
    // Ret nedeni + itiraz (2026-10-26). Kararlar istemcilere kapalı; yalnızca kendi kararı sunucuda okunur. Tablo yoksa eski ekran.
    const { decision } = await loadLatestDecision(createSupabaseAdminClient(), user.id, 'account')
    return <RejectedScreen decision={decision?.current ? decision : null} />
  }

  // Profil tamam mı (username + full_name)? Değilse onboarding. Ret kontrolünden sonra: reddedilen hesap (ör. eksik profilin
  // otomatik reddi, lib/account/incomplete-profiles.ts) onboarding'e değil ret ekranına (neden + itiraz) gider.
  if (!finalUserProfile.username || !finalUserProfile.full_name) {
    redirect('/onboarding')
  }

  // Influencer / UGC hesapları Instagram veya TikTok hesaplarından en az birini
  // doğrulamadan panele giremez (yeni ve mevcut kullanıcılar için aynı kural).
  // Admin duyuruları (ör. kaldırılan ilan, lib/moderation/admin-notices-shared.ts) aynı anda okunur: ek bekleme yok.
  // Güvenli iş birliği (2026-11-23): hesap kısıtı ve marka taahhüdü (tablolar yoksa ikisi de boş döner).
  const trustAdmin = createSupabaseAdminClient()
  const [verifiedAccountResult, adminNoticeResult, hold, commitment, influcashBalance] = await Promise.all([
    finalUserProfile.role === 'influencer'
      ? supabase
          .from('social_accounts')
          .select('id')
          .eq('user_id', user.id)
          .in('platform', ['instagram', 'tiktok'])
          .eq('is_verified', true)
          .limit(1)
          .maybeSingle()
      : Promise.resolve({ data: { id: 'not-required' } }),
    supabase
      .from('notifications')
      .select('id, title, message, created_at')
      .eq('user_id', user.id)
      .eq('is_read', false)
      .like('link', `%${ADMIN_NOTICE_PARAM}=%`)
      .order('created_at', { ascending: true })
      .limit(5),
    holdNoticeFor(user.id, trustAdmin).catch(() => null),
    finalUserProfile.role === 'brand' && verificationStatus === 'verified' ? getCommitmentStatus(user.id, trustAdmin).catch(() => null) : Promise.resolve(null),
    // Influcash bakiyesi (2026-11-23): özellik kapalıysa null (bağlantı ve günlük giriş ödülü yok).
    finalUserProfile.role === 'influencer' || finalUserProfile.role === 'brand' ? influcashChip(user.id).catch(() => null) : Promise.resolve(null),
  ])
  if (finalUserProfile.role === 'influencer' && !verifiedAccountResult.data) {
    redirect('/onboarding/verify')
  }
  // Zorunlu telefon (2026-11-24): numarası olmayan influencer / UGC / marka bir kez numara sayfasına gider (lib/account/user-contact.ts).
  if (await needsPhone(user.id, finalUserProfile.role, trustAdmin)) {
    redirect('/onboarding/phone')
  }
  // 18 yaş onayı (2026-12-07): yeni ve mevcut influencer / UGC / marka bir kez (lib/account/age.ts).
  if (await needsAgeConfirmation(user.id, finalUserProfile.role, trustAdmin)) {
    redirect('/onboarding/age')
  }
  const adminNotices = (adminNoticeResult.data ?? []) as AdminNotice[]

  // Rol her zaman DB'den: user_metadata.role kullanıcı tarafından değiştirilebilir.
  const shellUser = buildShellUser(user, finalUserProfile)

  // Tek bildirim alanı; sıra = önem. (Eski dört bant: e-posta, sosyal hesap, onay bekleniyor, MVP — MVP notu kenar çubuğunda.)
  const notices: ShellNotice[] = []
  if (hold) notices.push({ kind: 'account_hold', hold: hold.kind, reason: hold.reason })
  if (!user.email_confirmed_at) notices.push({ kind: 'email_unconfirmed', email: user.email ?? '' })
  if (verificationStatus === 'pending') {
    const profileHref = shellUser.role === 'brand' ? '/dashboard/brand/profile' : '/dashboard/influencer/profile'
    // Eksik profil kayıttan 14 gün sonra otomatik reddedilir (lib/account/incomplete-profiles.ts); bantta eksikler ve son tarih yazar.
    // Influencer panele ancak sosyal hesabını doğruladıktan sonra girer: sosyal hesap şartı onda sağlanmış sayılır.
    const missing =
      finalUserProfile.role === 'influencer' || finalUserProfile.role === 'brand'
        ? missingForApproval({ avatar_url: finalUserProfile.avatar_url, social_links: socialLinks, hasSocialAccount: finalUserProfile.role === 'influencer' })
        : []
    if (missing.length > 0) {
      notices.push({ kind: 'profile_deadline', profileHref, missing, deadline: formatDeadline(completionDeadline(finalUserProfile.created_at as string)) })
    } else if (!hasSocialLink(socialLinks)) {
      notices.push({ kind: 'social_missing', profileHref })
    }
    notices.push({ kind: 'verification_pending' })
  }

  return (
    <AppShell user={shellUser} notices={<ShellNotices notices={notices} />} influcashBalance={influcashBalance}>
      {children}
      {adminNotices.length > 0 && <AdminNoticeDialog notices={adminNotices} />}
      {commitment?.required && !commitment.accepted && <CommitmentDialog />}
      {typeof influcashBalance === 'number' && <DailyLoginPing />}
    </AppShell>
  )
}
