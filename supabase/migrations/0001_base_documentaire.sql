-- La Belle Année : base documentaire (aucune donnée personnelle ici).
-- Une ligne par année ouverte ; le site lit "donnees" pour composer les planches.
create table if not exists public.annees (
  annee       int primary key check (annee between 1900 and 2100),
  donnees     jsonb not null,
  publiee     boolean not null default false,
  maj_le      timestamptz not null default now()
);

-- Suivi de vérification, fait par fait : A = recoupé sur une source consultée,
-- B = à revérifier avant impression, ~ = ordre de grandeur assumé.
create table if not exists public.faits (
  id          bigint generated always as identity primary key,
  annee       int not null references public.annees(annee) on delete cascade,
  module      text not null,
  enonce      text not null,
  statut      text not null default 'B' check (statut in ('A','B','~')),
  source_url  text,
  verifie_le  date
);
create index if not exists faits_annee_idx on public.faits(annee);

alter table public.annees enable row level security;
alter table public.faits  enable row level security;

-- Lecture publique des seules années publiées ; écriture réservée à la clé de service.
drop policy if exists "lecture des années publiées" on public.annees;
create policy "lecture des années publiées" on public.annees
  for select to anon, authenticated using (publiee);
