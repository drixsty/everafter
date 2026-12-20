-- Données de démonstration pour le développement local (supabase db reset).
insert into public.guests (first_name, last_name, phone, email, party_size, needs_visa_letter, status)
values
  ('Awa', 'Démo', '+237600000001', 'awa@example.com', 2, false, 'pending'),
  ('Paul', 'Démo', '+33600000002', 'paul@example.com', 1, true, 'approved');

insert into public.guest_days (guest_id, day_id)
select id, d from public.guests, unnest(array[1, 3]) as d;

insert into public.venue_tables (day_id, label, capacity)
values (3, 'Table d''honneur', 10), (3, 'Dschang', 8), (3, 'Douala', 8);

-- Pour donner un rôle à un compte créé dans Supabase Auth :
-- insert into public.staff (user_id, role) values ('<uuid du compte>', 'admin');
