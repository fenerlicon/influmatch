import { describe, expect, it } from 'vitest'
import { PROFILE_COMPLETION_DAYS, completionDeadline, hasSocialLink, missingForApproval } from '@/lib/account/incomplete-profiles-shared'

describe('eksik profil kuralı', () => {
  it('yalnızca e-postası onaylı, hiçbir şey yüklememiş hesap eksik sayılır', () => {
    expect(missingForApproval({ avatar_url: null, social_links: null })).toEqual(['Sosyal medya hesabı', 'Profil fotoğrafı / logo'])
    expect(missingForApproval({ avatar_url: '', social_links: { instagram: '  ', tiktok: null } })).toHaveLength(2)
  })
  it('fotoğraf / logo + sosyal medya varsa tamam (vergi levhası aranmaz)', () => {
    expect(missingForApproval({ avatar_url: 'https://x/a.png', social_links: { instagram: '@marka' } })).toEqual([])
    expect(missingForApproval({ avatar_url: 'https://x/a.png', social_links: null, hasSocialAccount: true })).toEqual([])
  })
  it('tek eksik ayrı yazılır', () => {
    expect(missingForApproval({ avatar_url: 'https://x/a.png', social_links: {} })).toEqual(['Sosyal medya hesabı'])
    expect(missingForApproval({ avatar_url: null, social_links: { website: 'marka.com' } })).toEqual(['Profil fotoğrafı / logo'])
  })
  it('sosyal bağlantı kontrolü boş değerleri saymaz', () => {
    expect(hasSocialLink({ instagram: '', tiktok: null })).toBe(false)
    expect(hasSocialLink({ tiktok: 'kullanici' })).toBe(true)
  })
  it('son tarih kayıttan 14 gün sonra', () => {
    expect(PROFILE_COMPLETION_DAYS).toBe(14)
    expect(completionDeadline('2026-11-14T10:00:00Z').toISOString()).toBe('2026-11-28T10:00:00.000Z')
  })
})
