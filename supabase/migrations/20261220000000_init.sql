-- Everafter · schéma initial
-- Invités (RSVP validé par l'admin), plan de table par jour, invitations à QR code
-- et contrôle d'accès à l'entrée. Toute écriture sensible passe par des fonctions
-- SECURITY DEFINER ; les tables sont protégées par RLS.

create extension if not exists pgcrypto with schema extensions;

-- ─── Types ──────────────────────────────────────────────────────────────────
create type public.guest_status as enum ('pending', 'approved', 'declined');
create type public.staff_role as enum ('admin', 'security');
create type public.scan_outcome as enum ('ok', 'duplicate', 'unknown', 'revoked', 'wrong_day');

-- ─── Tables ─────────────────────────────────────────────────────────────────
create table public.wedding_days (
  id smallint primary key check (id between 1 and 3),
  code text not null unique,
  starts_at timestamptz not null,
  has_seating boolean not null default false
);

create table public.staff (
  user_id uuid primary key references auth.users (id) on delete cascade,
  role public.staff_role not null,
  created_at timestamptz not null default now()
);

create table public.guests (
  id uuid primary key default gen_random_uuid(),
  first_name text not null check (char_length(first_name) between 1 and 80),
  last_name text not null check (char_length(last_name) between 1 and 80),
  phone text not null check (char_length(phone) between 6 and 30),
  email text check (email is null or email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  locale text not null default 'fr' check (locale in ('fr', 'en')),
  party_size smallint not null default 1 check (party_size between 1 and 10),
  needs_visa_letter boolean not null default false,
  dietary text check (char_length(dietary) <= 300),
  message text check (char_length(message) <= 1000),
  status public.guest_status not null default 'pending',
  created_at timestamptz not null default now(),
  reviewed_at timestamptz,
  reviewed_by uuid references auth.users (id)
);

create table public.guest_days (
  guest_id uuid not null references public.guests (id) on delete cascade,
  day_id smallint not null references public.wedding_days (id),
  primary key (guest_id, day_id)
);

create table public.venue_tables (
  id uuid primary key default gen_random_uuid(),
  day_id smallint not null references public.wedding_days (id),
  label text not null check (char_length(label) between 1 and 40),
  capacity smallint not null check (capacity between 1 and 30),
  created_at timestamptz not null default now(),
  unique (day_id, label)
);

create table public.seat_assignments (
  guest_id uuid not null references public.guests (id) on delete cascade,
  day_id smallint not null references public.wedding_days (id),
  table_id uuid not null references public.venue_tables (id) on delete cascade,
  seat_number smallint not null check (seat_number >= 1),
  primary key (guest_id, day_id),
  unique (table_id, seat_number)
);

create table public.invitations (
  id uuid primary key default gen_random_uuid(),
  guest_id uuid not null references public.guests (id) on delete cascade,
  day_id smallint not null references public.wedding_days (id),
  token text not null unique,
  token_hash text not null unique,
  issued_at timestamptz not null default now(),
  sent_at timestamptz,
  revoked boolean not null default false
);
create unique index invitations_one_active_per_day
  on public.invitations (guest_id, day_id) where not revoked;

create table public.scans (
  id uuid primary key default gen_random_uuid(),
  invitation_id uuid references public.invitations (id) on delete set null,
  day_id smallint not null references public.wedding_days (id),
  outcome public.scan_outcome not null,
  scanned_at timestamptz not null default now(),
  scanned_by uuid references auth.users (id)
);
create index scans_invitation_idx on public.scans (invitation_id) where outcome = 'ok';

-- ─── Données de référence ────────────────────────────────────────────────────
-- TODO(envoi 1) : dates exactes.
insert into public.wedding_days (id, code, starts_at, has_seating) values
  (1, 'dot', '2027-04-15 10:00+01', false),
  (2, 'mairie', '2027-04-16 11:00+01', false),
  (3, 'eglise-soiree', '2027-04-17 14:00+01', true);

-- ─── Rôles ──────────────────────────────────────────────────────────────────
create function public.staff_role()
returns public.staff_role
language sql stable security definer set search_path = ''
as $$ select role from public.staff where user_id = auth.uid() $$;

create function public.is_admin()
returns boolean
language sql stable security definer set search_path = ''
as $$ select coalesce(public.staff_role() = 'admin', false) $$;

create function public.is_staff()
returns boolean
language sql stable security definer set search_path = ''
as $$ select public.staff_role() is not null $$;

-- ─── Règles de placement ─────────────────────────────────────────────────────
create function public.check_seat_assignment()
returns trigger
language plpgsql set search_path = ''
as $$
declare
  v_table public.venue_tables;
begin
  select * into v_table from public.venue_tables where id = new.table_id;
  if v_table.day_id <> new.day_id then
    raise exception 'table_wrong_day';
  end if;
  if new.seat_number > v_table.capacity then
    raise exception 'seat_out_of_range';
  end if;
  return new;
end;
$$;

create trigger seat_assignments_check
  before insert or update on public.seat_assignments
  for each row execute function public.check_seat_assignment();

-- ─── RSVP public ─────────────────────────────────────────────────────────────
create function public.submit_rsvp(
  p_first_name text,
  p_last_name text,
  p_phone text,
  p_email text,
  p_locale text,
  p_party_size int,
  p_needs_visa_letter boolean,
  p_dietary text,
  p_message text,
  p_days int[]
)
returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  v_id uuid;
begin
  if coalesce(array_length(p_days, 1), 0) = 0 then
    raise exception 'days_required';
  end if;

  insert into public.guests (first_name, last_name, phone, email, locale, party_size, needs_visa_letter, dietary, message)
  values (trim(p_first_name), trim(p_last_name), trim(p_phone), nullif(trim(p_email), ''), p_locale,
          p_party_size, p_needs_visa_letter, nullif(trim(p_dietary), ''), nullif(trim(p_message), ''))
  returning id into v_id;

  insert into public.guest_days (guest_id, day_id)
  select v_id, d from unnest(p_days) as d
  on conflict do nothing;

  return v_id;
end;
$$;

-- ─── Invitations ─────────────────────────────────────────────────────────────
create function public.issue_invitation(p_guest_id uuid, p_day_id int)
returns table (id uuid, token text)
language plpgsql security definer set search_path = ''
as $$
declare
  v_token text;
begin
  if not public.is_admin() then
    raise exception 'forbidden';
  end if;
  if not exists (select 1 from public.guests g where g.id = p_guest_id and g.status = 'approved') then
    raise exception 'guest_not_approved';
  end if;
  if not exists (select 1 from public.guest_days gd where gd.guest_id = p_guest_id and gd.day_id = p_day_id) then
    raise exception 'guest_not_attending';
  end if;
  if (select w.has_seating from public.wedding_days w where w.id = p_day_id)
     and not exists (select 1 from public.seat_assignments s where s.guest_id = p_guest_id and s.day_id = p_day_id) then
    raise exception 'seat_required';
  end if;

  update public.invitations i set revoked = true
  where i.guest_id = p_guest_id and i.day_id = p_day_id and not i.revoked;

  -- Identifiant opaque et impossible à deviner : 24 octets aléatoires, base64url.
  v_token := rtrim(translate(encode(extensions.gen_random_bytes(24), 'base64'), '+/', '-_'), '=');

  return query
  insert into public.invitations (guest_id, day_id, token, token_hash)
  values (p_guest_id, p_day_id, v_token, encode(extensions.digest(v_token, 'sha256'), 'hex'))
  returning invitations.id, invitations.token;
end;
$$;

-- Lecture publique d'une invitation, uniquement avec son jeton exact.
create function public.get_invitation(p_token text)
returns table (guest_name text, day_id smallint, table_label text, seat_number smallint, revoked boolean)
language sql stable security definer set search_path = ''
as $$
  select g.first_name || ' ' || g.last_name, i.day_id, t.label, s.seat_number, i.revoked
  from public.invitations i
  join public.guests g on g.id = i.guest_id
  left join public.seat_assignments s on s.guest_id = i.guest_id and s.day_id = i.day_id
  left join public.venue_tables t on t.id = s.table_id
  where i.token = p_token
$$;

-- ─── Contrôle d'accès ────────────────────────────────────────────────────────
create function public.redeem_invitation(p_token_hash text, p_day_id int, p_scanned_at timestamptz default now())
returns table (outcome public.scan_outcome, guest_name text, party_size smallint, table_label text, seat_number smallint)
language plpgsql security definer set search_path = ''
as $$
declare
  v_inv public.invitations;
  v_outcome public.scan_outcome;
begin
  if not public.is_staff() then
    raise exception 'forbidden';
  end if;

  -- Verrou de ligne : deux scans simultanés ne peuvent pas valider la même invitation.
  select * into v_inv from public.invitations where token_hash = p_token_hash for update;

  if v_inv.id is null then
    v_outcome := 'unknown';
  elsif v_inv.revoked then
    v_outcome := 'revoked';
  elsif v_inv.day_id <> p_day_id then
    v_outcome := 'wrong_day';
  elsif exists (select 1 from public.scans sc where sc.invitation_id = v_inv.id and sc.outcome = 'ok') then
    v_outcome := 'duplicate';
  else
    v_outcome := 'ok';
  end if;

  insert into public.scans (invitation_id, day_id, outcome, scanned_at, scanned_by)
  values (v_inv.id, p_day_id, v_outcome, p_scanned_at, auth.uid());

  return query
  select v_outcome, g.first_name || ' ' || g.last_name, g.party_size, t.label, s.seat_number
  from (select 1) as one
  left join public.guests g on g.id = v_inv.guest_id
  left join public.seat_assignments s on s.guest_id = v_inv.guest_id and s.day_id = v_inv.day_id
  left join public.venue_tables t on t.id = s.table_id;
end;
$$;

-- Liste du jour, chargée sur les téléphones de la sécurité pour le mode hors ligne.
-- Elle ne contient que l'empreinte des jetons, jamais les jetons eux-mêmes.
create function public.day_roster(p_day_id int)
returns table (token_hash text, guest_name text, party_size smallint, table_label text, seat_number smallint, redeemed boolean, revoked boolean)
language plpgsql stable security definer set search_path = ''
as $$
begin
  if not public.is_staff() then
    raise exception 'forbidden';
  end if;
  return query
  select i.token_hash, g.first_name || ' ' || g.last_name, g.party_size, t.label, s.seat_number,
         exists (select 1 from public.scans sc where sc.invitation_id = i.id and sc.outcome = 'ok'),
         i.revoked
  from public.invitations i
  join public.guests g on g.id = i.guest_id
  left join public.seat_assignments s on s.guest_id = i.guest_id and s.day_id = i.day_id
  left join public.venue_tables t on t.id = s.table_id
  where i.day_id = p_day_id;
end;
$$;

-- ─── Droits d'exécution ──────────────────────────────────────────────────────
revoke execute on all functions in schema public from public, anon;
grant execute on function public.submit_rsvp(text, text, text, text, text, int, boolean, text, text, int[]) to anon, authenticated;
grant execute on function public.get_invitation(text) to anon, authenticated;
grant execute on function public.staff_role(), public.is_admin(), public.is_staff() to authenticated;
grant execute on function public.issue_invitation(uuid, int) to authenticated;
grant execute on function public.redeem_invitation(text, int, timestamptz) to authenticated;
grant execute on function public.day_roster(int) to authenticated;

-- ─── RLS ────────────────────────────────────────────────────────────────────
alter table public.wedding_days enable row level security;
alter table public.staff enable row level security;
alter table public.guests enable row level security;
alter table public.guest_days enable row level security;
alter table public.venue_tables enable row level security;
alter table public.seat_assignments enable row level security;
alter table public.invitations enable row level security;
alter table public.scans enable row level security;

create policy "jours visibles par tous" on public.wedding_days for select using (true);
create policy "chacun voit son rôle" on public.staff for select to authenticated using (user_id = auth.uid());

create policy "admin lit les invités" on public.guests for select to authenticated using (public.is_admin());
create policy "admin valide les invités" on public.guests for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy "admin lit les jours des invités" on public.guest_days for select to authenticated using (public.is_admin());

create policy "staff lit les tables" on public.venue_tables for select to authenticated using (public.is_staff());
create policy "admin gère les tables" on public.venue_tables for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy "admin gère les places" on public.seat_assignments for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy "admin lit les invitations" on public.invitations for select to authenticated using (public.is_admin());
create policy "admin met à jour les invitations" on public.invitations for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy "staff lit les scans" on public.scans for select to authenticated using (public.is_staff());
