// Bildirim-kaldırma kayıt defteri (avukat S4.2, SYSTEM_MAP 14.9-N8). Yalnızca sunucu; tablo service role'e açık.
import { createSupabaseAdminClient } from '@/utils/supabase/admin'
import { TAKEDOWN_ACTIONS, TAKEDOWN_SOURCES, type TakedownInput, type TakedownRecord } from '@/lib/moderation/takedown-shared'

const COLUMNS =
  'id, record_no, received_at, source, reference_no, content_ref, reason_and_deadline, identity_check, action, action_at, reply, preserved_scope, destroy_on, handler, created_at'

function text(value: unknown, max: number): string | null {
  const v = typeof value === 'string' ? value.trim() : ''
  return v ? v.slice(0, max) : null
}
function isoOrNull(value: unknown): string | null {
  const v = typeof value === 'string' ? value.trim() : ''
  if (!v) return null
  const d = new Date(v)
  return Number.isNaN(d.getTime()) ? null : d.toISOString()
}

export function validateTakedown(input: TakedownInput): { row: Record<string, unknown> } | { error: string } {
  const receivedAt = isoOrNull(input.received_at)
  if (!receivedAt) return { error: 'Geliş tarihi ve saati gerekli.' }
  if (!(TAKEDOWN_SOURCES as readonly string[]).includes(input.source)) return { error: 'Kaynak seçin.' }
  const contentRef = text(input.content_ref, 500)
  const reason = text(input.reason_and_deadline, 1000)
  if (!contentRef) return { error: 'İçeriğin kimliği veya bağlantısı gerekli.' }
  if (!reason) return { error: 'Gerekçe ve uygulanacak süre gerekli.' }
  if (input.action && !(TAKEDOWN_ACTIONS as readonly string[]).includes(input.action)) return { error: 'Geçersiz işlem.' }
  const destroyOn = typeof input.destroy_on === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(input.destroy_on) ? input.destroy_on : null
  return {
    row: {
      received_at: receivedAt,
      source: input.source,
      reference_no: text(input.reference_no, 120),
      content_ref: contentRef,
      reason_and_deadline: reason,
      identity_check: text(input.identity_check, 500),
      action: input.action || null,
      action_at: isoOrNull(input.action_at),
      reply: text(input.reply, 500),
      preserved_scope: text(input.preserved_scope, 500),
      destroy_on: destroyOn,
      handler: text(input.handler, 120),
    },
  }
}

export async function listTakedowns(limit = 100): Promise<TakedownRecord[]> {
  const admin = createSupabaseAdminClient()
  if (!admin) return []
  const { data, error } = await admin.from('takedown_records').select(COLUMNS).order('record_no', { ascending: false }).limit(limit)
  if (error) {
    console.error('[takedown] okunamadı:', error.message)
    return []
  }
  return (data ?? []) as TakedownRecord[]
}

export async function saveTakedownAs(adminUserId: string, input: TakedownInput, id?: string | null) {
  const checked = validateTakedown(input)
  if ('error' in checked) return { success: false as const, error: checked.error }
  const admin = createSupabaseAdminClient()
  if (!admin) return { success: false as const, error: 'Sistem yapılandırma hatası.' }
  const now = new Date().toISOString()
  const query = id
    ? admin.from('takedown_records').update({ ...checked.row, updated_at: now }).eq('id', id)
    : admin.from('takedown_records').insert({ ...checked.row, created_by: adminUserId })
  const { error } = await query
  if (error) {
    console.error('[takedown] kaydedilemedi:', error.message)
    return { success: false as const, error: 'Kaydedilemedi.' }
  }
  return { success: true as const }
}
