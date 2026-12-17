-- Influmatch Sponsorluk görüşme talepleri (2026-12-17). /sponsorluk formu → admin "Görüşme Talepleri".
-- Bütün tablolar yalnızca service role ile okunur / yazılır (RLS açık, politika yok). Form sunucu işlemiyle yazar;
-- admin ve yetkili çalışan (sponsorship) yetki kontrolünden sonra service role ile okur (lib/admin/access.ts).

-- Takvim ayarları (tek satır). Saatler Türkiye saatiyle (UTC+3, yaz saati yok).
CREATE TABLE IF NOT EXISTS public.sponsorship_settings (
  id                smallint PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  weekdays          smallint[] NOT NULL DEFAULT '{1,2,3,4,5}',      -- 1 = Pazartesi … 7 = Pazar
  day_start         time NOT NULL DEFAULT '10:00',
  day_end           time NOT NULL DEFAULT '18:00',
  slot_minutes      smallint NOT NULL DEFAULT 30 CHECK (slot_minutes IN (15, 20, 30, 45, 60)),
  min_notice_hours  smallint NOT NULL DEFAULT 24 CHECK (min_notice_hours BETWEEN 0 AND 336),
  horizon_days      smallint NOT NULL DEFAULT 21 CHECK (horizon_days BETWEEN 1 AND 90),
  accepting         boolean NOT NULL DEFAULT true,
  updated_by        uuid REFERENCES public.users(id) ON DELETE SET NULL,
  updated_at        timestamptz NOT NULL DEFAULT now(),
  CHECK (day_start < day_end)
);
INSERT INTO public.sponsorship_settings (id) VALUES (1) ON CONFLICT (id) DO NOTHING;

-- Kapalı zamanlar (izin, tatil, dolu toplantı): bu aralığa düşen saatler formda görünmez.
CREATE TABLE IF NOT EXISTS public.sponsorship_blocks (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  starts_at   timestamptz NOT NULL,
  ends_at     timestamptz NOT NULL,
  note        text,
  created_by  uuid REFERENCES public.users(id) ON DELETE SET NULL,
  created_at  timestamptz NOT NULL DEFAULT now(),
  CHECK (starts_at < ends_at)
);
CREATE INDEX IF NOT EXISTS sponsorship_blocks_range_idx ON public.sponsorship_blocks (starts_at, ends_at);

CREATE TABLE IF NOT EXISTS public.sponsorship_requests (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at      timestamptz NOT NULL DEFAULT now(),
  updated_at      timestamptz NOT NULL DEFAULT now(),
  requester_type  text NOT NULL CHECK (requester_type IN ('brand', 'program')),
  service         text NOT NULL CHECK (service IN ('program_sponsorship', 'managed_campaign', 'find_sponsor', 'other')),
  company         text NOT NULL CHECK (char_length(company) BETWEEN 2 AND 120),
  contact_name    text NOT NULL CHECK (char_length(contact_name) BETWEEN 2 AND 80),
  email           text NOT NULL CHECK (char_length(email) <= 160),
  phone           text NOT NULL CHECK (char_length(phone) BETWEEN 7 AND 24),
  description     text NOT NULL CHECK (char_length(description) BETWEEN 10 AND 1500),
  slot_start      timestamptz NOT NULL,
  slot_end        timestamptz NOT NULL,
  status          text NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'confirmed', 'done', 'cancelled')),
  assigned_to     uuid REFERENCES public.users(id) ON DELETE SET NULL,
  admin_notes     text CHECK (admin_notes IS NULL OR char_length(admin_notes) <= 4000),
  privacy_ack_at  timestamptz NOT NULL,
  source          text NOT NULL DEFAULT 'web',
  CHECK (slot_start < slot_end)
);
CREATE INDEX IF NOT EXISTS sponsorship_requests_status_idx ON public.sponsorship_requests (status, slot_start);
CREATE INDEX IF NOT EXISTS sponsorship_requests_email_idx ON public.sponsorship_requests (lower(email), created_at DESC);
-- Aynı saate iki açık talep yazılamaz (eşzamanlı gönderimde ikincisi hata alır, form yeni saat ister).
CREATE UNIQUE INDEX IF NOT EXISTS sponsorship_requests_open_slot_uq
  ON public.sponsorship_requests (slot_start) WHERE status IN ('new', 'confirmed');

ALTER TABLE public.sponsorship_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sponsorship_blocks   ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sponsorship_requests ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.sponsorship_settings, public.sponsorship_blocks, public.sponsorship_requests FROM anon, authenticated;
GRANT ALL ON TABLE public.sponsorship_settings, public.sponsorship_blocks, public.sponsorship_requests TO service_role;
