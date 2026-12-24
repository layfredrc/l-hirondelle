-- Base de la réservation en ligne (Neon, Postgres). À coller une fois dans l'éditeur SQL de Neon ; sans danger si on le rejoue.
create table if not exists reservations (
  id uuid primary key,
  date date not null,
  time smallint not null check (time between 0 and 1439), -- minutes depuis minuit, heure de Bordeaux
  party smallint not null check (party between 1 and 99),
  name text not null check (length(name) between 1 and 80),
  phone text not null default '' check (length(phone) <= 24),
  note text not null default '' check (length(note) <= 300),
  status text not null default 'confirmed' check (status in ('confirmed', 'seated', 'noshow', 'cancelled')),
  source text not null check (source in ('site', 'telephone')),
  created_at timestamptz not null default now()
);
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
