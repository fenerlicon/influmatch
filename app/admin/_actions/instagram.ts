'use server'

import { requireAdminPermission } from '@/lib/admin/access'
import { revalidatePath } from 'next/cache'
import { normalizeInstagramUsername, refreshInstagramAccount } from '@/lib/profile/social-stats'
import { syncBlueTick } from '@/lib/badges/blue-tick'

// Instagram: istatistik yenileme, elle hesap bağlama.
// Yetki: lib/admin/access.ts (requireAdminPermission); kimlikler lib/admin/permissions.ts. Eskiden app/admin/actions.ts.

// Instagram istatistiklerini admin isteğiyle yeniler (Admin only).
// Kullanıcının kendi yenilemesiyle aynı yol (lib/profile/social-stats.ts): kilit, geçmiş kaydı, profil ve mavi tik
// senkronu. Doğrulanmamış hesap burada doğrulanmış sayılmaz (biyografide kod aranır); elle bağlamak için
// adminManualConnectInstagram kullanılır. Günlük kullanıcı sınırı uygulanmaz.
export async function adminUpdateInstagramData(userId: string) {
  const auth = await requireAdminPermission('users')
  if ('error' in auth) return { success: false, error: auth.error }

  const { data: account } = await auth.supabaseAdmin
    .from('social_accounts')
    .select('id')
    .eq('user_id', userId)
    .eq('platform', 'instagram')
    .maybeSingle()
  if (!account) {
    return { success: false, error: 'Kullanıcının bağlı Instagram hesabı bulunamadı.' }
  }

  try {
    const result = await refreshInstagramAccount(userId, 'auto')
    if (!result.success) {
      return { success: false, error: result.error || 'Instagram verileri güncellenemedi.' }
    }
    revalidatePath('/admin')
    revalidatePath('/dashboard/influencer')
    return { success: true, message: 'Hesap verileri başarıyla güncellendi.', data: result.data }
  } catch (error) {
    console.error('[adminUpdateInstagramData] Error:', error)
    return { success: false, error: 'Genel hata oluştu.' }
  }
}

// Manually connect/verify an Instagram account for a user (Admin only)
export async function adminManualConnectInstagram(identifier: string, instagramUsername: string) {
  const auth = await requireAdminPermission('manual-connect')
  if ('error' in auth) return { success: false, error: auth.error }
  const { supabaseAdmin } = auth

  if (!identifier || !instagramUsername) {
    return { success: false, error: 'Kullanıcı Email/ID ve Instagram kullanıcı adı gereklidir.' }
  }

  // 1. Find Target User
  // Check if identifier is UUID
  const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-5][0-9a-f]{3}-[089ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(identifier)

  let targetUserId = identifier

  if (!isUuid) {
    // Assume email, lookup user
    // We cannot search auth.users directly easily without service role + admin client
    // But we can search public.users if email is there
      const lookupClient = supabaseAdmin
    if (!lookupClient) {
      return { success: false, error: 'Sistem yapılandırma hatası.' }
    }
    const { data: publicUser } = await lookupClient
      .from('users')
      .select('id')
      .eq('email', identifier)
      .maybeSingle()

    if (publicUser) {
      targetUserId = publicUser.id
    } else {
      // Admin client doesn't verify email lookup easily without exact match in `users` list which is paginated
      // It's safer to rely on 'users' table sync. If not found, return error.
      return { success: false, error: 'Kullanıcı bulunamadı (Email public.users tablosunda yok). Lütfen doğrudan User ID (UUID) kullanın.' }
    }
  }

  // Hedef influencer olmalı; aynı Instagram hesabı başka bir kullanıcıya bağlı olmamalı.
  const checkClient = supabaseAdmin
  if (!checkClient) {
    return { success: false, error: 'Sistem yapılandırma hatası.' }
  }
  instagramUsername = normalizeInstagramUsername(instagramUsername)
  if (!instagramUsername) {
    return { success: false, error: 'Geçerli bir Instagram kullanıcı adı girin.' }
  }
  const { data: targetProfile } = await checkClient.from('users').select('role').eq('id', targetUserId).maybeSingle()
  if (!targetProfile) {
    return { success: false, error: 'Kullanıcı bulunamadı.' }
  }
  if (targetProfile.role !== 'influencer') {
    return { success: false, error: 'Instagram hesabı yalnızca influencer/UGC hesaplarına bağlanabilir.' }
  }
  const { data: usernameConflict } = await checkClient
    .from('social_accounts')
    .select('user_id')
    .eq('platform', 'instagram')
    .ilike('username', instagramUsername)
    .neq('user_id', targetUserId)
    .limit(1)
  if (usernameConflict && usernameConflict.length > 0) {
    return { success: false, error: 'Bu Instagram hesabı başka bir kullanıcıya bağlı.' }
  }

  const now = new Date().toISOString()

  // 1.5 Try to fetch real live data
  let recentPosts: any[] = []
  let statsData: any = {
    follower_count: 0,
    engagement_rate: 0,
    has_stats: false,
    stats_payload: {
      following_count: 0,
      post_count: 0,
      avg_likes: 0,
      avg_comments: 0
    }
  }

  try {
    // Dynamic import to avoid potential circular dependencies
    const { fetchInstagramData } = await import('@/utils/instagram-service')
    const data = await fetchInstagramData(instagramUsername)
    const user = data.user
    let edges = data.recent_posts || []

    // Calculate Stats
    let avgLikes = 0
    let avgComments = 0
    let avgViews = 0

    if (edges.length > 0) {
      // Filter out Pinned Posts explicitly (Handle both API structures)
      edges = edges.filter((edge: any) => {
        const node = edge.node;
        // Custom flag from RocketAPI wrapper OR standard Instagram structure
        if (node.is_pinned === true) return false;
        if (node.pinned_for_users && node.pinned_for_users.length > 0) return false;
        return true;
      });

      // Sort edges by date (newest first) to correctly handle Pinned Posts
      edges.sort((a: any, b: any) => {
        const timeA = Number(a.node?.taken_at_timestamp) || 0
        const timeB = Number(b.node?.taken_at_timestamp) || 0
        return timeB - timeA
      })

      recentPosts = edges.slice(0, 6).map((edge: any) => edge.node)
      const totalLikes = recentPosts.reduce((sum: number, post: any) => sum + (post.edge_liked_by?.count || 0), 0)
      const totalComments = recentPosts.reduce((sum: number, post: any) => sum + (post.edge_media_to_comment?.count || 0), 0)

      const videoPosts = recentPosts.filter((post: any) => post.is_video)
      if (videoPosts.length > 0) {
        const totalViews = videoPosts.reduce((sum: number, post: any) => sum + (post.video_view_count || 0), 0)
        avgViews = Math.round(totalViews / videoPosts.length)
      }
      avgLikes = Math.round(totalLikes / recentPosts.length)
      avgComments = Math.round(totalComments / recentPosts.length)
    }

    let engagementRate = 0
    if (user.follower_count > 0) {
      const rawRate = ((avgLikes + avgComments) / user.follower_count) * 100
      engagementRate = Math.min(parseFloat(rawRate.toFixed(2)), 999.99)
    }

    statsData = {
      follower_count: user.follower_count,
      engagement_rate: engagementRate,
      has_stats: true,
      stats_payload: {
        following_count: user.following_count,
        post_count: user.media_count,
        avg_likes: avgLikes,
        avg_comments: avgComments,
        avg_views: avgViews,
        is_business_account: user.is_business_account || false,
        category_name: user.category_name,
        external_url: user.external_url,
        posting_frequency: 0,
        analyzed_post_urls: recentPosts.map((p: any) => `https://www.instagram.com/p/${p.shortcode}/`)
      }
    }
  } catch (e) {
    console.warn('[adminManualConnect] Failed to fetch live data (proceeding with empty stats):', e)
  }

  // 2. Upsert Social Account

  const { data: savedAccount, error: upsertError } = await supabaseAdmin
    .from('social_accounts')
    .upsert(
      {
        user_id: targetUserId,
        platform: 'instagram',
        username: instagramUsername,
        is_verified: true,
        updated_at: now,
        ...(statsData.has_stats ? { last_scraped_at: now } : {}),
        ...statsData
      },
      {
        onConflict: 'user_id, platform'
      }
    )
    .select('id')
    .single()

  if (upsertError || !savedAccount) {
    console.error('[adminManualConnectInstagram] Upsert error:', upsertError)
    return { success: false, error: 'Hesap kaydedilemedi. Lütfen tekrar deneyin.' }
  }

  // İstatistik geçmişi grafiklerinin ilk noktası
  if (statsData.has_stats) {
    const { error: historyError } = await supabaseAdmin.from('social_account_history').insert({
      social_account_id: savedAccount.id,
      follower_count: statsData.follower_count,
      engagement_rate: statsData.engagement_rate,
      avg_likes: statsData.stats_payload?.avg_likes ?? 0,
      avg_comments: statsData.stats_payload?.avg_comments ?? 0,
      avg_views: statsData.stats_payload?.avg_views ?? 0,
      recorded_at: now,
    })
    if (historyError) console.warn('[adminManualConnectInstagram] History error:', historyError)
  }

  // 3. Hesap bağlamak mavi tik vermez; mavi tik kuralı güncel verilerle yeniden değerlendirilir.
  await syncBlueTick(targetUserId, supabaseAdmin)

  revalidatePath('/admin')
  return {
    success: true,
    message: `Kullanıcı (${instagramUsername}) başarıyla bağlandı ve onaylandı.`,
    analyzed_posts: recentPosts.map((p: any) => `https://www.instagram.com/p/${p.shortcode}/`)
  }
}
