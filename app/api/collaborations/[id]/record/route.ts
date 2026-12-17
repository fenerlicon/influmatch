import { createSupabaseServerClient } from '@/utils/supabase/server'
import {
  buildCollaborationRecord,
  loadConfirmedAgreement,
  renderCollaborationRecordHtml,
  renderConfirmedAgreementHtml,
  verifyRecordToken,
} from '@/lib/collaborations/collaboration-record'

export const dynamic = 'force-dynamic'

/**
 * İş birliği kaydı (yazdırılabilir HTML). Yetki: web çerez oturumu ya da mobilin ürettiği 10 dakikalık imzalı bağlantı (?t=).
 * Her iki yolda da yalnızca iş birliğinin tarafları ve admin görür (lib/collaborations/collaboration-record.ts); diğerlerine 404.
 * ?indir=1 dosya olarak indirir. ?belge=anlasma yalnızca iki tarafın onayladığı son anlaşma özeti sürümünü verir (14.8-S8).
 */
export async function GET(request: Request, { params }: { params: { id: string } }) {
  const url = new URL(request.url)
  let viewerId = verifyRecordToken(url.searchParams.get('t'), params.id)
  if (!viewerId) {
    const supabase = createSupabaseServerClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()
    viewerId = user?.id ?? null
  }
  if (!viewerId) return new Response('Oturum gerekli.', { status: 401, headers: { 'Content-Type': 'text/plain; charset=utf-8' } })

  const agreementOnly = url.searchParams.get('belge') === 'anlasma'
  let html: string
  if (agreementOnly) {
    const confirmed = await loadConfirmedAgreement(params.id, viewerId)
    if (!confirmed) return new Response('Onaylanmış anlaşma özeti bulunamadı.', { status: 404, headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
    html = renderConfirmedAgreementHtml(confirmed.snapshot, confirmed.confirmedAt)
  } else {
    const record = await buildCollaborationRecord(params.id, viewerId)
    if (!record) return new Response('İş birliği bulunamadı.', { status: 404, headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
    html = renderCollaborationRecordHtml(record)
  }

  const headers: Record<string, string> = {
    'Content-Type': 'text/html; charset=utf-8',
    'Cache-Control': 'private, no-store',
    'X-Robots-Tag': 'noindex, nofollow',
    'Referrer-Policy': 'no-referrer',
    // Belgede yalnızca satır içi stil ve yazdır düğmesi var; dış kaynak yüklenmez.
    'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src 'none'; base-uri 'none'; form-action 'none'",
  }
  if (url.searchParams.get('indir') === '1') {
    headers['Content-Disposition'] = `attachment; filename="${agreementOnly ? 'anlasma-ozeti' : 'is-birligi-kaydi'}-${params.id.slice(0, 8)}.html"`
  }
  return new Response(html, { status: 200, headers })
}
