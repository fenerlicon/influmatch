import { describe, expect, it } from 'vitest'
import { AGE_UNDERAGE_ERROR, birthYearOptions, checkAge } from '@/lib/account/age-shared'
import * as mobileAge from '@/mobile-app/constants/age.js'
import * as webAge from '@/lib/account/age-shared'

const NOW = new Date('2026-12-07T12:00:00Z')

describe('18 yaş kontrolü', () => {
  it('18 yaşını dolduran yıl + beyan geçer', () => {
    expect(checkAge({ birthYear: 2008, birthMonth: 12, birthDay: 7, confirmed: true }, NOW)).toEqual({ ok: true })
    expect(checkAge({ birthYear: '2008', birthMonth: '3', birthDay: '1', confirmed: true }, NOW)).toEqual({ ok: true })
    expect(checkAge({ birthYear: 2007, confirmed: true }, NOW)).toEqual({ ok: true })
    expect(checkAge({ birthYear: '1990', confirmed: true }, NOW)).toEqual({ ok: true })
  })
  it('18 yaşından küçük yıl reddedilir', () => {
    expect(checkAge({ birthYear: 2009, confirmed: true }, NOW)).toEqual({ error: AGE_UNDERAGE_ERROR })
    expect(checkAge({ birthYear: 2008, birthMonth: 12, birthDay: 8, confirmed: true }, NOW)).toEqual({ error: AGE_UNDERAGE_ERROR })
  })
  it('sınır yılda ay ve gün zorunlu', () => {
    expect('error' in checkAge({ birthYear: 2008, confirmed: true }, NOW)).toBe(true)
    expect('error' in checkAge({ birthYear: 2008, birthMonth: 2, birthDay: 30, confirmed: true }, NOW)).toBe(true)
    expect(checkAge({ birthYear: 2015, confirmed: true }, NOW)).toEqual({ error: AGE_UNDERAGE_ERROR })
  })
  it('beyan ve geçerli yıl zorunlu', () => {
    expect('error' in checkAge({ birthYear: 1990, confirmed: false }, NOW)).toBe(true)
    expect('error' in checkAge({ birthYear: '', confirmed: true }, NOW)).toBe(true)
    expect('error' in checkAge({ birthYear: 1800, confirmed: true }, NOW)).toBe(true)
    expect('error' in checkAge({ birthYear: 'abc', confirmed: true }, NOW)).toBe(true)
  })
  it('seçenekler 18 yaşından küçük yıl içermez', () => {
    const years = birthYearOptions(NOW)
    expect(years[0]).toBe(2008)
    expect(Math.max(...years)).toBe(2008)
  })
  it('web ve mobil aynı', () => {
    for (const key of ['MIN_AGE', 'AGE_POLICY_VERSION', 'AGE_CONFIRM_LABEL', 'AGE_NOTE', 'AGE_UNDERAGE_ERROR'] as const) {
      expect((mobileAge as Record<string, unknown>)[key], key).toBe(webAge[key])
    }
    expect(mobileAge.birthYearOptions(NOW)).toEqual(webAge.birthYearOptions(NOW))
    for (const input of [{ birthYear: 2008, confirmed: true }, { birthYear: 2008, birthMonth: 12, birthDay: 8, confirmed: true }, { birthYear: 2008, birthMonth: 1, birthDay: 1, confirmed: true }, { birthYear: 2009, confirmed: true }, { birthYear: 1990, confirmed: false }]) {
      expect(mobileAge.checkAge(input, NOW)).toEqual(webAge.checkAge(input, NOW))
    }
  })
})
