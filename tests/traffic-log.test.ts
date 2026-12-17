import { describe, expect, it } from 'vitest'
import { bearerSubject, clientIp, shouldLogTraffic } from '@/lib/moderation/traffic-log'

describe('5651 trafik günlüğü kapsamı', () => {
  it('yazma istekleri ve oturum geri dönüşü kaydedilir, okuma ve cron kaydedilmez', () => {
    expect(shouldLogTraffic('POST', '/dashboard/offers')).toBe(true)
    expect(shouldLogTraffic('DELETE', '/api/account/shipping-addresses')).toBe(true)
    expect(shouldLogTraffic('GET', '/auth/callback')).toBe(true)
    expect(shouldLogTraffic('GET', '/dashboard')).toBe(false)
    expect(shouldLogTraffic('POST', '/api/cron/hourly')).toBe(false)
  })
  it('bearer sub okunur, bozuk belirteç null', () => {
    const payload = btoa(JSON.stringify({ sub: '11111111-2222-3333-4444-555555555555' })).replace(/=+$/, '')
    expect(bearerSubject(`Bearer x.${payload}.y`)).toBe('11111111-2222-3333-4444-555555555555')
    expect(bearerSubject('Bearer bozuk')).toBeNull()
    expect(bearerSubject(null)).toBeNull()
  })
  it('IP başlıktan alınır, geçersizse null', () => {
    expect(clientIp(new Headers({ 'x-forwarded-for': '203.0.113.5, 10.0.0.1' }))).toBe('203.0.113.5')
    expect(clientIp(new Headers({ 'x-forwarded-for': '<script>' }))).toBeNull()
  })
})
