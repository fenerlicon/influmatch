import { getBearerContext, mobileJson } from '@/lib/account/mobile-auth'
import { confirmAgeAs, needsAgeConfirmation } from '@/lib/account/age'

export const dynamic = 'force-dynamic'

/**
 * 18 yaş onayı (2026-12-07; web /onboarding/age ile aynı kod, lib/account/age.ts). Doğum yılı saklanmaz.
 * GET → { success, required }  ·  POST { birthYear, birthMonth?, birthDay?, confirmed } → { success }
 */
export async function GET(request: Request) {
  const ctx = await getBearerContext(request)
  if (!ctx) return mobileJson({ success: false, error: 'Oturum gerekli.' }, 401)
  const { data: profile } = await ctx.supabase.from('users').select('role').eq('id', ctx.user.id).maybeSingle()
  return mobileJson({ success: true, required: await needsAgeConfirmation(ctx.user.id, profile?.role as string | null) })
}

export async function POST(request: Request) {
  const ctx = await getBearerContext(request)
  if (!ctx) return mobileJson({ success: false, error: 'Oturum gerekli.' }, 401)
  const body = await request.json().catch(() => null)
  const result = await confirmAgeAs(ctx.user.id, { birthYear: body?.birthYear, birthMonth: body?.birthMonth, birthDay: body?.birthDay, confirmed: body?.confirmed }, 'mobile')
  return mobileJson(result, result.success ? 200 : 400)
}
