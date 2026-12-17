import type { SupabaseClient } from '@supabase/supabase-js'
import { notifyUser } from '@/lib/notifications/notify'
import { moderationLink } from '@/lib/moderation/moderation'

/**
 * Hesap onayı / reddi bildirimi (site içi + push + e-posta, "Platform Güncellemeleri" tercihine bağlı).
 * Yalnızca durum gerçekten değiştiyse çağrılır; aynı karar tekrar verilince bildirim gitmez.
 */
export async function notifyAccountDecision(
  supabaseAdmin: SupabaseClient,
  userId: string,
  role: string | null | undefined,
  decision: 'verified' | 'rejected',
  reasonText?: string,
) {
  if (role !== 'brand' && role !== 'influencer') return
  const home = role === 'brand' ? '/dashboard/brand' : '/dashboard/influencer'
  const approvedMessage =
    role === 'brand'
      ? 'Marka hesabınız admin incelemesinden geçti ve onaylandı. Artık profilleri keşfedebilir, teklif gönderebilir ve ilan açabilirsiniz.'
      : 'Hesabınız admin incelemesinden geçti ve onaylandı. Vitrin görünürlüğünüz açık ve en az bir sosyal hesabınız doğrulanmışsa markalar profilinizi keşifte görür.'
  await notifyUser(
    decision === 'verified'
      ? { userId, event: 'account_status', title: 'Hesabınız onaylandı', message: approvedMessage, link: home, type: 'success' }
      : {
          userId,
          event: 'account_status',
          title: 'Hesabınız onaylanmadı',
          message: reasonText
            ? `Hesabınız admin incelemesinde onaylanmadı. Neden: ${reasonText}. Karara bir kez itiraz edebilirsiniz; giriş yaptığınızda itiraz formu açılır.`
            : 'Hesabınız admin incelemesinde onaylanmadı. Profil bilgilerinizi kontrol edebilir, sorunuz varsa Ayarlar > Yardım ve Destek bölümünden bize yazabilirsiniz.',
          link: reasonText ? moderationLink('account') : home,
          type: 'warning',
        },
    supabaseAdmin,
  )
}
