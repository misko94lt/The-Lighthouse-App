-- =====================================================================
-- The Lighthouse — aggiornamento 002: iscrizione tatuatori + statistiche
-- Da eseguire UNA volta in Supabase > SQL Editor > Run, DOPO schema.sql.
-- Non cancella nessun dato. Si può rilanciare senza problemi.
--
--  * Un utente loggato può proporre il suo studio: nasce "in attesa"
--    (status = 'pending') ed è visibile solo a lui e all'admin.
--  * L'admin approva: il profilo diventa pubblico e l'utente diventa "artist".
--  * Ogni visita al profilo e ogni clic (Instagram, sito, indicazioni)
--    viene contato; i numeri li vedono solo il proprietario e l'admin.
-- =====================================================================

-- ---------- 1. Stato del profilo artista ----------
alter table public.artists
  add column if not exists status text not null default 'approved'
  check (status in ('pending', 'approved', 'rejected'));

-- Chi non è admin non può cambiare stato, badge, premium, proprietario e voti.
create or replace function public.protect_artist_fields()
returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  if not public.is_admin() and current_user in ('authenticated', 'anon') then
    new.owner_id     := old.owner_id;
    new.verified     := old.verified;
    new.is_premium   := old.is_premium;
    new.rating_avg   := old.rating_avg;
    new.review_count := old.review_count;
    new.status       := old.status;
  end if;
  return new;
end $$;

-- Quando un tatuatore si iscrive da solo, certi campi li decide il database.
create or replace function public.prepare_new_artist()
returns trigger language plpgsql as $$
begin
  if not public.is_admin() and current_user in ('authenticated', 'anon') then
    new.owner_id     := auth.uid();
    new.status       := 'pending';
    new.verified     := false;
    new.is_premium   := false;
    new.rating_avg   := 0;
    new.review_count := 0;
  end if;
  return new;
end $$;

drop trigger if exists prepare_new_artist on public.artists;
create trigger prepare_new_artist
  before insert on public.artists
  for each row execute function public.prepare_new_artist();

-- Quando l'admin approva uno studio, il proprietario diventa "artist".
create or replace function public.apply_approved_artist()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.status = 'approved' and old.status is distinct from 'approved' and new.owner_id is not null then
    update public.profiles set role = 'artist' where id = new.owner_id and role = 'customer';
  end if;
  return new;
end $$;

drop trigger if exists apply_approved_artist on public.artists;
create trigger apply_approved_artist
  after update on public.artists
  for each row execute function public.apply_approved_artist();

-- Regole: il pubblico vede solo gli studi approvati.
drop policy if exists "artisti visibili" on public.artists;
create policy "artisti visibili" on public.artists for select
  using (status = 'approved' or owner_id = auth.uid() or public.is_admin());

drop policy if exists "artista si iscrive" on public.artists;
create policy "artista si iscrive" on public.artists for insert to authenticated
  with check (owner_id = auth.uid() and status = 'pending');

-- ---------- 2. Statistiche (visite e clic) ----------
create table if not exists public.artist_events (
  id         bigint generated always as identity primary key,
  artist_id  uuid not null references public.artists(id) on delete cascade,
  kind       text not null check (kind in ('view', 'instagram', 'website', 'directions')),
  created_at timestamptz not null default now()
);
create index if not exists artist_events_idx on public.artist_events (artist_id, kind, created_at desc);
alter table public.artist_events enable row level security;

-- Chiunque può registrare una visita o un clic; leggerli si fa solo con artist_stats().
drop policy if exists "registro evento" on public.artist_events;
create policy "registro evento" on public.artist_events for insert to anon, authenticated
  with check (true);

-- Numeri per il proprietario dello studio (o l'admin): ultimi 30 giorni e totale.
create or replace function public.artist_stats(p_artist uuid)
returns table (kind text, last30 bigint, total bigint)
language plpgsql stable security definer set search_path = public as $$
begin
  if not exists (select 1 from public.artists a where a.id = p_artist
                 and (a.owner_id = auth.uid() or public.is_admin())) then
    raise exception 'Non autorizzato';
  end if;
  return query
    select e.kind,
           count(*) filter (where e.created_at > now() - interval '30 days'),
           count(*)
    from public.artist_events e
    where e.artist_id = p_artist
    group by e.kind;
end $$;
