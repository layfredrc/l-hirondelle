-- Base de la réservation en ligne (Neon, Postgres). À coller dans l'éditeur SQL de Neon ; sans danger si on le rejoue.
create table if not exists reservations (
  id uuid primary key,
  date date not null,
  time smallint not null check (time between 0 and 1439), -- minutes depuis minuit, heure de Bordeaux
  party smallint not null check (party between 1 and 99),
  name text not null check (length(name) between 1 and 80),
  phone text not null default '' check (length(phone) <= 24),
  note text not null default '' check (length(note) <= 300),
  status text not null default 'confirmed' check (status in ('confirmed', 'seated', 'noshow', 'cancelled')),
  source text not null default 'site' check (source in ('site', 'telephone')),
  created_at timestamptz not null default now()
);
alter table reservations alter column source set default 'site';
create index if not exists reservations_date on reservations (date);

-- services fermés à la réservation en ligne
create table if not exists closures (
  date date not null,
  service text not null check (service in ('midi', 'soir')),
  primary key (date, service)
);

-- une seule ligne ; tant qu'elle manque, le serveur prend les valeurs de src/data/hours.ts
create table if not exists settings (
  only_row boolean primary key default true check (only_row),
  seats smallint not null check (seats between 1 and 300),
  duration smallint not null check (duration between 15 and 300),
  last_arrival smallint not null check (last_arrival between 0 and 120),
  max_party smallint not null check (max_party between 1 and 30),
  notice smallint not null check (notice between 0 and 1440)
);

-- limite d'essais par visiteur (l'adresse IP n'est jamais gardée en clair) ; purgée au fil de l'eau
create table if not exists attempts (
  key text not null,
  at timestamptz not null default now()
);
create index if not exists attempts_key on attempts (key, at);

-- Couverts pris par jour et par heure : tout ce que le site public a le droit de savoir des réservations.
create or replace view occupancy as
  select date, time, sum(party)::int as party from reservations where status in ('confirmed', 'seated') group by date, time;

-- Une demande déjà enregistrée sous cet identifiant ? null = non, true = la même, false = une autre.
create or replace function same_request(p_id uuid, p_date date, p_time int, p_party int, p_name text, p_phone text) returns boolean
  language sql stable security definer set search_path = pg_catalog, public, pg_temp as
  $$ select date = p_date and time = p_time and party = p_party and name = p_name and phone = p_phone from public.reservations where id = p_id $$;

-- Compte un essai et rend le nombre d'essais récents, sans donner accès à la table.
create or replace function count_attempt(p_key text, p_minutes int) returns int
  language plpgsql volatile security definer set search_path = pg_catalog, public, pg_temp as
  $$ begin
    delete from public.attempts where at < now() - interval '1 day';
    insert into public.attempts (key) values (p_key);
    return (select count(*) from public.attempts where key = p_key and at > now() - make_interval(mins => p_minutes));
  end $$;

-- Deux accès séparés. Le mot de passe de chacun se choisit à part (docs/reservation-serveur.md), jamais dans ce fichier.
do $$ begin
  if not exists (select from pg_roles where rolname = 'hirondelle_site') then create role hirondelle_site login; end if;
  if not exists (select from pg_roles where rolname = 'hirondelle_gestion') then create role hirondelle_gestion login; end if;
end $$;
revoke all on reservations, closures, settings, attempts, occupancy from public, hirondelle_site, hirondelle_gestion;
revoke all on function same_request, count_attempt from public;
grant usage on schema public to hirondelle_site, hirondelle_gestion;

-- le site : places prises et ajout d'une réservation ; ni lecture des noms, ni modification, ni suppression
grant select on occupancy, closures, settings to hirondelle_site;
grant insert (id, date, time, party, name, phone, note) on reservations to hirondelle_site;
grant execute on function same_request, count_attempt to hirondelle_site;

-- la gestion : l'agenda complet ; une réservation s'annule, elle ne s'efface pas
grant select, insert, update on reservations to hirondelle_gestion;
grant select, insert, delete on closures to hirondelle_gestion;
grant select, insert, update on settings to hirondelle_gestion;
grant execute on function count_attempt to hirondelle_gestion;
