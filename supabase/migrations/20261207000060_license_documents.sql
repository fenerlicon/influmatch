-- Avukat 3. tur S2 "DEĞİŞTİRİN" (SYSTEM_MAP 14.9-N5): markaya kullanım izni seçildiyse imzalı lisans belgesi yüklenir.
-- Belge iş birliği taraflarına açık (sunucu kodu + service role); istemci rollerine tablo ve kova kapalı. Risksiz, canlıda uygulandı.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('license-documents', 'license-documents', false, 10485760, array['application/pdf'])
on conflict (id) do nothing;

create table if not exists public.collaboration_license_documents (
  collaboration_id uuid primary key references public.collaborations(id) on delete cascade,
  path text not null,
  agreement_version integer not null,
  uploaded_by uuid references public.users(id) on delete set null,
  uploaded_at timestamptz not null default now()
);
alter table public.collaboration_license_documents enable row level security;
revoke all on public.collaboration_license_documents from anon, authenticated, public;
