import { describe, expect, it } from 'vitest'
import { DEFAULT_LICENSE_TERMS, normalizeLicenseTerms } from '@/lib/collaborations/collaboration-workspace-shared'

describe('lisans koşulları (14.8-S9)', () => {
  it('boşsa varsayılan: yalnızca üreticinin hesabı', () => {
    expect(normalizeLicenseTerms(null)).toEqual({ value: DEFAULT_LICENSE_TERMS })
  })
  it('mecra zorunlu', () => {
    expect(normalizeLicenseTerms({ channels: [] })).toHaveProperty('error')
  })
  it('marka mecrası, reklam veya üçüncü kişi seçilince süre zorunlu', () => {
    expect(normalizeLicenseTerms({ channels: ['brand_social'] })).toHaveProperty('error')
    expect(normalizeLicenseTerms({ channels: ['creator_account'], paid_ads: true })).toHaveProperty('error')
    const ok = normalizeLicenseTerms({ channels: ['brand_social', 'x'], duration: '3m', region: 'worldwide', paid_ads: true })
    expect(ok).toEqual({ value: { channels: ['brand_social'], duration: '3m', region: 'worldwide', paid_ads: true, editing: false, third_party: false } })
  })
  it('yalnızca üretici hesabında süre düşer', () => {
    expect(normalizeLicenseTerms({ channels: ['creator_account'], duration: '12m' })).toEqual({ value: { ...DEFAULT_LICENSE_TERMS } })
  })
})
