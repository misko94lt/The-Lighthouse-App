-- =====================================================================
-- The Lighthouse — schema Supabase v2 (app web / PWA)
-- Incolla TUTTO in Supabase > SQL Editor e premi Run.
--
-- ATTENZIONE: la prima parte CANCELLA le vecchie tabelle (artists,
-- bookings, merch, profiles, reviews). Al 18/12/2026 erano vuote.
--
-- Idee chiave:
--  * Tutti possono VEDERE artisti e recensioni, anche senza login.
--  * Per scrivere una recensione serve un account (cliente).
--  * Un tatuatore può "rivendicare" il suo profilo; tu (admin) approvi
--    e da quel momento lo gestisce lui.
--  * Ruoli: customer (default), artist, admin. Il ruolo si cambia
--    solo dal database, mai dall'app.
-- =====================================================================

-- ---------- 0. Pulizia vecchio schema ----------
drop trigger if exists on_auth_user_created on auth.users;
drop table if exists public.bookings cascade;
drop table if exists public.merch cascade;
drop table if exists public.reviews cascade;
drop table if exists public.artist_claims cascade;
drop table if exists public.artist_photos cascade;
drop table if exists public.artists cascade;
drop table if exists public.profiles cascade;
drop function if exists public.handle_new_user() cascade;
drop function if exists public.is_admin() cascade;

-- ---------- 1. Profili utente ----------
create table public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  full_name   text,
  avatar_url  text,
  role        text not null default 'customer'
              check (role in ('customer', 'artist', 'admin')),
  created_at  timestamptz not null default now()
);

-- Crea il profilo in automatico quando qualcuno si registra.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, new.raw_user_meta_data ->> 'full_name');
  return new;
end $$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- "Sono admin?" — usata dalle regole di sicurezza.
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

-- Nessuno può cambiarsi il ruolo da solo dall'app.
create or replace function public.protect_profile_role()
returns trigger language plpgsql as $$
begin
  if new.role is distinct from old.role and not public.is_admin()
     and current_user in ('authenticated', 'anon') then
    raise exception 'Non puoi cambiare il ruolo';
  end if;
  return new;
end $$;

create trigger protect_profile_role
  before update on public.profiles
  for each row execute function public.protect_profile_role();

-- ---------- 2. Artisti ----------
create table public.artists (
  id               uuid primary key default gen_random_uuid(),
  owner_id         uuid references public.profiles(id) on delete set null, -- chi lo gestisce (dopo la rivendicazione)
  slug             text unique not null,          -- per il link: thelighthouse.app/a/<slug>
  name             text not null,
  studio_name      text,
  city             text,
  country          text default 'IT',
  address          text,
  lat              double precision,
  lng              double precision,
  styles           text[] not null default '{}',  -- es. {blackwork, realistico}
  bio              text,
  avatar_url       text,
  cover_url        text,
  instagram        text,                          -- handle senza @
  website          text,
  price_from       integer,                       -- euro
  walk_ins         boolean not null default false,
  languages        text[] not null default '{}',
  verified         boolean not null default false, -- badge "profilo verificato" (solo admin)
  is_premium       boolean not null default false, -- per il futuro abbonamento (solo admin/Stripe)
  rating_avg       numeric(2,1) not null default 0, -- calcolato in automatico
  review_count     integer not null default 0,      -- calcolato in automatico
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

create index artists_city_idx on public.artists (lower(city));
create index artists_styles_idx on public.artists using gin (styles);
create index artists_rating_idx on public.artists (rating_avg desc);

-- Il proprietario può modificare il suo profilo, ma NON badge,
-- premium, proprietario e voti (li gestisce solo admin / il database).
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
  end if;
  return new;
end $$;

create trigger protect_artist_fields
  before update on public.artists
  for each row execute function public.protect_artist_fields();

-- ---------- 3. Portfolio (foto dei lavori) ----------
create table public.artist_photos (
  id         uuid primary key default gen_random_uuid(),
  artist_id  uuid not null references public.artists(id) on delete cascade,
  url        text not null,
  caption    text,
  position   integer not null default 0,
  created_at timestamptz not null default now()
);
create index artist_photos_artist_idx on public.artist_photos (artist_id, position);

-- ---------- 4. Recensioni ----------
create table public.reviews (
  id         uuid primary key default gen_random_uuid(),
  artist_id  uuid not null references public.artists(id) on delete cascade,
  user_id    uuid not null references public.profiles(id) on delete cascade,
  rating     smallint not null check (rating between 1 and 5),
  comment    text check (char_length(comment) <= 2000),
  photo_url  text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (artist_id, user_id)              -- una recensione per artista a persona
);
create index reviews_artist_idx on public.reviews (artist_id, created_at desc);

-- Ricalcola media voti e numero recensioni dell'artista.
create or replace function public.refresh_artist_rating()
returns trigger language plpgsql security definer set search_path = public as $$
declare a uuid := coalesce(new.artist_id, old.artist_id);
begin
  update public.artists set
    rating_avg   = coalesce((select round(avg(rating)::numeric, 1) from public.reviews where artist_id = a), 0),
    review_count = (select count(*) from public.reviews where artist_id = a)
  where id = a;
  return null;
end $$;

create trigger refresh_artist_rating
  after insert or update or delete on public.reviews
  for each row execute function public.refresh_artist_rating();

-- Un tatuatore non può recensire sé stesso.
create or replace function public.block_self_review()
returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  if exists (select 1 from public.artists where id = new.artist_id and owner_id = new.user_id) then
    raise exception 'Non puoi recensire il tuo profilo';
  end if;
  return new;
end $$;

create trigger block_self_review
  before insert or update on public.reviews
  for each row execute function public.block_self_review();

-- ---------- 5. Rivendicazione profilo ----------
-- Il tatuatore chiede "questo profilo è mio"; tu verifichi (es. DM su
-- Instagram) e approvi mettendo status = 'approved'.
create table public.artist_claims (
  id         uuid primary key default gen_random_uuid(),
  artist_id  uuid not null references public.artists(id) on delete cascade,
  user_id    uuid not null references public.profiles(id) on delete cascade,
  message    text,
  status     text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now(),
  unique (artist_id, user_id)
);

-- Quando approvi: l'utente diventa proprietario e prende il ruolo artist.
create or replace function public.apply_approved_claim()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.status = 'approved' and old.status is distinct from 'approved' then
    update public.artists  set owner_id = new.user_id where id = new.artist_id;
    update public.profiles set role = 'artist' where id = new.user_id and role = 'customer';
  end if;
  return new;
end $$;

create trigger apply_approved_claim
  after update on public.artist_claims
  for each row execute function public.apply_approved_claim();

-- ---------- 6. Regole di sicurezza (Row Level Security) ----------
alter table public.profiles      enable row level security;
alter table public.artists       enable row level security;
alter table public.artist_photos enable row level security;
alter table public.reviews       enable row level security;
alter table public.artist_claims enable row level security;

-- Profili: nomi visibili a tutti (servono per le recensioni), modifica solo il proprio.
create policy "profili visibili"   on public.profiles for select using (true);
create policy "modifico il mio"    on public.profiles for update using (id = auth.uid() or public.is_admin());

-- Artisti: visibili a TUTTI, anche senza login.
create policy "artisti visibili"   on public.artists for select using (true);
create policy "admin crea"         on public.artists for insert with check (public.is_admin());
create policy "admin o owner modifica" on public.artists for update using (public.is_admin() or owner_id = auth.uid());
create policy "admin elimina"      on public.artists for delete using (public.is_admin());

-- Portfolio: visibile a tutti, gestito da admin o proprietario.
create policy "foto visibili"      on public.artist_photos for select using (true);
create policy "owner gestisce foto" on public.artist_photos for all
  using (public.is_admin() or exists (select 1 from public.artists a where a.id = artist_id and a.owner_id = auth.uid()))
  with check (public.is_admin() or exists (select 1 from public.artists a where a.id = artist_id and a.owner_id = auth.uid()));

-- Recensioni: visibili a tutti; ognuno scrive/modifica/cancella solo le sue.
create policy "recensioni visibili" on public.reviews for select using (true);
create policy "scrivo la mia"       on public.reviews for insert with check (user_id = auth.uid());
create policy "modifico la mia"     on public.reviews for update using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "cancello la mia"     on public.reviews for delete using (user_id = auth.uid() or public.is_admin());

-- Rivendicazioni: le vedi solo tu (chi la fa) e l'admin; solo l'admin approva.
create policy "vedo le mie richieste" on public.artist_claims for select using (user_id = auth.uid() or public.is_admin());
create policy "faccio richiesta"      on public.artist_claims for insert with check (user_id = auth.uid() and status = 'pending');
create policy "admin decide"          on public.artist_claims for update using (public.is_admin());

-- ---------- 7. Foto (Storage) ----------
-- Bucket pubblico "images". Ognuno carica solo nella sua cartella: images/<id utente>/...
insert into storage.buckets (id, name, public)
values ('images', 'images', true)
on conflict (id) do nothing;

drop policy if exists "immagini visibili" on storage.objects;
drop policy if exists "carico nella mia cartella" on storage.objects;
drop policy if exists "cancello le mie immagini" on storage.objects;

create policy "immagini visibili" on storage.objects for select
  using (bucket_id = 'images');
create policy "carico nella mia cartella" on storage.objects for insert to authenticated
  with check (bucket_id = 'images' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "cancello le mie immagini" on storage.objects for delete to authenticated
  using (bucket_id = 'images' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin()));

-- =====================================================================
-- DOPO: per diventare admin, registrati nell'app e poi esegui qui
-- (con la TUA email):
--   update public.profiles set role = 'admin'
--   where id = (select id from auth.users where email = 'tua@email.com');
-- =====================================================================
