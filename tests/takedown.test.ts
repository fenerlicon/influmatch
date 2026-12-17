import { describe, expect, it } from 'vitest'
import { validateTakedown } from '@/lib/moderation/takedown'

describe('bildirim-kaldırma kaydı (S4.2)', () => {
  it('zorunlu alanlar', () => {
    expect('error' in validateTakedown({ received_at: '', source: 'user', content_ref: 'x', reason_and_deadline: 'y' })).toBe(true)
    expect('error' in validateTakedown({ received_at: '2026-12-07T10:00:00Z', source: 'user', content_ref: '', reason_and_deadline: 'y' })).toBe(true)
    expect('error' in validateTakedown({ received_at: '2026-12-07T10:00:00Z', source: 'x' as never, content_ref: 'a', reason_and_deadline: 'y' })).toBe(true)
  })
  it('geçerli kayıt', () => {
    const r = validateTakedown({ received_at: '2026-12-07T10:00:00Z', source: 'authority', content_ref: '/profile/x', reason_and_deadline: 'Karar, 24 saat', action: 'remove', destroy_on: '2027-12-07' })
    expect('row' in r && r.row.action).toBe('remove')
    expect('row' in r && r.row.destroy_on).toBe('2027-12-07')
  })
})
