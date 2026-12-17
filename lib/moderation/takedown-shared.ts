// Bildirim-kaldırma kayıt formu alanları (avukat S4.2). İstemci + sunucu ortak.
export const TAKEDOWN_SOURCES = ['authority', 'rights_holder', 'user'] as const
export const TAKEDOWN_ACTIONS = ['remove', 'limit', 'preserve', 'reject'] as const
export type TakedownSource = (typeof TAKEDOWN_SOURCES)[number]
export type TakedownAction = (typeof TAKEDOWN_ACTIONS)[number]

export const TAKEDOWN_SOURCE_LABELS: Record<TakedownSource, string> = {
  authority: 'Yetkili makam',
  rights_holder: 'Hak sahibi',
  user: 'Kullanıcı',
}
export const TAKEDOWN_ACTION_LABELS: Record<TakedownAction, string> = {
  remove: 'Kaldırma',
  limit: 'Görünürlüğü sınırlama',
  preserve: 'Kayıt koruma',
  reject: 'Gerekçeli ret',
}

export interface TakedownInput {
  received_at: string
  source: TakedownSource
  reference_no?: string | null
  content_ref: string
  reason_and_deadline: string
  identity_check?: string | null
  action?: TakedownAction | '' | null
  action_at?: string | null
  reply?: string | null
  preserved_scope?: string | null
  destroy_on?: string | null
  handler?: string | null
}

export interface TakedownRecord extends Omit<TakedownInput, 'action'> {
  id: string
  record_no: number
  action: TakedownAction | null
  created_at: string
}
