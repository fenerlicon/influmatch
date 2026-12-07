-- Barter teslimat adresi erisiminin sinirlanmasi (2026-12-07, hukuk gorusu, SYSTEM_MAP 14.8-S1).
-- Marka urunu "gonderildi" isaretleyince adres markaya kapanir. Idempotent kolon (risksiz, kural 4).
-- Tablo istemcilere zaten tamamen kapali (20261124000030); okuma / yazma lib/collaboration-shipping.ts.
ALTER TABLE public.collaboration_shipping ADD COLUMN IF NOT EXISTS shipped_at timestamptz;
