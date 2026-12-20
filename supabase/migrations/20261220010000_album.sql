-- Everafter · galerie photo participative (modérée par l'admin)
-- Les invités déposent des photos via submit_album_photo() (toujours masquées par défaut).
-- Les administrateurs gèrent la visibilité, la suppression et l'ajout direct.

create type public.album_category as enum ('couple', 'traditions', 'details', 'guests');
create type public.album_source as enum ('guest', 'admin');

create table public.album_photos (
  id uuid primary key default gen_random_uuid(),
  storage_path text not null unique check (char_length(storage_path) between 3 and 300),
  title text check (title is null or char_length(title) <= 120),
  uploaded_by_name text check (uploaded_by_name is null or char_length(uploaded_by_name) <= 80),
  category public.album_category not null default 'guests',
  visible boolean not null default false,
  source public.album_source not null default 'guest',
  created_at timestamptz not null default now(),
  created_by uuid references auth.users (id) on delete set null
);

create index album_photos_visible_idx on public.album_photos (created_at desc) where visible;

-- ─── Fonctions RPC ──────────────────────────────────────────────────────────
create function public.submit_album_photo(
  p_storage_path text,
  p_title text default null,
  p_uploaded_by_name text default null,
  p_category public.album_category default 'guests'
)
returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  v_id uuid;
begin
  if p_storage_path !~ '^guests/[a-zA-Z0-9._-]+$' then
    raise exception 'invalid_storage_path';
  end if;

  insert into public.album_photos (storage_path, title, uploaded_by_name, category, visible, source)
  values (
    p_storage_path,
    nullif(trim(coalesce(p_title, '')), ''),
    nullif(trim(coalesce(p_uploaded_by_name, '')), ''),
    coalesce(p_category, 'guests'),
    false,
    'guest'
  )
  returning id into v_id;

  return v_id;
end;
$$;

create function public.list_public_album_photos()
returns table (
  id uuid,
  storage_path text,
  title text,
  uploaded_by_name text,
  category public.album_category,
  created_at timestamptz
)
language sql stable security definer set search_path = ''
as $$
  select p.id, p.storage_path, p.title, p.uploaded_by_name, p.category, p.created_at
  from public.album_photos p
  where p.visible
  order by p.created_at desc;
$$;

revoke execute on function public.submit_album_photo(text, text, text, public.album_category) from public;
grant execute on function public.submit_album_photo(text, text, text, public.album_category) to anon, authenticated;
grant execute on function public.list_public_album_photos() to anon, authenticated;

-- ─── RLS ────────────────────────────────────────────────────────────────────
alter table public.album_photos enable row level security;

create policy "photos visibles lisibles par tous"
  on public.album_photos for select using (visible);

create policy "admin gère toutes les photos"
  on public.album_photos for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- ─── Storage bucket (uniquement si le schéma storage existe, i.e. Supabase) ───
do $$
begin
  if exists (select 1 from information_schema.schemata where schema_name = 'storage') then
    insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
    values ('album', 'album', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
    on conflict (id) do nothing;

    if not exists (
      select 1 from pg_policies
      where schemaname = 'storage' and tablename = 'objects' and policyname = 'album public read'
    ) then
      create policy "album public read" on storage.objects
        for select using (bucket_id = 'album');
    end if;

    if not exists (
      select 1 from pg_policies
      where schemaname = 'storage' and tablename = 'objects' and policyname = 'album guest upload'
    ) then
      create policy "album guest upload" on storage.objects
        for insert to anon, authenticated
        with check (bucket_id = 'album' and (storage.foldername(name))[1] = 'guests');
    end if;

    if not exists (
      select 1 from pg_policies
      where schemaname = 'storage' and tablename = 'objects' and policyname = 'album admin all'
    ) then
      create policy "album admin all" on storage.objects
        for all to authenticated
        using (bucket_id = 'album' and public.is_admin())
        with check (bucket_id = 'album' and public.is_admin());
    end if;
  end if;
end $$;
