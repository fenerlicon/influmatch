import { getBearerContext, mobileJson } from '@/lib/account/mobile-auth'
import { deletionPreviewFor } from '@/lib/account/account-deletion-preview'

export const dynamic = 'force-dynamic'

/** GET: hesap silmeden önce özet (web ile aynı kod). Kayıt bağlantısı her iş birliği için POST collaborations/[id]/record ile alınır. */
export async function GET(request: Request) {
  const ctx = await getBearerContext(request)
  if (!ctx) return mobileJson({ error: 'Oturum gerekli.' }, 401)
  return mobileJson(await deletionPreviewFor(ctx.user.id))
}
