import { NextResponse } from 'next/server'
import { createSupabaseServerClient } from '@/utils/supabase/server'
import { handleLicenseDocAction } from '@/lib/collaborations/collaboration-license-doc'

export const dynamic = 'force-dynamic'

/** İmzalı lisans belgesi (14.9-N5). Gövde: { action: 'status' | 'upload-url' | 'confirm' | 'view', path? }. */
export async function POST(request: Request, { params }: { params: { id: string } }) {
  const supabase = createSupabaseServerClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ success: false, error: 'Oturum gerekli.' }, { status: 401 })
  const body = (await request.json().catch(() => null)) as { action?: unknown; path?: unknown } | null
  const result = await handleLicenseDocAction(user.id, params.id, body)
  return NextResponse.json(result, { status: result.success ? 200 : 400 })
}
