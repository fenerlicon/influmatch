import { getBearerContext, mobileJson } from '@/lib/account/mobile-auth'
import { deleteSavedShippingAs, deletedShippingMessage } from '@/lib/collaborations/collaboration-shipping'

export const dynamic = 'force-dynamic'

/** DELETE: kayıtlı barter teslimat adreslerini siler (web ile aynı kod). → { success, message } */
export async function DELETE(request: Request) {
  const ctx = await getBearerContext(request)
  if (!ctx) return mobileJson({ error: 'Oturum gerekli.' }, 401)
  const result = await deleteSavedShippingAs(ctx.user.id)
  if (!result.success) return mobileJson({ error: result.error }, 500)
  return mobileJson({ success: true, message: deletedShippingMessage(result) })
}
