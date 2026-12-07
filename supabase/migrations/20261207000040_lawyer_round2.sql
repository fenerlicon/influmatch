-- Avukat 2. yanıtı (2026-12-07, SYSTEM_MAP 14.8-S8..S14). Hepsi risksiz: yeni kolon/tablo, kısıt genişletme, yetki daraltma.

-- 14.8-S8: teklif kabulünde markanın hesap e-postası otomatik açılmaz.
revoke execute on function public.get_offer_contact_email(uuid) from authenticated, anon, public;

-- 14.8-S9: yapılandırılmış lisans koşulları (mecra, süre, ülke, ücretli reklam, düzenleme, üçüncü kişiye kullandırma).
alter table public.collaboration_agreements add column if not exists license_terms jsonb;

-- 14.8-S8: iki tarafın onayladığı anlaşma özeti sürümü (indirilebilir, değişmez kopya).
create table if not exists public.collaboration_agreement_versions (
  collaboration_id uuid not null references public.collaborations(id) on delete cascade,
  version integer not null,
  snapshot jsonb not null,
  confirmed_at timestamptz not null default now(),
  primary key (collaboration_id, version)
);
alter table public.collaboration_agreement_versions enable row level security;
revoke all on public.collaboration_agreement_versions from anon, authenticated;

-- 14.8-S10: onaylanan vergi levhası dosyası 30 gün sonra silinir; sonuç kalır.
alter table public.tax_verifications add column if not exists file_purged_at timestamptz;

-- 14.8-S11: adres yalnızca açık seçimle sonraki iş birlikleri için saklanır.
alter table public.collaboration_shipping add column if not exists save_for_reuse boolean not null default false;

-- 14.8-S12: KVKK başvurusu destek talebi türü + 30 günlük yanıt süresi.
alter table public.support_tickets drop constraint if exists support_tickets_subject_check;
alter table public.support_tickets add constraint support_tickets_subject_check
  check (subject = any (array['Ödeme Sorunu','Teknik Hata','Şikayet/Bildirim','Öneri','KVKK Başvurusu']));
alter table public.support_tickets add column if not exists due_at timestamptz;

-- 14.8-S14: giriş yapmadan hesap silme talebi (Google Play şartı). Yalnızca sunucu (service role) yazar/okur.
create table if not exists public.account_deletion_requests (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  note text,
  matched_user_id uuid references public.users(id) on delete set null,
  ip_hash text,
  status text not null default 'open' check (status in ('open','done','rejected')),
  created_at timestamptz not null default now(),
  due_at timestamptz not null default now() + interval '30 days',
  handled_at timestamptz
);
create index if not exists account_deletion_requests_status_idx on public.account_deletion_requests (status, created_at);
create index if not exists account_deletion_requests_ip_idx on public.account_deletion_requests (ip_hash, created_at);
alter table public.account_deletion_requests enable row level security;
revoke all on public.account_deletion_requests from anon, authenticated;

-- 14.8-S12: KVKK başvurusunda yanıt süresi başvurudan 30 gün sonrası olarak yazılır (istemci yazamaz).
create or replace function public.support_ticket_set_due_at() returns trigger
language plpgsql set search_path = public as $$
begin
  if new.subject = 'KVKK Başvurusu' then
    new.due_at := coalesce(new.created_at, now()) + interval '30 days';
  else
    new.due_at := null;
  end if;
  return new;
end $$;
create or replace trigger support_ticket_set_due_at before insert on public.support_tickets
  for each row execute function public.support_ticket_set_due_at();
revoke execute on function public.support_ticket_set_due_at() from anon, authenticated, public;
