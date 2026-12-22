-- La Belle Année. Le projet Supabase est partagé avec d'autres tables (bd_*) :
-- tout ce qui appartient à La Belle Année porte le préfixe lba_.

-- Base documentaire (aucune donnée personnelle) : une ligne par année ouverte.
create table if not exists public.lba_annees (
  annee    int primary key check (annee between 1900 and 2100),
  donnees  jsonb not null,
  publiee  boolean not null default false,
  maj_le   timestamptz not null default now()
);

-- Suivi de vérification, fait par fait : A = recoupé sur une source consultée,
-- B = à revérifier avant impression, ~ = ordre de grandeur assumé.
create table if not exists public.lba_faits (
  id          bigint generated always as identity primary key,
  annee       int not null references public.lba_annees(annee) on delete cascade,
  module      text not null,
  enonce      text not null,
  statut      text not null default 'B' check (statut in ('A','B','~')),
  source_url  text,
  verifie_le  date
);
create index if not exists lba_faits_annee_idx on public.lba_faits(annee);

-- Commandes : données personnelles (prénoms, messages, adresse). Aucun accès public,
-- seules les fonctions serveur (clé secrète) lisent et écrivent.
create table if not exists public.lba_commandes (
  id                    uuid primary key default gen_random_uuid(),
  cree_le               timestamptz not null default now(),
  statut                text not null default 'attente'
                        check (statut in ('attente','payee','prete','a_imprimer','chez_imprimeur','erreur','annulee')),
  produit               text not null check (produit in ('fichier','planche','diptyque','coin')),
  planches              text[] not null,
  montant               int not null,
  port                  int not null default 0,
  jeton                 text not null,
  composition           jsonb not null,
  photos                text[] not null default '{}',
  fichiers              text[] not null default '{}',
  email                 text,
  livraison             jsonb,
  stripe_session        text,
  stripe_paiement       text,
  imprimeur_ref         text,
  erreur                text,
  payee_le              timestamptz,
  traitee_le            timestamptz,
  photos_supprimees_le  timestamptz
);
create index if not exists lba_commandes_statut_idx on public.lba_commandes(statut, cree_le);

alter table public.lba_annees    enable row level security;
alter table public.lba_faits     enable row level security;
alter table public.lba_commandes enable row level security;

drop policy if exists "lba lecture des années publiées" on public.lba_annees;
create policy "lba lecture des années publiées" on public.lba_annees
  for select to anon, authenticated using (publiee);

-- Fichiers privés : photos envoyées à la commande (supprimées après fabrication) et PDF produits.
insert into storage.buckets (id, name, public) values ('lba', 'lba', false)
  on conflict (id) do nothing;
