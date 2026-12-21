-- Ajoute le stockage optionnel des réponses aux jeux (quiz + « Qui des deux ? »)
-- sur la fiche invité lors de l'envoi du RSVP.

alter table public.guests
  add column if not exists game_answers jsonb
  check (game_answers is null or jsonb_typeof(game_answers) = 'object');

drop function if exists public.submit_rsvp(text, text, text, text, text, int, boolean, text, text, int[]);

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
  p_days int[],
  p_game_answers jsonb default null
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

  insert into public.guests (
    first_name, last_name, phone, email, locale, party_size,
    needs_visa_letter, dietary, message, game_answers
  )
  values (
    trim(p_first_name), trim(p_last_name), trim(p_phone), nullif(trim(p_email), ''), p_locale,
    p_party_size, p_needs_visa_letter, nullif(trim(p_dietary), ''), nullif(trim(p_message), ''),
    case when p_game_answers is not null and jsonb_typeof(p_game_answers) = 'object' then p_game_answers else null end
  )
  returning id into v_id;

  insert into public.guest_days (guest_id, day_id)
  select v_id, d from unnest(p_days) as d
  on conflict do nothing;

  return v_id;
end;
$$;

revoke execute on function public.submit_rsvp(text, text, text, text, text, int, boolean, text, text, int[], jsonb) from public;
grant execute on function public.submit_rsvp(text, text, text, text, text, int, boolean, text, text, int[], jsonb) to anon, authenticated;
