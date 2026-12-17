import { createSupabaseServerClient } from '@/utils/supabase/server'
import { deletionPreviewFor } from '@/lib/account/account-deletion-preview'

export const dynamic = 'force-dynamic'

/** Hesap silme penceresi için özet (web, çerez oturumu): iş birlikleri + açık anlaşmazlık sayısı. */
export async function GET() {
  const supabase = createSupabaseServerClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return Response.json({ error: 'Oturum gerekli.' }, { status: 401 })
  return Response.json(await deletionPreviewFor(user.id), { headers: { 'Cache-Control': 'private, no-store' } })
}
