// Destek talebi oluşturma: web (app/dashboard/influencer/settings/support/actions.ts) ve mobil
// (/api/mobile/support) aynı kodu kullanır.

import type { SupabaseClient } from '@supabase/supabase-js'
import { ticketCode } from '@/lib/moderation/support-ticket'
import { isAllowedAttachmentUrl } from '@/lib/platform/attachment-url'

export const SUPPORT_SUBJECTS = ['Ödeme Sorunu', 'Teknik Hata', 'Şikayet/Bildirim', 'Öneri', 'KVKK Başvurusu', 'Hak İhlali Bildirimi'] as const
/** KVKK başvurusu (14.8-S12): başvuru tarihi kaydedilir, yanıt süresi (due_at = +30 gün) veritabanı tetikleyicisiyle yazılır. */
export const KVKK_SUBJECT = 'KVKK Başvurusu'
export const KVKK_SUBJECT_HINT =
  'Talebinizi en kısa sürede ve en geç 30 gün içinde yanıtlarız. Başvurunun hesabın sahibi veya yetkili kişi tarafından yapıldığını doğrulamak için gerektiğinde talebinizle sınırlı ek doğrulama isteriz; bu alana parola veya kimlik belgesi yüklemeyin.'
/** Kayıt numaralı hak ihlali / içerik şikâyeti kanalı (avukat S5, S1 md. 5.1). */
export const INFRINGEMENT_SUBJECT = 'Hak İhlali Bildirimi'
export const INFRINGEMENT_SUBJECT_HINT =
  'Hukuka veya sözleşmeye aykırı içerik ya da fikrî hak ihlali için. Bildirimde içerik bağlantısı veya kayıt kimliği, ihlal nedeni ve varsa destekleyici bilgi yer almalıdır. Kayıt numarası verilir.'
export const SUPPORT_PRIORITIES = ['Düşük', 'Orta', 'Acil'] as const

export interface CreateSupportTicketPayload {
  subject: (typeof SUPPORT_SUBJECTS)[number]
  priority: (typeof SUPPORT_PRIORITIES)[number]
  message: string
  fileUrl?: string | null
}

export type CreateSupportTicketResult = { success: boolean; error?: string; ticketId?: string; ticketCode?: string }

export async function createSupportTicketAs(
  supabase: SupabaseClient,
  userId: string,
  payload: CreateSupportTicketPayload,
): Promise<CreateSupportTicketResult> {
  // Validate required fields
  if (!payload?.subject || !payload.message || !payload.priority) {
    return { success: false, error: 'Lütfen tüm zorunlu alanları doldurun' }
  }

  if (!SUPPORT_SUBJECTS.includes(payload.subject) || !SUPPORT_PRIORITIES.includes(payload.priority)) {
    return { success: false, error: 'Lütfen tüm zorunlu alanları doldurun' }
  }

  if (typeof payload.message !== 'string' || payload.message.trim().length < 10) {
    return { success: false, error: 'Mesaj en az 10 karakter olmalıdır' }
  }

  if (!isAllowedAttachmentUrl(payload.fileUrl)) {
    return { success: false, error: 'Dosya bağlantısı geçersiz. Lütfen dosyayı yeniden yükleyin.' }
  }

  const { data: ticket, error } = await supabase
    .from('support_tickets')
    .insert({
      user_id: userId,
      subject: payload.subject,
      priority: payload.priority,
      message: payload.message.trim(),
      file_url: payload.fileUrl || null,
      status: 'open',
    })
    .select('id, created_at')
    .single()

  if (error || !ticket) {
    console.error('[createSupportTicket] error:', error)
    return { success: false, error: 'Destek talebi oluşturulamadı. Lütfen tekrar deneyin.' }
  }

  return { success: true, ticketId: ticket.id, ticketCode: ticketCode(ticket.id) }
}
