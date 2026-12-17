// Hesap silmeden önce özet (14.8-S13, avukat 2. yanıtı): kullanıcının iş birlikleri (kayıt indirme bağlantısıyla) ve açık
// anlaşmazlıklar. Silme engellenmez; kullanıcı kayıtlarını indirebilsin ve açık anlaşmazlığı bilerek silsin diye gösterilir.
// BU DOSYA 'use server' DEĞİLDİR; çağıran taraf kullanıcıyı doğrular.

import { createSupabaseAdminClient } from '@/utils/supabase/admin'
import { COLLABORATION_STATUS_LABELS, type CollaborationStatus } from '@/lib/collaborations/collaboration-shared'
import { ACTIVE_DISPUTE_STATUSES } from '@/lib/collaborations/collaboration-trust-shared'

export interface DeletionPreview {
  collaborations: Array<{ id: string; title: string; status: string; active: boolean }>
  openDisputes: number
}

const ACTIVE = ['agreed', 'in_progress', 'published']

export async function deletionPreviewFor(userId: string): Promise<DeletionPreview> {
  const admin = createSupabaseAdminClient()
  if (!admin) return { collaborations: [], openDisputes: 0 }
  const { data } = await admin
    .from('collaborations')
    .select('id, title, status, created_at')
    .or(`brand_id.eq.${userId},influencer_id.eq.${userId}`)
    .order('created_at', { ascending: false })
    .limit(100)
  const rows = (data ?? []) as Array<{ id: string; title: string; status: CollaborationStatus }>
  let openDisputes = 0
  if (rows.length) {
    const { count } = await admin
      .from('collaboration_disputes')
      .select('id', { count: 'exact', head: true })
      .in(
        'collaboration_id',
        rows.map((r) => r.id),
      )
      .in('status', ACTIVE_DISPUTE_STATUSES)
    openDisputes = count ?? 0
  }
  return {
    collaborations: rows.map((r) => ({ id: r.id, title: r.title, status: COLLABORATION_STATUS_LABELS[r.status] ?? r.status, active: ACTIVE.includes(r.status) })),
    openDisputes,
  }
}
