-- =====================================================================
-- The Lighthouse — aggiornamento 003: recensioni affidabili + preventivi
-- Da eseguire UNA volta in Supabase > SQL Editor > Run, DOPO 002.
-- Non cancella nessun dato. Si può rilanciare senza problemi.
-- Diviso in 3 parti: se il copia-incolla taglia il testo, lanciale una alla volta.
--
--  * Recensione: foto del tatuaggio guarito, mese del tatuaggio,
--    risposta pubblica dell'artista, segnalazione all'admin.
--  * Preventivo: il cliente scrive all'artista (idea, zona, misura, budget);
--    l'artista risponde da "Il mio studio".
-- =====================================================================

-- ======================= PARTE 1: recensioni =========================
alter table public.reviews add column if not exists healed_photo_url text;
alter table public.reviews add column if not exists tattoo_month     text;  -- es. "2026-05"
alter table public.reviews add column if not exists artist_reply     text check (char_length(artist_reply) <= 1000);
alter table public.reviews add column if not exists artist_reply_at  timestamptz;
alter table public.reviews add column if not exists hidden           boolean not null default false;

-- Chi scrive la recensione non può toccare risposta dell'artista e stato "nascosta".
create or replace function public.protect_review_fields()
returns trigger language plpgsql as $$
begin
  if not public.is_admin() and current_user in ('authenticated', 'anon') then
    if tg_op = 'INSERT' then
      new.artist_reply := null; new.artist_reply_at := null; new.hidden := false;
    else
      new.artist_reply := old.artist_reply; new.artist_reply_at := old.artist_reply_at; new.hidden := old.hidden;
    end if;
  end if;
  return new;
end $$;

drop trigger if exists protect_review_fields on public.reviews;
create trigger protect_review_fields
  before insert or update on public.reviews
  for each row execute function public.protect_review_fields();

-- Media voti senza le recensioni nascoste.
create or replace function public.refresh_artist_rating()
returns trigger language plpgsql security definer set search_path = public as $$
declare a uuid := coalesce(new.artist_id, old.artist_id);
begin
  update public.artists set
    rating_avg   = coalesce((select round(avg(rating)::numeric, 1) from public.reviews where artist_id = a and not hidden), 0),
    review_count = (select count(*) from public.reviews where artist_id = a and not hidden)
  where id = a;
  return null;
end $$;

drop policy if exists "recensioni visibili" on public.reviews;
create policy "recensioni visibili" on public.reviews for select
  using (not hidden or user_id = auth.uid() or public.is_admin());

drop policy if exists "admin modera" on public.reviews;
create policy "admin modera" on public.reviews for update using (public.is_admin());

-- L'artista (proprietario del profilo) risponde. Testo vuoto = cancella risposta.
create or replace function public.reply_to_review(p_review uuid, p_reply text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from public.reviews r join public.artists a on a.id = r.artist_id
                 where r.id = p_review and (a.owner_id = auth.uid() or public.is_admin())) then
    raise exception 'Non autorizzato';
  end if;
  update public.reviews set
    artist_reply    = nullif(btrim(p_reply), ''),
    artist_reply_at = case when nullif(btrim(p_reply), '') is null then null else now() end
  where id = p_review;
end $$;

-- ======================= PARTE 2: segnalazioni =======================
create table if not exists public.review_reports (
  id         uuid primary key default gen_random_uuid(),
  review_id  uuid not null references public.reviews(id) on delete cascade,
  user_id    uuid not null references public.profiles(id) on delete cascade,
  reason     text not null check (char_length(reason) <= 500),
  status     text not null default 'open' check (status in ('open', 'closed')),
  created_at timestamptz not null default now(),
  unique (review_id, user_id)
);
alter table public.review_reports enable row level security;

drop policy if exists "segnalo" on public.review_reports;
create policy "segnalo" on public.review_reports for insert to authenticated
  with check (user_id = auth.uid() and status = 'open');
drop policy if exists "admin vede segnalazioni" on public.review_reports;
create policy "admin vede segnalazioni" on public.review_reports for select using (public.is_admin());
drop policy if exists "admin chiude segnalazioni" on public.review_reports;
create policy "admin chiude segnalazioni" on public.review_reports for update using (public.is_admin());

-- ======================= PARTE 3: preventivi =========================
create table if not exists public.quote_requests (
  id           uuid primary key default gen_random_uuid(),
  artist_id    uuid not null references public.artists(id) on delete cascade,
  user_id      uuid not null references public.profiles(id) on delete cascade,
  idea         text not null check (char_length(idea) <= 2000),
  placement    text check (char_length(placement) <= 100),
  size         text check (char_length(size) <= 100),
  budget       integer check (budget >= 0),
  timing       text check (char_length(timing) <= 100),
  contact      text not null check (char_length(contact) <= 200),
  reference_url text,
  status       text not null default 'new' check (status in ('new', 'replied', 'declined')),
  artist_reply text check (char_length(artist_reply) <= 2000),
  replied_at   timestamptz,
  created_at   timestamptz not null default now()
);
create index if not exists quote_requests_artist_idx on public.quote_requests (artist_id, created_at desc);
create index if not exists quote_requests_user_idx on public.quote_requests (user_id, created_at desc);
alter table public.quote_requests enable row level security;

drop policy if exists "chiedo preventivo" on public.quote_requests;
create policy "chiedo preventivo" on public.quote_requests for insert to authenticated
  with check (user_id = auth.uid() and status = 'new' and artist_reply is null
              and exists (select 1 from public.artists a where a.id = artist_id
                          and a.status = 'approved' and a.owner_id is not null and a.owner_id <> auth.uid()));
drop policy if exists "vedo i preventivi" on public.quote_requests;
create policy "vedo i preventivi" on public.quote_requests for select
  using (user_id = auth.uid() or public.is_admin()
         or exists (select 1 from public.artists a where a.id = artist_id and a.owner_id = auth.uid()));
drop policy if exists "cancello il mio preventivo" on public.quote_requests;
create policy "cancello il mio preventivo" on public.quote_requests for delete using (user_id = auth.uid());

-- L'artista risponde o rifiuta (p_status = 'replied' oppure 'declined').
create or replace function public.answer_quote(p_quote uuid, p_status text, p_reply text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if p_status not in ('replied', 'declined') then raise exception 'Stato non valido'; end if;
  if not exists (select 1 from public.quote_requests q join public.artists a on a.id = q.artist_id
                 where q.id = p_quote and (a.owner_id = auth.uid() or public.is_admin())) then
    raise exception 'Non autorizzato';
  end if;
  update public.quote_requests set
    status = p_status, artist_reply = nullif(btrim(p_reply), ''), replied_at = now()
  where id = p_quote;
end $$;

-- Conta anche le richieste di preventivo nelle statistiche dello studio.
alter table public.artist_events drop constraint if exists artist_events_kind_check;
alter table public.artist_events add constraint artist_events_kind_check
  check (kind in ('view', 'instagram', 'website', 'directions', 'quote'));
