-- Base de la réservation et de la commande à emporter (Neon, Postgres). À coller dans l'éditeur SQL de Neon ; sans danger si on le rejoue.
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
alter table reservations add column if not exists email text not null default '' check (length(email) <= 254);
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

-- Commandes à emporter. Lignes et prix figés à la commande (src/lib/order.ts, PlacedLine) ; montants en centimes.
create table if not exists orders (
  id uuid primary key, -- connu du seul client : il lui sert à suivre sa commande
  number int generated always as identity,
  date date not null,
  time smallint not null check (time between 0 and 1439), -- heure de retrait, minutes depuis minuit
  name text not null check (length(name) between 1 and 80),
  phone text not null check (length(phone) <= 24),
  lines jsonb not null check (jsonb_typeof(lines) = 'array' and jsonb_array_length(lines) between 1 and 40 and length(lines::text) <= 40000),
  total int not null check (total between 0 and 10000000),
  status text not null default 'new' check (status in ('new', 'preparing', 'ready', 'collected', 'cancelled')),
  created_at timestamptz not null default now()
);
alter table orders add column if not exists email text not null default '' check (length(email) <= 254);
create index if not exists orders_date on orders (date);

-- une seule ligne ; tant qu'elle manque, le serveur prend les valeurs de src/data/hours.ts
create table if not exists order_settings (
  only_row boolean primary key default true check (only_row),
  paused boolean not null default false,
  prep smallint not null check (prep between 5 and 180),
  per_slot smallint not null check (per_slot between 1 and 50),
  minimum smallint not null check (minimum between 0 and 100)
);
create table if not exists sold_out (item text primary key check (length(item) <= 200));

-- Retraits déjà pris : tout ce que le site public a le droit de savoir des commandes.
create or replace view pickups as select date, time from orders where status <> 'cancelled';

-- Suivi d'une commande par son identifiant : ni nom, ni téléphone, ni contenu.
create or replace function order_progress(p_id uuid) returns table (number int, status text, date date, "time" smallint)
  language sql stable security definer set search_path = pg_catalog, public, pg_temp as
  $$ select o.number, o.status, o.date, o.time from public.orders o where o.id = p_id $$;

-- Une commande déjà enregistrée sous cet identifiant ? null = non, true = la même, false = une autre. L'heure n'est pas comparée.
create or replace function same_order(p_id uuid, p_name text, p_phone text, p_lines jsonb) returns boolean
  language sql stable security definer set search_path = pg_catalog, public, pg_temp as
  $$ select name = p_name and phone = p_phone and lines = p_lines from public.orders where id = p_id $$;

-- File d'attente des e-mails (server/outbox.ts) : ni adresse ni contenu ici, seulement de quoi les retrouver.
create table if not exists emails (
  id uuid primary key,
  kind text not null check (kind in ('booked', 'changed', 'cancelled', 'reminder', 'ordered', 'ready', 'order-cancelled', 'house-booked', 'house-ordered')),
  reservation uuid references reservations on delete cascade,
  order_id uuid references orders on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'sending', 'sent', 'failed', 'dropped')),
  attempts smallint not null default 0,
  next_at timestamptz not null default now(), -- pas avant : délai « Défaire », puis attente entre deux essais
  error text not null default '' check (length(error) <= 200),
  created_at timestamptz not null default now(),
  sent_at timestamptz,
  check (num_nonnulls(reservation, order_id) = 1)
);
alter table emails drop constraint if exists emails_status_check;
alter table emails add constraint emails_status_check check (status in ('pending', 'sending', 'sent', 'failed', 'dropped'));
drop index if exists emails_due;
create index if not exists emails_waiting on emails (next_at) where status in ('pending', 'sending');
create index if not exists emails_reservation on emails (reservation);
create index if not exists emails_order on emails (order_id);

-- Le site note qu'un e-mail qu'il vient d'inscrire est parti ; il ne peut rien lire de la file.
create or replace function email_sent(p_id uuid) returns void
  language sql volatile security definer set search_path = pg_catalog, public, pg_temp as
  $$ update public.emails set status = 'sent', sent_at = now() where id = p_id and status in ('pending', 'sending') $$;

-- Adresse corrigée par le client en renvoyant la même demande (réponse perdue) : vrai si elle a changé. Pendant une heure, avec l'identifiant que lui seul connaît.
create or replace function correct_email(p_id uuid, p_email text) returns boolean
  language plpgsql volatile security definer set search_path = pg_catalog, public, pg_temp as
  $$ begin
    update public.reservations set email = p_email where id = p_id and email <> p_email and status = 'confirmed' and created_at > now() - interval '1 hour';
    if not found then
      update public.orders set email = p_email where id = p_id and email <> p_email and status <> 'cancelled' and created_at > now() - interval '1 hour';
    end if;
    if not found then return false; end if;
    delete from public.emails where (reservation = p_id or order_id = p_id) and status = 'pending' and kind in ('booked', 'ordered');
    return true;
  end $$;

-- Tickets de cuisine (gestion/server/printer.ts). Remplie par la gestion seule, à partir des commandes.
create table if not exists tickets (
  job int primary key generated always as identity,
  order_id uuid not null references orders on delete cascade,
  kind text not null check (kind in ('order', 'copy', 'cancelled')),
  status text not null default 'pending' check (status in ('pending', 'sending', 'printed', 'dropped')),
  attempts smallint not null default 0,
  unsure boolean not null default false, -- un essai est resté sans réponse : le suivant est marqué « peut-être en double »
  next_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  printed_at timestamptz
);
create unique index if not exists tickets_once on tickets (order_id) where kind = 'order' and status <> 'dropped';
create index if not exists tickets_order on tickets (order_id);
create index if not exists tickets_waiting on tickets (next_at) where status in ('pending', 'sending');
-- dernière question de l'imprimante, une seule ligne
create table if not exists printer (
  only_row boolean primary key default true check (only_row),
  seen_at timestamptz not null default now(),
  problem text not null default '' check (problem in ('', 'paper', 'cover', 'error'))
);

-- Clients importés d'un fichier (gestion/server/customers.ts). `key` : téléphone ou e-mail, règle de customerKey (src/lib/customers.ts).
create table if not exists customers (
  key text primary key check (length(key) between 1 and 254),
  name text not null default '' check (length(name) <= 80),
  phone text not null default '' check (length(phone) <= 24),
  email text not null default '' check (length(email) <= 254),
  note text not null default '' check (length(note) <= 300),
  updated_at timestamptz not null default now()
);

-- Deux accès séparés. Le mot de passe de chacun se choisit à part (docs/reservation-serveur.md), jamais dans ce fichier.
do $$ begin
  if not exists (select from pg_roles where rolname = 'hirondelle_site') then create role hirondelle_site login; end if;
  if not exists (select from pg_roles where rolname = 'hirondelle_gestion') then create role hirondelle_gestion login; end if;
end $$;
revoke all on reservations, closures, settings, attempts, occupancy, orders, order_settings, sold_out, pickups, emails, tickets, printer, customers from public, hirondelle_site, hirondelle_gestion;
revoke all on function same_request, count_attempt, order_progress, same_order, email_sent, correct_email from public;
grant usage on schema public to hirondelle_site, hirondelle_gestion;

-- le site : places prises et ajout d'une réservation ; ni lecture des noms, ni modification, ni suppression
grant select on occupancy, closures, settings to hirondelle_site;
grant insert (id, date, time, party, name, phone, email, note) on reservations to hirondelle_site;
grant execute on function same_request, count_attempt to hirondelle_site;

-- la gestion : l'agenda complet ; une réservation s'annule, elle ne s'efface pas
grant select, insert, update on reservations to hirondelle_gestion;
grant select, insert, delete on closures to hirondelle_gestion;
grant select, insert, update on settings to hirondelle_gestion;
grant execute on function count_attempt to hirondelle_gestion;

-- commandes, mêmes principes : le site ajoute et suit par identifiant, la gestion voit tout et n'efface rien
grant select on pickups, order_settings, sold_out to hirondelle_site;
grant insert (id, date, time, name, phone, email, lines, total) on orders to hirondelle_site;
grant execute on function order_progress, same_order to hirondelle_site;
grant select on orders to hirondelle_gestion;
grant update (status) on orders to hirondelle_gestion;
grant select, insert, update on order_settings to hirondelle_gestion;
grant select, insert, delete on sold_out to hirondelle_gestion;

-- e-mails : le site inscrit et note l'envoi, la gestion gère la file
grant insert (id, kind, reservation, order_id, next_at) on emails to hirondelle_site;
grant execute on function email_sent, correct_email to hirondelle_site;
grant select, insert, update, delete on emails to hirondelle_gestion;

-- clients importés : la gestion seulement ; un client peut demander à en être retiré
grant select, insert, update, delete on customers to hirondelle_gestion;

-- impression : la gestion seulement
grant select, insert, update, delete on tickets to hirondelle_gestion;
grant select, insert, update on printer to hirondelle_gestion;
