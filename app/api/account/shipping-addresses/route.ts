import { createSupabaseServerClient } from '@/utils/supabase/server'
import { deleteSavedShippingAs, deletedShippingMessage } from '@/lib/collaborations/collaboration-shipping'

export const dynamic = 'force-dynamic'

/** Kayıtlı barter teslimat adreslerini sil (web, çerez oturumu). Kurallar lib/collaborations/collaboration-shipping.ts (mobil ile ortak). */
export async function DELETE() {
  const supabase = createSupabaseServerClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return Response.json({ error: 'Oturum gerekli.' }, { status: 401 })
  const result = await deleteSavedShippingAs(user.id)
  if (!result.success) return Response.json({ error: result.error }, { status: 500 })
  return Response.json({ success: true, message: deletedShippingMessage(result) })
}
