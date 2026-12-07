-- Avukat 3. tur (2026-12-07): 5651 trafik günlüğü (S4.1, SYSTEM_MAP 14.9-N7) ve bildirim-kaldırma kayıt defteri (S4.2, 14.9-N8).
-- Yeni tablolar; mevcut veriye dokunmaz (risksiz, canlıda uygulandı).

-- 1) Trafik günlüğü: ekle-yalnız, her satır bir öncekinin özetine zincirli (bütünlük), UTC sunucu saati.
create table if not exists public.traffic_log (
  id bigint generated always as identity primary key,
  logged_at timestamptz not null default now(),
  ip inet,
  method text not null,
  path text not null,
  user_id uuid,
  user_source text check (user_source is null or user_source in ('session', 'bearer')),
  legal_hold text,
  prev_hash text,
  row_hash text not null default ''
);
create index if not exists traffic_log_logged_at_idx on public.traffic_log (logged_at);
create index if not exists traffic_log_user_idx on public.traffic_log (user_id, logged_at);
alter table public.traffic_log enable row level security;
revoke all on public.traffic_log from anon, authenticated, public;
revoke update, delete, truncate on public.traffic_log from service_role;

create or replace function public.traffic_log_chain()
returns trigger
language plpgsql
set search_path = public, extensions
as $$
declare
  prev text;
begin
  perform pg_advisory_xact_lock(hashtext('traffic_log_chain'));
  select row_hash into prev from public.traffic_log order by id desc limit 1;
  new.logged_at := now();
  new.legal_hold := null;
  new.prev_hash := prev;
  new.row_hash := encode(extensions.digest(
    coalesce(prev, '') || '|' || new.id::text || '|' || new.logged_at::text || '|' || coalesce(host(new.ip), '') || '|' ||
    new.method || '|' || new.path || '|' || coalesce(new.user_id::text, '') || '|' || coalesce(new.user_source, ''),
    'sha256'), 'hex');
  return new;
end;
$$;
revoke execute on function public.traffic_log_chain() from public, anon, authenticated;
create or replace trigger traffic_log_chain before insert on public.traffic_log for each row execute function public.traffic_log_chain();

-- Değişiklik / silme yalnızca aşağıdaki iki fonksiyondan (oturum bayrağıyla).
create or replace function public.traffic_log_guard()
returns trigger
language plpgsql
as $$
begin
  if coalesce(current_setting('influmatch.traffic_admin', true), '') <> 'on' then
    raise exception 'traffic_log ekle-yalnızdır';
  end if;
  if tg_op = 'UPDATE' and (new.id, new.logged_at, new.ip, new.method, new.path, new.user_id, new.user_source, new.prev_hash, new.row_hash)
     is distinct from (old.id, old.logged_at, old.ip, old.method, old.path, old.user_id, old.user_source, old.prev_hash, old.row_hash) then
    raise exception 'traffic_log: yalnızca legal_hold değişebilir';
  end if;
  return case when tg_op = 'DELETE' then old else new end;
end;
$$;
revoke execute on function public.traffic_log_guard() from public, anon, authenticated;
create or replace trigger traffic_log_guard before update or delete on public.traffic_log for each row execute function public.traffic_log_guard();

-- Süre sonu: 13 ay (kanun: en az 1, en çok 2 yıl). Koruma altındaki (legal_hold) satırlar kalır.
create or replace function public.purge_traffic_log()
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  n integer;
begin
  perform set_config('influmatch.traffic_admin', 'on', true);
  delete from public.traffic_log where logged_at < now() - interval '13 months' and legal_hold is null;
  get diagnostics n = row_count;
  return n;
end;
$$;
revoke execute on function public.purge_traffic_log() from public, anon, authenticated;

-- Yetkili makam talebi / somut koruma kararı: belirli aralıktaki kayıtları koru (gerekçe kaydedilir).
create or replace function public.hold_traffic_log(p_from timestamptz, p_to timestamptz, p_user uuid, p_reason text)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  n integer;
begin
  if coalesce(trim(p_reason), '') = '' then raise exception 'gerekçe zorunlu'; end if;
  perform set_config('influmatch.traffic_admin', 'on', true);
  update public.traffic_log set legal_hold = p_reason
   where logged_at between p_from and p_to and (p_user is null or user_id = p_user);
  get diagnostics n = row_count;
  return n;
end;
$$;
revoke execute on function public.hold_traffic_log(timestamptz, timestamptz, uuid, text) from public, anon, authenticated;

-- Bütünlük doğrulaması: zincirin bozulduğu ilk satırın kimliği (yoksa null).
create or replace function public.verify_traffic_log(p_since timestamptz default now() - interval '2 days')
returns bigint
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  r record;
  prev text;
  first boolean := true;
  expected text;
begin
  for r in select * from public.traffic_log where logged_at >= p_since order by id loop
    if first then prev := r.prev_hash; first := false; end if;
    expected := encode(extensions.digest(
      coalesce(prev, '') || '|' || r.id::text || '|' || r.logged_at::text || '|' || coalesce(host(r.ip), '') || '|' ||
      r.method || '|' || r.path || '|' || coalesce(r.user_id::text, '') || '|' || coalesce(r.user_source, ''),
      'sha256'), 'hex');
    if r.prev_hash is distinct from prev or r.row_hash <> expected then return r.id; end if;
    prev := r.row_hash;
  end loop;
  return null;
end;
$$;
revoke execute on function public.verify_traffic_log(timestamptz) from public, anon, authenticated;

select cron.schedule('traffic-log-purge', '17 3 * * *', $$select public.purge_traffic_log()$$);

-- 2) Bildirim-kaldırma kayıt defteri (S4.2 formu). Yalnızca service role (admin paneli).
create table if not exists public.takedown_records (
  id uuid primary key default gen_random_uuid(),
  record_no bigint generated always as identity,
  received_at timestamptz not null,
  source text not null check (source in ('authority', 'rights_holder', 'user')),
  reference_no text,
  content_ref text not null,
  reason_and_deadline text not null,
  identity_check text,
  action text check (action is null or action in ('remove', 'limit', 'preserve', 'reject')),
  action_at timestamptz,
  reply text,
  preserved_scope text,
  destroy_on date,
  handler text,
  created_by uuid references public.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index if not exists takedown_records_no_idx on public.takedown_records (record_no);
alter table public.takedown_records enable row level security;
revoke all on public.takedown_records from anon, authenticated, public;

-- 3) Kayıt numaralı hak ihlali kanalı (S5): destek konusu.
alter table public.support_tickets drop constraint if exists support_tickets_subject_check;
alter table public.support_tickets add constraint support_tickets_subject_check
  check (subject = any (array['Ödeme Sorunu','Teknik Hata','Şikayet/Bildirim','Öneri','KVKK Başvurusu','Hak İhlali Bildirimi']));
