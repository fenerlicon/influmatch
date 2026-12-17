
import { getInstagramAuthUrl } from '@/utils/meta-service'
import { createSupabaseServerClient } from '@/utils/supabase/server'
import { NextResponse } from 'next/server'
import { createOAuthState } from '@/lib/account/oauth-state'

/**
 * Initiates the Meta/Instagram OAuth login flow
 */
export async function GET() {
  const supabase = createSupabaseServerClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: 'Auth required' }, { status: 401 })
  }

  // Resmi bağlantı henüz açık değil (arayüzde "Çok Yakında"); doğrudan URL ile başlatılmasın.
  if (process.env.SOCIAL_OAUTH_ENABLED !== 'true') {
    return NextResponse.redirect(new URL('/dashboard/influencer/profile?error=oauth_disabled', process.env.NEXT_PUBLIC_SITE_URL || 'https://influmatch.net'))
  }

  const state = createOAuthState('instagram')
  const authUrl = getInstagramAuthUrl(state)

  return NextResponse.redirect(new URL(authUrl))
}
