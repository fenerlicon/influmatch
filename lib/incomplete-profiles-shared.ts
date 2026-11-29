// Eksik profilin otomatik reddi (2026-11-29, kullanıcı kararı): saf kurallar (istemci + sunucu ortak, test edilir).
//
// Kayıttan 14 gün sonra hâlâ "onay bekliyor" durumunda olan ve profilini tamamlamamış influencer / UGC / marka
// hesapları sistem tarafından reddedilir. "Tamam" sayılan profil: profil fotoğrafı / logo + en az bir sosyal medya
// hesabı (ya da bağlı sosyal hesap). Vergi levhası bu kuralda aranmaz. Profili tamam olup admin onayı bekleyenlere
// dokunulmaz.

export const PROFILE_COMPLETION_DAYS = 14
export const PROFILE_COMPLETION_MS = PROFILE_COMPLETION_DAYS * 24 * 60 * 60 * 1000

/** Mobil testleri için tutulan test hesabı (CLAUDE.md kural 10) taramaya girmez. */
export const PROFILE_EXPIRY_EXEMPT_USERNAMES = ['testermobilapp'] as const

export interface CompletionInput {
  avatar_url?: string | null
  social_links?: Record<string, string | null | undefined> | null
  /** Kullanıcının social_accounts tablosunda kaydı var mı (doğrulanmış ya da değil). */
  hasSocialAccount?: boolean
}

export function hasSocialLink(links: CompletionInput['social_links']): boolean {
  return Object.values(links ?? {}).some((v) => typeof v === 'string' && v.trim().length > 0)
}

/** Onay için eksik olanlar (boşsa profil tamam). */
export function missingForApproval(input: CompletionInput): string[] {
  const missing: string[] = []
  if (!input.hasSocialAccount && !hasSocialLink(input.social_links)) missing.push('Sosyal medya hesabı')
  if (!input.avatar_url || !input.avatar_url.trim()) missing.push('Profil fotoğrafı / logo')
  return missing
}

/** Profilin tamamlanması gereken son an. */
export function completionDeadline(createdAt: string | Date): Date {
  return new Date(new Date(createdAt).getTime() + PROFILE_COMPLETION_MS)
}

export function formatDeadline(date: Date): string {
  return date.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', timeZone: 'Europe/Istanbul' })
}
