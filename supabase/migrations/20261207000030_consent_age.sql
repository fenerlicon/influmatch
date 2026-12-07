-- 18 yas onayi (2026-12-07 sahip karari, SYSTEM_MAP 14.8-S6): consent_records turune 'age_18_plus' eklenir.
-- Risksiz (kisit genisletme, kural 4). Dogum yili saklanmaz; yalnizca onay ve politika surumu (lib/age.ts).
ALTER TABLE public.consent_records DROP CONSTRAINT IF EXISTS consent_records_kind_check;
ALTER TABLE public.consent_records ADD CONSTRAINT consent_records_kind_check
  CHECK (kind IN ('terms_privacy', 'cookies_optional', 'marketing_email', 'marketing_sms', 'age_18_plus'));
