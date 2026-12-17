import { describe, expect, it, vi } from 'vitest'

vi.mock('@/utils/supabase/admin', () => ({ createSupabaseAdminClient: () => null }))
vi.mock('@/lib/notifications/notify', () => ({ displayNameOf: vi.fn(async () => 'Marka A'), notifyUser: vi.fn() }))

describe('barter teslimat adresi doğrulaması', () => {
  it('geçerli adres', async () => {
    const { validateShipping } = await import('@/lib/collaborations/collaboration-shipping')
    const r = validateShipping({ recipient_name: ' Ayşe  Yılmaz ', phone: '0532 123 45 67', address_line: 'Moda Cd. No 5 D 3', district: 'Kadıköy', city: 'İstanbul', postal_code: '34710' })
    expect(r).toEqual({
      value: { recipient_name: 'Ayşe Yılmaz', phone: '+905321234567', address_line: 'Moda Cd. No 5 D 3', district: 'Kadıköy', city: 'İstanbul', postal_code: '34710', note: null },
    })
  })
  it('eksik / hatalı alanlar', async () => {
    const { validateShipping } = await import('@/lib/collaborations/collaboration-shipping')
    const base = { recipient_name: 'Ayşe', phone: '05321234567', address_line: 'Moda Cd. 5', district: 'Kadıköy', city: 'İstanbul' }
    expect('error' in validateShipping({ ...base, recipient_name: '' })).toBe(true)
    expect('error' in validateShipping({ ...base, phone: '123' })).toBe(true)
    expect('error' in validateShipping({ ...base, address_line: 'x' })).toBe(true)
    expect('error' in validateShipping({ ...base, postal_code: '3471' })).toBe(true)
    expect('error' in validateShipping(null)).toBe(true)
  })
})

// 2026-12-07 (hukuk görüşü, SYSTEM_MAP 14.8-S1/S3): adres yalnızca yetkili markaya, yalnızca gerektiği sürece sunucudan döner.
const ADDRESS = { recipient_name: 'Ayşe Yılmaz', phone: '+905321234567', address_line: 'Moda Cd. 5', district: 'Kadıköy', city: 'İstanbul', postal_code: null, note: null }
const BRAND = '11111111-1111-1111-1111-111111111111'
const INFLUENCER = '22222222-2222-2222-2222-222222222222'
const STRANGER = '33333333-3333-3333-3333-333333333333'
const CONFIRMED = { payment_type: 'barter', brand_confirmed_at: '2026-12-01T00:00:00Z', influencer_confirmed_at: '2026-12-01T00:00:00Z' }

function fakeAdmin(row: Record<string, unknown> | null) {
  const chain: Record<string, unknown> = {}
  const self = () => chain
  Object.assign(chain, {
    select: self,
    eq: self,
    order: self,
    limit: self,
    maybeSingle: async () => ({ data: row, error: null }),
  })
  return {
    from: (table: string) => {
      if (table === 'users') return { select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: { full_name: 'Marka A' } }) }) }) }
      return chain
    },
  } as never
}

const collab = (status: string) => ({ id: 'c1', brand_id: BRAND, influencer_id: INFLUENCER, status, title: 'Yaz' })

describe('barter adresi görünürlüğü (sunucu)', () => {
  it('marka: iki onaydan önce adres dönmez', async () => {
    const { shippingViewFor } = await import('@/lib/collaborations/collaboration-shipping')
    const v = await shippingViewFor(collab('agreed'), BRAND, { ...CONFIRMED, influencer_confirmed_at: null }, fakeAdmin({ ...ADDRESS, shipped_at: null }))
    expect(v?.address).toBeNull()
    expect(v?.lockedForBrand).toBe(true)
  })
  it('marka: aktif ve gönderilmemişken adresi görür, gönderildi işaretleyebilir', async () => {
    const { shippingViewFor } = await import('@/lib/collaborations/collaboration-shipping')
    const v = await shippingViewFor(collab('in_progress'), BRAND, CONFIRMED, fakeAdmin({ ...ADDRESS, shipped_at: null }))
    expect(v?.address).toEqual(ADDRESS)
    expect(v?.canMarkShipped).toBe(true)
  })
  it('marka: gönderildikten sonra adres ve telefon dönmez', async () => {
    const { shippingViewFor } = await import('@/lib/collaborations/collaboration-shipping')
    const v = await shippingViewFor(collab('in_progress'), BRAND, CONFIRMED, fakeAdmin({ ...ADDRESS, shipped_at: '2026-12-05T00:00:00Z' }))
    expect(v?.address).toBeNull()
    expect(v?.closedForBrand).toBe(true)
    expect(JSON.stringify(v)).not.toContain('Moda')
    expect(JSON.stringify(v)).not.toContain('5321234567')
  })
  it('marka: tamamlanan / iptal edilen iş birliğinde adres dönmez', async () => {
    const { shippingViewFor } = await import('@/lib/collaborations/collaboration-shipping')
    for (const status of ['completed', 'cancelled']) {
      const v = await shippingViewFor(collab(status), BRAND, CONFIRMED, fakeAdmin({ ...ADDRESS, shipped_at: null }))
      expect(v?.address, status).toBeNull()
      expect(JSON.stringify(v)).not.toContain('Moda')
    }
  })
  it('taraf olmayan kullanıcıya hiçbir şey dönmez', async () => {
    const { shippingViewFor } = await import('@/lib/collaborations/collaboration-shipping')
    expect(await shippingViewFor(collab('in_progress'), STRANGER, CONFIRMED, fakeAdmin({ ...ADDRESS, shipped_at: null }))).toBeNull()
  })
  it('influencer: kendi adresini ve kimin göreceğini anlatan notu görür', async () => {
    const { shippingViewFor } = await import('@/lib/collaborations/collaboration-shipping')
    const v = await shippingViewFor(collab('in_progress'), INFLUENCER, CONFIRMED, fakeAdmin({ ...ADDRESS, shipped_at: null }))
    expect(v?.address).toEqual(ADDRESS)
    expect(v?.note).toContain('"Marka A"')
  })
})

describe('kişisel iletişim verisine erişen kod', () => {
  // Telefon (user_contacts) ve teslimat adresi (collaboration_shipping) yalnızca bu dosyalardan okunur / yazılır.
  // Yeni bir dosya eklenirse bilinçli karar olmalı: markaya ya da ilgisiz hesaba dönen bir uçta bu tablolar kullanılmamalı.
  it('tablolara yalnızca izinli dosyalar dokunur', async () => {
    const { execSync } = await import('node:child_process')
    const grep = (table: string) =>
      execSync(`grep -rl "from('${table}')" app lib components utils mobile-app --include=*.ts --include=*.tsx --include=*.js --exclude-dir=node_modules || true`, {
        encoding: 'utf8',
      })
        .split('\n')
        .filter(Boolean)
        .sort()
    expect(grep('user_contacts').every((f) => ['lib/account/data-export.ts', 'lib/account/user-contact.ts'].includes(f))).toBe(true)
    expect(grep('collaboration_shipping').every((f) => ['lib/account/data-export.ts', 'lib/collaborations/collaboration-shipping.ts', 'lib/account/account-deletion.ts'].includes(f))).toBe(true)
  })
})
