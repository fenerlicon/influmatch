-- Supabase depo bakımı (2026-12-07, SYSTEM_MAP 14.9-N17): ücretsiz plan 1 GB depo; avatarlar 574 MB tutuyordu.
-- 1) storage_avatar_orphans: hiçbir users.avatar_url'de geçmeyen (değiştirilmiş / kaydedilmemiş) avatar dosyaları.
--    p_min_age: yükleme ile profil kaydı arasındaki dosyalar silinmesin diye en az bu kadar eski olanlar.
-- 2) storage_large_avatars (rastgele sıra): kullanılan ama büyük (eski, sıkıştırılmadan yüklenmiş) avatarlar; sunucu 512 px'e küçültür.
-- Eşleşme tam: adresin sorgu dizesiz hali '/avatars/<nesne adı>' ile biter. Dosyayı silme / yükleme Storage API ile
-- (lib/storage-maintenance.ts, saatlik bakım); bu fonksiyonlar yalnızca listeler. Yalnızca service_role çalıştırabilir.

create or replace function public.storage_avatar_orphans(p_min_age interval default interval '1 day', p_limit int default 100)
returns table(name text, size bigint)
language sql
stable
security definer
set search_path = ''
as $$
  select o.name, coalesce((o.metadata->>'size')::bigint, 0)
  from storage.objects o
  where o.bucket_id = 'avatars'
    and o.created_at < now() - p_min_age
    and not exists (
      select 1 from public.users u
      where u.avatar_url is not null
        and right(split_part(u.avatar_url, '?', 1), length(o.name) + 9) = '/avatars/' || o.name
    )
  order by o.created_at
  limit greatest(1, least(p_limit, 500));
$$;

create or replace function public.storage_large_avatars(p_min_bytes bigint default 307200, p_limit int default 10)
returns table(user_id uuid, name text, size bigint, mimetype text, avatar_url text)
language sql
volatile
security definer
set search_path = ''
as $$
  select u.id, o.name, coalesce((o.metadata->>'size')::bigint, 0), o.metadata->>'mimetype', u.avatar_url
  from storage.objects o
  join public.users u
    on right(split_part(u.avatar_url, '?', 1), length(o.name) + 9) = '/avatars/' || o.name
  where o.bucket_id = 'avatars'
    and coalesce((o.metadata->>'size')::bigint, 0) >= p_min_bytes
    and o.metadata->>'mimetype' in ('image/jpeg', 'image/png', 'image/webp')
  -- Rastgele sıra: küçültülemeyen bir dosya listenin başını kalıcı olarak tutmasın.
  order by random()
  limit greatest(1, least(p_limit, 50));
$$;

revoke all on function public.storage_avatar_orphans(interval, int) from public, anon, authenticated;
revoke all on function public.storage_large_avatars(bigint, int) from public, anon, authenticated;
grant execute on function public.storage_avatar_orphans(interval, int) to service_role;
grant execute on function public.storage_large_avatars(bigint, int) to service_role;
