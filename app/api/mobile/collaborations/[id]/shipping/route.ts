import { getBearerContext, mobileJson } from '@/lib/account/mobile-auth'
import { markShippedAs, saveShippingAs } from '@/lib/collaborations/collaboration-shipping'

export const dynamic = 'force-dynamic'

/**
 * Barter teslimat adresi (2026-11-24; web ile aynı kod). Görünüm GET /api/mobile/collaborations/[id] içindeki `workspace.shipping`.
 * POST { recipient_name, phone, address_line, district, city, postal_code?, note? } → { success, message } (yalnızca influencer).
 * POST { action: 'mark_shipped' } → marka ürünü gönderdi; adres markaya kapanır (2026-12-07).
 */
export async function POST(request: Request, { params }: { params: { id: string } }) {
  const ctx = await getBearerContext(request)
  if (!ctx) return mobileJson({ error: 'Oturum gerekli.' }, 401)
  const body = await request.json().catch(() => null)
  const result =
    body && typeof body === 'object' && (body as { action?: unknown }).action === 'mark_shipped'
      ? await markShippedAs(ctx.user.id, params.id)
      : await saveShippingAs(ctx.user.id, params.id, body)
  return mobileJson(result, result.success ? 200 : 400)
}
