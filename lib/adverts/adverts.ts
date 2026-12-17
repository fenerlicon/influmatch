// İlan ve başvuru işlemlerinin ortak çekirdeği (web sunucu aksiyonları ve mobil uçlar). Kullanıcının kendi
// istemcisiyle çalışır; RLS ve DB kuralları (son başvuru günü, kabul edilmiş başvurunun silinememesi vb.) aynen uygulanır.
//
// BU DOSYA KASITLI OLARAK 'use server' DEĞİLDİR: istemciden çağrılamamalıdır.

import { advertApplicationLimitReached } from '@/lib/discovery/brand-limits'
import type { SupabaseClient } from '@supabase/supabase-js'
import { createSupabaseAdminClient } from '@/utils/supabase/admin'
import { storagePathFromPublicUrl } from '@/lib/account/account-deletion'
import { displayNameOf, notifyUser } from '@/lib/notifications/notify'
import { hasVerifiedSocialAccount, SOCIAL_VERIFICATION_REQUIRED } from '@/lib/verification/creator-verification'
import { createCollaborationFor, hasActiveCollaboration } from '@/lib/collaborations/collaborations'
import { advertQuotaError, brandLimitErrorFromDb, getAdvertQuota } from '@/lib/discovery/brand-limits'
import { dispatchInstantAdvertAlerts } from '@/lib/adverts/advert-alerts'
import { runInBackground } from '@/lib/platform/background'
import { ANSWER_MAX_LENGTH, isQuestionRequired, type AdvertAnswer, type AdvertQuestion } from '@/lib/adverts/adverts-shared'
import { ADVERT_GENERAL_CATEGORY, isAdvertCategoryKey } from '@/utils/categories'
import { trustErrorFromDb, trustGateFor } from '@/lib/collaborations/collaboration-trust'

export type AdvertStatus = 'open' | 'paused' | 'closed'
export type ApplicationStatus = 'pending' | 'shortlisted' | 'rejected' | 'accepted'

// Çağıranlar sonucu result.error / result.success ile okuyabilsin diye iki dal da diğer alanı isteğe bağlı taşır.
// eslint-disable-next-line @typescript-eslint/ban-types
type Result<T = {}> = ({ success: true; error?: undefined } & T) | { error: string; success?: undefined }

export interface SaveAdvertInput {
  id?: string
  title: string
  summary: string
  category?: string | null
  brand_name?: string | null
  platforms?: string[]
  deliverables?: string[]
  budget_currency?: string | null
  budget_min?: number | null
  budget_max?: number | null
  location?: string | null
  hero_image: string | null
  deadline?: string | null
  status?: string
  description?: string
  payment_type?: string
  custom_questions?: unknown[]
}

/** Kapak görseli yalnızca kendi kovamızdaki bir adres olabilir (dış adres / başka kova kabul edilmez). */
export function isAllowedHeroImage(url: string | null | undefined, currentUrl?: string | null) {
  if (!url) return false
  if (currentUrl && url === currentUrl) return true
  const location = storagePathFromPublicUrl(url)
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/+$/, '')
  return !!base && url.startsWith(`${base}/`) && location?.bucket === 'advert-hero-images' && !location.path.includes('..')
}

/**
 * Aktif ilan sınırı (ücretsiz marka; bayrak kapalıyken kota null döner). İlan açık olarak oluşturulurken ya da
 * kapalı/duraklatılmış ilan yeniden açılırken çağrılır. Sayım okunamazsa DB tetikleyicisi yedek olarak uygular.
 */
async function openAdvertLimitError(userId: string): Promise<string | null> {
  try {
    return advertQuotaError(await getAdvertQuota(userId))
  } catch (error) {
    console.error('[adverts] quota read error', error)
    return null
  }
}

const MAX_QUESTIONS = 5
const QUESTION_TYPES = ['text', 'single_select', 'multiple_choice']

/** Virgülle girilen liste alanları (platform, teslimat): yalnızca metin, kırpılmış, en fazla 15 öğe. */
function cleanList(value: unknown): string[] {
  if (!Array.isArray(value)) return []
  return value
    .filter((item): item is string => typeof item === 'string')
    .map((item) => item.trim().slice(0, 80))
    .filter(Boolean)
    .slice(0, 15)
}

/**
 * Başvuranlara sorular (web formu ve mobil form aynı şekli gönderir). İstemciden gelen JSON olduğu gibi
 * yazılmaz: en fazla 5 soru, bilinen türler, seçenekli sorularda en az 2 seçenek.
 */
function cleanQuestions(value: unknown[]): { questions: Array<{ id: string; type: string; question: string; options: string[]; required: boolean }> } | { error: string } {
  const questions = value.slice(0, MAX_QUESTIONS + 1).map((raw, index) => {
    const q = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>
    const type = QUESTION_TYPES.includes(q.type as string) ? (q.type as string) : 'text'
    return {
      id: typeof q.id === 'string' && q.id.trim() ? q.id.trim().slice(0, 64) : `q${index + 1}-${Date.now()}`,
      type,
      question: typeof q.question === 'string' ? q.question.trim().slice(0, 300) : '',
      options: type === 'text' ? [] : cleanList(q.options).slice(0, 10),
      // Alan gönderilmezse zorunlu (eski sorular ve eski istemciler).
      required: q.required !== false,
    }
  }).filter((q) => q.question)
  if (questions.length > MAX_QUESTIONS) return { error: `En fazla ${MAX_QUESTIONS} soru ekleyebilirsin.` }
  if (questions.some((q) => q.type !== 'text' && q.options.length < 2)) return { error: 'Seçenekli sorularda en az 2 seçenek olmalı.' }
  return { questions }
}

function cleanNumber(value: unknown): number | null {
  if (value === null || value === undefined || value === '') return null
  const n = Number(value)
  return Number.isFinite(n) && n >= 0 && n <= 100_000_000 ? n : null
}

export async function saveAdvertAs(supabase: SupabaseClient, userId: string, input: SaveAdvertInput): Promise<Result<{ id: string }>> {
  const title = input.title?.trim() ?? ''
  const summary = input.summary?.trim() ?? ''
  if (!title || title.length > 150) return { error: 'İlan başlığı 1-150 karakter olmalı.' }
  if (!summary) return { error: 'İlan özeti gereklidir.' }
  if (!input.hero_image?.trim()) return { error: 'İlan kapak fotoğrafı yüklenmesi zorunludur.' }

  const { data: profile } = await supabase.from('users').select('role, verification_status').eq('id', userId).maybeSingle()
  if (profile?.role !== 'brand') return { error: 'İlanları yalnızca marka hesapları oluşturabilir.' }
  if (profile.verification_status !== 'verified') {
    return { error: 'Hesabınız henüz onaylanmadı. İlan oluşturabilmek için hesabınızın onaylanması gerekmektedir.' }
  }

  let currentHero: string | null = null
  let currentStatus: string | null = null
  let currentCategory: string | null = null
  if (input.id) {
    const { data: existing } = await supabase.from('advert_projects').select('hero_image, status, category').eq('id', input.id).eq('brand_user_id', userId).maybeSingle()
    if (!existing) return { error: 'İlan bulunamadı veya düzenleme yetkiniz yok.' }
    currentHero = existing.hero_image as string | null
    currentStatus = existing.status as string | null
    currentCategory = existing.category as string | null
  }
  if (!isAllowedHeroImage(input.hero_image, currentHero)) {
    return { error: 'Kapak fotoğrafı geçersiz. Lütfen görseli yeniden yükleyin.' }
  }

  const budgetMin = cleanNumber(input.budget_min)
  const budgetMax = cleanNumber(input.budget_max)
  if (budgetMin !== null && budgetMax !== null && budgetMin > budgetMax) {
    return { error: 'En düşük bütçe en yüksek bütçeden büyük olamaz.' }
  }
  const deadline = typeof input.deadline === 'string' ? input.deadline.trim().slice(0, 10) : ''
  if (deadline && (!/^\d{4}-\d{2}-\d{2}$/.test(deadline) || Number.isNaN(Date.parse(deadline)))) {
    return { error: 'Son başvuru tarihi YYYY-AA-GG biçiminde olmalı.' }
  }
  const currency = typeof input.budget_currency === 'string' ? input.budget_currency.trim().toUpperCase() : ''
  if (currency && !/^[A-Z]{3}$/.test(currency)) return { error: 'Para birimi geçersiz.' }
  const questions = Array.isArray(input.custom_questions) ? cleanQuestions(input.custom_questions) : null
  if (questions && 'error' in questions) return { error: questions.error }
  if (questions && new Set(questions.questions.map((q) => q.id)).size !== questions.questions.length) {
    return { error: 'Soru kimlikleri tekrar ediyor. Formu yenileyip tekrar dene.' }
  }

  // Güncellemede yalnızca gönderilen alanlar yazılır (mobil form web'deki tüm alanları taşımıyor;
  // gönderilmeyen platform/teslimat vb. varsayılanlarla ezilmesin). Yeni ilanda varsayılanlar uygulanır.
  const has = (key: keyof SaveAdvertInput) => !input.id || key in input
  // Kategori listeden seçilir (influencer kategorisi ya da "Genel", 3.7-S5). Düzenlemede eski serbest metin
  // değer değiştirilmeden kalabilir; yeni değer listeden olmalı.
  let category: string | undefined
  if (has('category')) {
    const raw = typeof input.category === 'string' ? input.category.trim() : ''
    if (!raw) category = ADVERT_GENERAL_CATEGORY
    else if (isAdvertCategoryKey(raw) || (input.id && raw === currentCategory)) category = raw
    else return { error: 'Kategori listeden seçilmeli.' }
  }

  const row: Record<string, unknown> = { title, summary, hero_image: input.hero_image, brand_user_id: userId, brand_id: userId }
  if (category !== undefined) row.category = category
  if (has('brand_name')) row.brand_name = input.brand_name?.trim() || null
  if (has('platforms')) row.platforms = cleanList(input.platforms)
  if (has('deliverables')) row.deliverables = cleanList(input.deliverables)
  if (has('budget_currency')) row.budget_currency = currency || 'TRY'
  if (has('budget_min')) row.budget_min = budgetMin
  if (has('budget_max')) row.budget_max = budgetMax
  if (has('location')) row.location = (typeof input.location === 'string' && input.location.trim().slice(0, 80)) || 'Uzaktan'
  if (has('deadline')) row.deadline = deadline || null

  // Açıklama gönderilmezse güncellemede mevcut açıklama ezilmez, yeni ilanda boş başlar.
  if (input.description !== undefined) row.description = input.description?.trim() || ''
  else if (!input.id) row.description = ''
  // Web formundaki "Diğer" ödeme türü de korunur (önceden nakde çevriliyordu, 3.7-S7).
  if (input.payment_type) row.payment_type = ['barter', 'other'].includes(input.payment_type) ? input.payment_type : 'cash'
  // Boş dizi de yazılır: markanın tüm soruları silmesi güncellemeye yansısın.
  if (questions) row.custom_questions = questions.questions
  if (input.status && ['open', 'paused', 'closed'].includes(input.status)) row.status = input.status

  if (input.id) {
    if (row.status === 'open' && currentStatus !== 'open') {
      const limitError = await openAdvertLimitError(userId)
      if (limitError) return { error: limitError }
    }
    const { error } = await supabase.from('advert_projects').update(row).eq('id', input.id).eq('brand_user_id', userId)
    if (error) {
      console.error('[saveAdvert] update error', error.message)
      return { error: brandLimitErrorFromDb(error.message) ?? 'İlan güncellenemedi. Lütfen tekrar deneyin.' }
    }
    return { success: true, id: input.id }
  }

  // Güvenli iş birliği (2026-11-23): taahhüt onaylanmadan ya da hesap incelemede / askıdayken yeni ilan açılamaz.
  // Hata metni COMMITMENT_REQUIRED_ERROR ise arayüz taahhüt penceresini açar.
  const gate = await trustGateFor(userId, 'advert')
  if (gate) return { error: gate.error }

  const limitError = await openAdvertLimitError(userId)
  if (limitError) return { error: limitError }

  row.status = 'open'
  const { data: created, error } = await supabase.from('advert_projects').insert(row).select('id').single()
  if (error || !created) {
    console.error('[saveAdvert] insert error', error?.message)
    return { error: brandLimitErrorFromDb(error?.message) ?? trustErrorFromDb(error?.message)?.error ?? 'İlan oluşturulamadı. Lütfen tekrar deneyin.' }
  }
  // Anlık ilan alarmı (Spotlight influencer'lar, 3.15-S1): yanıt beklemeden arka planda; kalanları saatlik görev tamamlar.
  await runInBackground('instant-advert-alerts', () => dispatchInstantAdvertAlerts(created.id as string))
  return { success: true, id: created.id as string }
}

export async function updateAdvertStatusAs(supabase: SupabaseClient, userId: string, advertId: string, status: AdvertStatus): Promise<Result> {
  if (!['open', 'paused', 'closed'].includes(status)) return { error: 'Geçersiz durum.' }
  if (status === 'open') {
    const { data: current } = await supabase.from('advert_projects').select('status').eq('id', advertId).eq('brand_user_id', userId).maybeSingle()
    if (current && current.status !== 'open') {
      const limitError = await openAdvertLimitError(userId)
      if (limitError) return { error: limitError }
    }
  }
  const { data, error } = await supabase
    .from('advert_projects')
    .update({ status })
    .eq('id', advertId)
    .eq('brand_user_id', userId)
    .select('id')
  if (error) {
    console.error('[updateAdvertStatus] error', error.message)
    return { error: brandLimitErrorFromDb(error.message) ?? 'Durum güncellenemedi. Lütfen tekrar deneyin.' }
  }
  if (!data || data.length === 0) return { error: 'İlan bulunamadı veya yetkiniz yok.' }
  return { success: true }
}

export async function deleteAdvertAs(supabase: SupabaseClient, userId: string, advertId: string): Promise<Result> {
  const { data: advert } = await supabase
    .from('advert_projects')
    .select('id, hero_image')
    .eq('id', advertId)
    .eq('brand_user_id', userId)
    .maybeSingle()
  if (!advert) return { error: 'İlan bulunamadı veya silme yetkiniz yok.' }

  const { error } = await supabase.from('advert_projects').delete().eq('id', advertId).eq('brand_user_id', userId)
  if (error) {
    // Kabul edilmiş başvurusu olan ilanı DB silmez (check_advert_project_deletion); mesajı kullanıcıya iletilir.
    const blocked = /Kabul edilmiş başvurusu/.test(error.message)
    console.error('[deleteAdvert] error', error.message)
    return { error: blocked ? 'Kabul edilmiş başvurusu olan bir ilanı silemezsiniz; ilanı kapatabilirsiniz.' : 'İlan silinemedi. Lütfen tekrar deneyin.' }
  }

  // İlan silindikten sonra kapak görseli kaldırılır (silme başarısızsa görsel kaybolmasın).
  const stored = storagePathFromPublicUrl(advert.hero_image as string | null)
  if (stored?.bucket === 'advert-hero-images') {
    const { error: removeError } = await supabase.storage.from('advert-hero-images').remove([stored.path])
    if (removeError) console.error('[deleteAdvert] image delete error', removeError.message)
  }
  return { success: true }
}

export interface ApplyInput {
  advertId: string
  coverLetter: string
  deliverableIdea?: string | null
  budgetExpectation?: number | string | null
  /** Markanın sorularına yanıtlar: soru kimliği → metin (metin sorusu) ya da seçenek(ler). */
  answers?: unknown
}

/**
 * Başvuru yanıtlarını ilanın sorularına göre doğrular (3.7-S6): zorunlu sorular boş olamaz, tek seçimde tek seçenek,
 * çoklu seçimde seçenekler ilandaki listeden olmalı, metin en fazla ANSWER_MAX_LENGTH karakter. İlanda olmayan
 * soru kimlikleri yok sayılır. Soru metni yanıtla birlikte saklanır.
 */
export function validateAnswers(questionsRaw: unknown, input: unknown): { answers: AdvertAnswer[] } | { error: string } {
  const questions = (Array.isArray(questionsRaw) ? questionsRaw : []).filter(
    (q): q is AdvertQuestion => !!q && typeof q === 'object' && typeof (q as AdvertQuestion).question === 'string' && !!(q as AdvertQuestion).question.trim(),
  )
  if (!questions.length) return { answers: [] }
  const given = input && typeof input === 'object' && !Array.isArray(input) ? (input as Record<string, unknown>) : {}
  const answers: AdvertAnswer[] = []
  for (const [index, q] of questions.entries()) {
    const label = `${index + 1}. soru`
    const raw = typeof q.id === 'string' ? given[q.id] : undefined
    const options = (Array.isArray(q.options) ? q.options : []).filter((o): o is string => typeof o === 'string' && !!o.trim())
    const type = q.type === 'single_select' || q.type === 'multiple_choice' ? q.type : 'text'
    let answer: string | string[] | null = null
    if (type === 'text') {
      const text = typeof raw === 'string' ? raw.trim() : ''
      if (text.length > ANSWER_MAX_LENGTH) return { error: `${label}: yanıt en fazla ${ANSWER_MAX_LENGTH} karakter olabilir.` }
      if (text) answer = text
    } else if (type === 'single_select') {
      const choice = typeof raw === 'string' ? raw.trim() : Array.isArray(raw) && raw.length === 1 && typeof raw[0] === 'string' ? raw[0].trim() : ''
      if (choice && !options.includes(choice)) return { error: `${label}: seçenek geçersiz. Sayfayı yenileyip tekrar dene.` }
      if (choice) answer = choice
    } else {
      const list = Array.isArray(raw) ? raw : typeof raw === 'string' && raw ? [raw] : []
      if (list.some((c) => typeof c !== 'string' || !options.includes(c.trim()))) {
        return { error: `${label}: seçenek geçersiz. Sayfayı yenileyip tekrar dene.` }
      }
      // İlandaki sırayla, tekrarsız.
      const picked = options.filter((o) => list.some((c) => (c as string).trim() === o))
      if (picked.length) answer = picked
    }
    if (answer === null) {
      if (isQuestionRequired(q)) return { error: `${label} yanıtlanmalı: "${q.question.trim().slice(0, 80)}"` }
      continue
    }
    answers.push({ id: String(q.id ?? `q${index + 1}`), question: q.question.trim(), type, answer })
  }
  return { answers }
}

export async function applyToAdvertAs(supabase: SupabaseClient, userId: string, input: ApplyInput): Promise<Result> {
  if (!input.advertId) return { error: 'İlan bulunamadı.' }

  const { data: profile } = await supabase.from('users').select('role, verification_status').eq('id', userId).maybeSingle()
  if (profile?.role !== 'influencer') return { error: 'İlanlara yalnızca influencer hesapları başvurabilir.' }
  if (profile.verification_status !== 'verified') {
    return { error: 'Hesabınız henüz onaylanmadı. İlanlara başvurabilmek için hesabınızın onaylanması gerekmektedir.' }
  }
  if (!(await hasVerifiedSocialAccount(supabase, userId))) return { error: SOCIAL_VERIFICATION_REQUIRED }
  // Güvenli iş birliği (2026-11-23): hesap incelemede / askıdayken yeni başvuru yapılamaz.
  const gate = await trustGateFor(userId, 'application')
  if (gate) return { error: gate.error }

  const coverLetter = input.coverLetter?.trim() ?? ''
  if (!coverLetter) return { error: 'Kısa bir niyet mesajı paylaşmalısınız.' }
  if (coverLetter.length > 3000) return { error: 'Niyet mesajı en fazla 3000 karakter olabilir.' }

  const { data: advert } = await supabase
    .from('advert_projects')
    .select('id, status, deadline, title, brand_user_id, custom_questions')
    .eq('id', input.advertId)
    .maybeSingle()
  if (!advert) return { error: 'İlan bilgisi alınamadı.' }
  if (advert.status !== 'open') return { error: 'Bu ilan artık başvuruya kapalı.' }

  // Son başvuru günü dahil (Türkiye saatiyle); DB politikası da aynı kuralı uygular.
  const todayIstanbul = new Date().toLocaleDateString('en-CA', { timeZone: 'Europe/Istanbul' })
  if (advert.deadline && (advert.deadline as string) < todayIstanbul) return { error: 'Bu ilanın son başvuru tarihi geçti.' }

  const checked = validateAnswers(advert.custom_questions, input.answers)
  if ('error' in checked) return { error: checked.error }

  // İlan başvuru sınırı (2026-11-24; markanın paketine göre, bayrak kapalıyken yok).
  if (await advertApplicationLimitReached(advert.brand_user_id as string | null, advert.id as string)) {
    return { error: 'Bu ilan başvuru sınırına ulaştı; yeni başvuru alınmıyor.' }
  }

  const { error } = await supabase.from('advert_applications').insert({
    advert_id: input.advertId,
    influencer_id: userId,
    influencer_user_id: userId,
    cover_letter: coverLetter,
    deliverable_idea: input.deliverableIdea?.toString().trim() || null,
    budget_expectation: cleanNumber(input.budgetExpectation),
    answers: checked.answers.length ? checked.answers : null,
  })
  if (error) {
    if (error.code === '23505') return { error: 'Bu ilana zaten başvurdunuz.' }
    const trustError = trustErrorFromDb(error.message)
    if (trustError) return { error: trustError.error }
    console.error('[applyToAdvert] insert error', error.message)
    return { error: 'Başvuru kaydedilemedi. Lütfen tekrar deneyin.' }
  }

  if (advert.brand_user_id) {
    const admin = createSupabaseAdminClient()
    const influencerName = await displayNameOf(admin, userId)
    await notifyUser(
      {
        userId: advert.brand_user_id as string,
        event: 'application_new',
        title: 'İlanınıza yeni başvuru',
        message: `${influencerName}, "${advert.title ?? 'ilanınıza'}" ilanına başvurdu.`,
        link: '/dashboard/brand/advert?tab=applications',
      },
      admin,
    )
  }
  return { success: true }
}

export async function cancelApplicationAs(supabase: SupabaseClient, userId: string, applicationId: string): Promise<Result> {
  if (!applicationId) return { error: 'Başvuru bulunamadı.' }
  const { data: application } = await supabase
    .from('advert_applications')
    .select('id, status, influencer_id, influencer_user_id')
    .eq('id', applicationId)
    .maybeSingle()
  if (!application) return { error: 'Başvuru bulunamadı.' }
  if (application.influencer_id !== userId && application.influencer_user_id !== userId) {
    return { error: 'Bu başvuruyu iptal etme yetkiniz yok.' }
  }

  // Yalnızca bekleyen başvuru geri çekilebilir; DB kuralı da kabul edilmiş / ön listedeki başvuruyu silmez.
  if (application.status !== 'pending') {
    return {
      error:
        application.status === 'accepted'
          ? 'Kabul edilen bir başvuruyu geri çekemezsiniz.'
          : application.status === 'shortlisted'
            ? 'Ön listeye alınan bir başvuruyu geri çekemezsiniz. Marka ile mesajlaşarak iletebilirsiniz.'
            : 'Bu başvuru geri çekilemez.',
    }
  }

  const { data: deleted, error } = await supabase.from('advert_applications').delete().eq('id', applicationId).select('id')
  if (error || !deleted || deleted.length === 0) {
    if (error) console.error('[cancelApplication] delete error', error)
    return { error: 'Başvuru geri çekilemedi. Lütfen tekrar deneyin.' }
  }
  return { success: true }
}

export async function updateApplicationStatusAs(
  supabase: SupabaseClient,
  userId: string,
  applicationId: string,
  status: ApplicationStatus,
): Promise<Result> {
  if (!['pending', 'shortlisted', 'rejected', 'accepted'].includes(status)) return { error: 'Geçersiz durum.' }

  const { data: application } = await supabase
    .from('advert_applications')
    .select('id, advert_id, status, influencer_id, influencer_user_id')
    .eq('id', applicationId)
    .maybeSingle()
  if (!application) return { error: 'Başvuru bulunamadı.' }

  const { data: advert } = await supabase.from('advert_projects').select('id, brand_user_id, title').eq('id', application.advert_id).maybeSingle()
  if (!advert) return { error: 'İlan bulunamadı.' }
  if (advert.brand_user_id !== userId) return { error: 'Bu başvuruyu güncelleme yetkiniz yok.' }

  // Kabulle açılan iş birliği sürerken başvuru geri alınamaz; önce iş birliği iptal edilir (tek iptal yolu).
  if (application.status === 'accepted' && status !== 'accepted' && (await hasActiveCollaboration('application', applicationId))) {
    return { error: 'Bu başvuru için iş birliği sürüyor. Vazgeçmek için İşler sayfasından işi iptal edin.' }
  }

  const { data: updated, error } = await supabase.from('advert_applications').update({ status }).eq('id', applicationId).select('id')
  if (error) {
    console.error('[updateApplicationStatus] update error:', error)
    return { error: 'Durum güncellenemedi. Lütfen tekrar deneyin.' }
  }
  if (!updated || updated.length === 0) return { error: 'Bu başvuruyu güncelleme yetkiniz yok.' }

  const influencerId = (application.influencer_user_id ?? application.influencer_id) as string | null

  // Kabul edilen başvuru ortak iş birliği akışına geçer; görüşme için başvurunun sohbet odası açılır.
  if (status === 'accepted' && application.status !== 'accepted' && influencerId) {
    const room = await openApplicationRoomAs(supabase, userId, applicationId)
    await createCollaborationFor({
      source: 'application',
      sourceId: applicationId,
      brandId: userId,
      influencerId,
      title: advert.title as string | null,
      roomId: room.success ? room.roomId : null,
    })
  }

  // Başvuru sonucu influencer'a bildirilir (geri alma, yani tekrar beklemeye çekme bildirilmez).
  if (status !== 'pending' && status !== application.status && influencerId) {
    const advertTitle = advert.title ? `"${advert.title}"` : 'ilan'
    const copy = {
      shortlisted: { title: 'Başvurunuz ön listeye alındı', message: `${advertTitle} başvurunuz ön listeye alındı.`, type: 'success' as const },
      accepted: { title: 'Başvurunuz kabul edildi', message: `${advertTitle} başvurunuz kabul edildi. Marka sizinle iletişime geçecek.`, type: 'success' as const },
      rejected: { title: 'Başvurunuz sonuçlandı', message: `${advertTitle} başvurunuz bu kez olumlu sonuçlanmadı.`, type: 'info' as const },
    }[status]
    await notifyUser({ userId: influencerId, event: 'application_status', link: '/dashboard/influencer/advert', ...copy })
  }
  return { success: true }
}

/** Başvuruya ait sohbet odasını açar veya mevcut olanı döner (marka ya da başvuran). */
export async function openApplicationRoomAs(supabase: SupabaseClient, userId: string, applicationId: string): Promise<Result<{ roomId: string }>> {
  const { data: application } = await supabase
    .from('advert_applications')
    .select('id, advert_id, influencer_id, influencer_user_id')
    .eq('id', applicationId)
    .maybeSingle()
  if (!application) return { error: 'Başvuru bulunamadı.' }

  const { data: advert } = await supabase.from('advert_projects').select('id, brand_user_id').eq('id', application.advert_id).maybeSingle()
  if (!advert) return { error: 'İlan bulunamadı.' }

  const influencerId = (application.influencer_id || application.influencer_user_id) as string
  const brandId = advert.brand_user_id as string
  if (userId !== brandId && userId !== influencerId) return { error: 'Bu başvuruya erişim yetkiniz yok.' }

  // Yalnızca bu başvuruya ait oda yeniden kullanılır.
  const { data: existing } = await supabase.from('rooms').select('id').eq('advert_application_id', applicationId).limit(1).maybeSingle()
  if (existing?.id) return { success: true, roomId: existing.id as string }

  const { data: room, error } = await supabase
    .from('rooms')
    .insert({ brand_id: brandId, influencer_id: influencerId, advert_application_id: applicationId })
    .select('id')
    .single()
  if (error || !room) {
    console.error('[openApplicationRoom] insert error', error?.message)
    return { error: 'Sohbet açılamadı. Lütfen tekrar deneyin.' }
  }
  // Başvuru durumu burada değiştirilmez.
  return { success: true, roomId: room.id as string }
}
