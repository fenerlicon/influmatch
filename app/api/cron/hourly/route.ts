import { NextResponse } from 'next/server'
import { createSupabaseAdminClient } from '@/utils/supabase/admin'
import { runApiKeyHealthCheck } from '@/lib/platform/api-key-health'
import { expireSpotlights } from '@/lib/spotlight/spotlight-expiry'
import { sweepBlueTicks } from '@/lib/badges/blue-tick'
import { sweepMillionClub } from '@/lib/badges/million-club'
import { sweepActivityBadges } from '@/lib/badges/activity-badges'
import { sweepOfficialBusiness } from '@/lib/badges/official-business'
import { refreshStaleAccounts } from '@/lib/profile/social-stats'
import { autoCompleteCollaborations } from '@/lib/collaborations/collaborations'
import { expireStaleOffers } from '@/lib/offers/offers'
import { resetExpiredAvailability } from '@/lib/profile/availability'
import { processAdvertAlerts } from '@/lib/adverts/advert-alerts'
import { processDueMetrics } from '@/lib/collaborations/post-metrics'
import { processDueTaskMeasurements } from '@/lib/tasks/tasks'
import { sweepFounderBadges } from '@/lib/badges/founder-badge'
import { runBillingJobs } from '@/lib/payments/billing-jobs'
import { processPaymentReminders } from '@/lib/collaborations/collaboration-trust'
import { escalateOverdueDisputes } from '@/lib/collaborations/collaboration-disputes'
import { sweepTrustBadges } from '@/lib/badges/trust-badges'
import { sweepInflucashCollaborations } from '@/lib/influcash/influcash'
import { rejectExpiredIncompleteProfiles } from '@/lib/account/incomplete-profiles'
import { purgeTaxDocuments } from '@/lib/verification/brand-verification'
import { purgeExpiredShipping } from '@/lib/collaborations/collaboration-shipping'
import { purgeOrphanAvatars, shrinkLargeAvatars } from '@/lib/platform/storage-maintenance'

export const dynamic = 'force-dynamic'
export const maxDuration = 60

/** Bir kazıma en fazla ~45 sn; 60 sn sınırının altında kalmak için yeni koşu bu süreden sonra başlamaz. */
const HOURLY_STATS_START_BUDGET_MS = 10_000

/**
 * SAATLİK BAKIM GÖREVİ.
 * Vercel Hobby planı saatlik cron'a izin vermediği için Supabase pg_cron tarafından çağrılır
 * (kurulum: supabase/cron/hourly_jobs.sql). İstek "Authorization: Bearer <CRON_SECRET>" taşımalıdır.
 *
 * - Apify anahtarlarının sağlık ve kredi kontrolü; sorun varsa admin'e özet e-posta.
 * - Mavi tik kuralının yeniden değerlendirilmesi (Spotlight süresi dolanlar, eşiğin altına düşenler).
 * - Sarı tik (Resmi İşletme) kurala göre eşitlenir; geri alınana bildirim gider.
 * - Milyon Kulübü rozeti (doğrulanmış hesapta 1M+ takipçi) ve etkinlik rozetleri (lib/badges/activity-badges.ts).
 * - Kurucu Üye rozeti: 0₺ kampanyası son tarihine kadar doğrulanan hesaplara (lib/badges/founder-badge.ts; geri alınmaz).
 * - Yayın linkine 7 gün yanıt verilmeyen iş birlikleri otomatik tamamlanır (lib/collaborations/collaborations.ts).
 * - 7 gün yanıtlanmayan teklifler "Süresi doldu" olur, markaya bildirim gider (lib/offers/offers.ts).
 * - Yeni açılan ilanlar influencer ilan alarmlarıyla eşleştirilir (lib/adverts/advert-alerts.ts).
 * - Kayıttan 14 gün sonra profili hâlâ eksik (fotoğraf / logo ya da sosyal hesap yok) ve onay bekleyen hesaplar reddedilir;
 *   neden + itiraz hakkıyla (lib/account/incomplete-profiles.ts). Tur başına en fazla 20 hesap.
 * - Yayınlanan teslimatların gönderi ölçümleri (sonuç raporu, lib/collaborations/post-metrics.ts): tek Apify koşusu, en fazla 10 gönderi.
 * - Güvenli iş birliği (lib/collaborations/collaboration-trust.ts, lib/collaborations/collaboration-disputes.ts, lib/badges/trust-badges.ts): ödeme / teyit hatırlatmaları,
 *   7 gün yanıtsız anlaşmazlıkların incelemeye alınması, Zamanında Ödeme / Teslim rozetleri. Tablolar yoksa atlanır.
 * - Depo bakımı (lib/platform/storage-maintenance.ts): sahipsiz avatarlar silinir, eski büyük avatarlar küçültülür (Supabase 1 GB sınırı).
 * - Abonelikler (lib/payments/billing-jobs.ts): kaçan iyzico/mağaza bildirimleri, ödemesi alınamayanların ek süre sonu,
 *   hatırlatmalar, 0₺ dönemi Pro dağıtımı. İstatistikle paralel, kendi süre bütçesiyle (45. saniyede durur).
 */
export async function GET(req: Request) {
  const startedAt = Date.now()
  const cronSecret = process.env.CRON_SECRET
  if (!cronSecret || req.headers.get('authorization') !== `Bearer ${cronSecret}`) {
    return new NextResponse('Unauthorized', { status: 401 })
  }

  const admin = createSupabaseAdminClient()
  if (!admin) {
    return NextResponse.json({ error: 'SUPABASE_SERVICE_ROLE_KEY eksik.' }, { status: 500 })
  }

  const result: Record<string, unknown> = {}

  try {
    const report = await runApiKeyHealthCheck(admin, { sendEmail: true })
    result.apiKeys = {
      hasProblems: report.hasProblems,
      email: report.email,
      providers: report.providers.map(({ problemKeys, ...summary }) => ({
        ...summary,
        problems: problemKeys.map((k) => `${k.label}: ${k.status}`),
      })),
      resend: { level: report.resend.level, problems: report.resend.problems, warnings: report.resend.warnings },
    }
  } catch (error) {
    console.error('[cron/hourly] API anahtar kontrolü başarısız:', error)
    result.apiKeysError = error instanceof Error ? error.message : String(error)
  }

  // Mavi tik Spotlight'a bağlı olduğu için süresi dolan üyelikler tik taramasından önce kapatılır.
  try {
    const spotlight = await expireSpotlights(admin)
    result.spotlight = { expired: spotlight.expired.length, unverified: spotlight.unverified.length }
  } catch (error) {
    console.error('[cron/hourly] Spotlight süre kontrolü başarısız:', error)
    result.spotlightError = error instanceof Error ? error.message : String(error)
  }

  try {
    result.blueTicks = await sweepBlueTicks(admin)
  } catch (error) {
    console.error('[cron/hourly] Mavi tik değerlendirmesi başarısız:', error)
    result.blueTicksError = error instanceof Error ? error.message : String(error)
  }

  try {
    result.officialBusiness = await sweepOfficialBusiness(admin)
  } catch (error) {
    console.error('[cron/hourly] Sarı tik değerlendirmesi başarısız:', error)
    result.officialBusinessError = error instanceof Error ? error.message : String(error)
  }

  try {
    result.millionClub = await sweepMillionClub(admin)
  } catch (error) {
    console.error('[cron/hourly] Milyon Kulübü değerlendirmesi başarısız:', error)
    result.millionClubError = error instanceof Error ? error.message : String(error)
  }

  try {
    result.activityBadges = await sweepActivityBadges(admin)
  } catch (error) {
    console.error('[cron/hourly] Etkinlik rozetleri değerlendirilemedi:', error)
    result.activityBadgesError = error instanceof Error ? error.message : String(error)
  }

  try {
    result.trustBadges = await sweepTrustBadges(admin)
  } catch (error) {
    console.error('[cron/hourly] Zamanında Ödeme / Teslim rozetleri değerlendirilemedi:', error)
    result.trustBadgesError = error instanceof Error ? error.message : String(error)
  }

  // Tur başına en fazla 100 kişi (ilk çalıştırmada birikmiş hesaplar); istatistik yenilemesinin başlama bütçesini korumak için süre sınırlı.
  try {
    result.founderBadges = await sweepFounderBadges(admin, { limit: 100, deadline: startedAt + 8_000 })
  } catch (error) {
    console.error('[cron/hourly] Kurucu Üye taraması başarısız:', error)
    result.founderBadgesError = error instanceof Error ? error.message : String(error)
  }

  // Kısa veritabanı işi; istatistik yenilemesinden önce, toplam süre bütçesini aşmayacak şekilde.
  try {
    result.collaborations = await autoCompleteCollaborations(admin, { limit: 25, deadline: startedAt + 40_000 })
  } catch (error) {
    console.error('[cron/hourly] İş birliği otomatik tamamlama başarısız:', error)
    result.collaborationsError = error instanceof Error ? error.message : String(error)
  }

  // Güvenli iş birliği (2026-11-23): kısa veritabanı işleri, kendi süre sınırlarıyla.
  try {
    result.disputes = await escalateOverdueDisputes(admin, { limit: 25, deadline: startedAt + 40_000 })
  } catch (error) {
    console.error('[cron/hourly] Anlaşmazlık süre kontrolü başarısız:', error)
    result.disputesError = error instanceof Error ? error.message : String(error)
  }
  try {
    result.paymentReminders = await processPaymentReminders(admin, { limit: 40, deadline: startedAt + 40_000 })
  } catch (error) {
    console.error('[cron/hourly] Ödeme hatırlatmaları başarısız:', error)
    result.paymentRemindersError = error instanceof Error ? error.message : String(error)
  }

  // Influcash (2026-11-23): iki tarafça teyitli ödemelerin kaçan kazanımları (bayrak kapalıyken atlanır).
  try {
    result.influcash = await sweepInflucashCollaborations(admin, { limit: 50, deadline: startedAt + 40_000 })
  } catch (error) {
    console.error('[cron/hourly] Influcash taraması başarısız:', error)
    result.influcashError = error instanceof Error ? error.message : String(error)
  }

  try {
    result.offerExpiry = await expireStaleOffers(admin, { limit: 50, deadline: startedAt + 40_000 })
  } catch (error) {
    console.error('[cron/hourly] Teklif süresi kontrolü başarısız:', error)
    result.offerExpiryError = error instanceof Error ? error.message : String(error)
  }

  // Bitiş tarihi geçen "Şu an dolu" durumları (okuma zaten geçmiş tarihi "İş alıyorum" sayar; bu yalnızca temizlik).
  try {
    result.availability = await resetExpiredAvailability(admin)
  } catch (error) {
    console.error('[cron/hourly] Müsaitlik temizliği başarısız:', error)
    result.availabilityError = error instanceof Error ? error.message : String(error)
  }

  try {
    result.advertAlerts = await processAdvertAlerts(admin, { limit: 10, deadline: startedAt + 40_000 })
  } catch (error) {
    console.error('[cron/hourly] İlan alarmları işlenemedi:', error)
    result.advertAlertsError = error instanceof Error ? error.message : String(error)
  }

  // Eksik profil (2026-11-29): kısa veritabanı işi; istatistik yenilemesinin başlama bütçesini korumak için süre sınırlı.
  try {
    result.incompleteProfiles = await rejectExpiredIncompleteProfiles(admin, { limit: 20, deadline: startedAt + 9_000 })
  } catch (error) {
    console.error('[cron/hourly] Eksik profil taraması başarısız:', error)
    result.incompleteProfilesError = error instanceof Error ? error.message : String(error)
  }

  // Saklama süreleri (14.8-S10/S11): kararından 30 gün geçen vergi levhası dosyası ve kaydedilmeyen teslimat adresleri silinir.
  try {
    result.taxDocumentPurge = await purgeTaxDocuments(admin, { limit: 20 })
    result.shippingPurge = await purgeExpiredShipping(admin, { limit: 100 })
    // Depo (14.9-N17): 1 günden eski, hiçbir profilde kullanılmayan avatar dosyaları.
    result.orphanAvatarPurge = await purgeOrphanAvatars(admin, { limit: 200 })
  } catch (error) {
    console.error('[cron/hourly] Saklama süresi temizliği başarısız:', error)
    result.retentionError = error instanceof Error ? error.message : String(error)
  }

  // Bayat istatistikleri ve zamanı gelen gönderi ölçümlerini kalan zamanda küçük parçalar halinde al. Bir Apify koşusu 45 saniyeye
  // kadar sürdüğü için yeni koşu en geç 10. saniyede başlar; aksi halde görev 60 saniyelik sınırı aşıyordu (pg_net zaman aşımı,
  // 2026-10-08). İkisi paralel çalışır (ölçüm tek koşu: istatistiğin 3 eşzamanlı koşusuna en fazla 1 ekler). Taramalar uzun
  // sürdüyse bu turda yapılmaz; istatistiği günlük cron, ölçümü bir sonraki saat sürdürür.
  const statsDeadline = startedAt + HOURLY_STATS_START_BUDGET_MS
  // Görev ölçümü (tanıtım videoları, lib/tasks/tasks.ts) de aynı turda: tek koşu, en fazla 10 gönderi.
  const [stats, metrics, taskMetrics, billing, avatars] = await Promise.allSettled([
    refreshStaleAccounts(admin, { deadline: statsDeadline, limit: 10 }),
    processDueMetrics(admin, { deadline: statsDeadline }),
    processDueTaskMeasurements(admin, { deadline: statsDeadline }),
    runBillingJobs(admin, { deadline: startedAt + 45_000 }),
    // Depo (14.9-N17): eski büyük avatarlar 512 px WebP'ye küçültülür (tur başına en fazla 15).
    shrinkLargeAvatars(admin, { limit: 15, deadline: startedAt + 40_000 }),
  ])
  if (stats.status === 'fulfilled') result.statsRefresh = stats.value
  else {
    console.error('[cron/hourly] İstatistik yenileme başarısız:', stats.reason)
    result.statsRefreshError = stats.reason instanceof Error ? stats.reason.message : String(stats.reason)
  }
  if (metrics.status === 'fulfilled') result.postMetrics = metrics.value
  else {
    console.error('[cron/hourly] Gönderi ölçümleri alınamadı:', metrics.reason)
    result.postMetricsError = metrics.reason instanceof Error ? metrics.reason.message : String(metrics.reason)
  }
  if (taskMetrics.status === 'fulfilled') result.taskMetrics = taskMetrics.value
  else {
    console.error('[cron/hourly] Görev ölçümleri alınamadı:', taskMetrics.reason)
    result.taskMetricsError = taskMetrics.reason instanceof Error ? taskMetrics.reason.message : String(taskMetrics.reason)
  }

  if (billing.status === 'fulfilled') result.billing = billing.value
  else {
    console.error('[cron/hourly] Abonelik görevleri başarısız:', billing.reason)
    result.billingError = billing.reason instanceof Error ? billing.reason.message : String(billing.reason)
  }

  if (avatars.status === 'fulfilled') result.avatarShrink = avatars.value
  else {
    console.error('[cron/hourly] Avatar küçültme başarısız:', avatars.reason)
    result.avatarShrinkError = avatars.reason instanceof Error ? avatars.reason.message : String(avatars.reason)
  }

  return NextResponse.json(result)
}
