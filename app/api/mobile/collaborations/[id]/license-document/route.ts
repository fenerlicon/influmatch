import { getBearerContext, mobileJson } from '@/lib/account/mobile-auth'
import { handleLicenseDocAction } from '@/lib/collaborations/collaboration-license-doc'

export const dynamic = 'force-dynamic'

/** İmzalı lisans belgesi (14.9-N5; web /api/collaborations/[id]/license-document ile aynı gövde). */
export async function POST(request: Request, { params }: { params: { id: string } }) {
  const ctx = await getBearerContext(request)
  if (!ctx) return mobileJson({ error: 'Oturum gerekli.' }, 401)
  const body = (await request.json().catch(() => null)) as { action?: unknown; path?: unknown } | null
  const result = await handleLicenseDocAction(ctx.user.id, params.id, body)
  return mobileJson(result, result.success ? 200 : 400)
}
