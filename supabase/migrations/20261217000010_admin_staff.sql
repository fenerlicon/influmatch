-- Çalışan (mini yönetici) hesapları ve bölüm bazlı yetkiler (2026-12-17).
-- users.role'a 'staff' eklenir (kısıt genişletme). Yetkiler admin_staff.permissions'ta; kimlikler lib/admin/permissions.ts.
-- Tablo yalnızca service role ile okunur/yazılır (RLS açık, politika yok): istemci rolleri erişemez.
-- is_admin() DEĞİŞMEZ: çalışan RLS üzerinden yönetici yetkisi almaz; admin sayfaları yetki kontrolünden sonra service role kullanır.

ALTER TABLE public.users DROP CONSTRAINT IF EXISTS users_role_check;
ALTER TABLE public.users ADD CONSTRAINT users_role_check
  CHECK (role = ANY (ARRAY['influencer'::text, 'brand'::text, 'admin'::text, 'staff'::text]));

ALTER TABLE public.feedback_submissions DROP CONSTRAINT IF EXISTS feedback_submissions_role_check;
ALTER TABLE public.feedback_submissions ADD CONSTRAINT feedback_submissions_role_check
  CHECK (role = ANY (ARRAY['influencer'::text, 'brand'::text, 'admin'::text, 'staff'::text]));

CREATE TABLE IF NOT EXISTS public.admin_staff (
  user_id     uuid PRIMARY KEY REFERENCES public.users(id) ON DELETE CASCADE,
  permissions text[] NOT NULL DEFAULT '{}',
  active      boolean NOT NULL DEFAULT true,
  title       text,
  created_by  uuid REFERENCES public.users(id) ON DELETE SET NULL,
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.admin_staff ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.admin_staff FROM anon, authenticated;
GRANT ALL ON TABLE public.admin_staff TO service_role;

-- Yetki değişikliklerinin kaydı (kim, kime, ne verdi / aldı).
CREATE TABLE IF NOT EXISTS public.admin_staff_log (
  id          bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  staff_id    uuid NOT NULL,
  actor_id    uuid,
  action      text NOT NULL CHECK (action IN ('created', 'permissions', 'activated', 'deactivated', 'removed')),
  detail      jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS admin_staff_log_staff_idx ON public.admin_staff_log (staff_id, created_at DESC);

ALTER TABLE public.admin_staff_log ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.admin_staff_log FROM anon, authenticated;
GRANT ALL ON TABLE public.admin_staff_log TO service_role;
