-- Brouillons (lien privé, sans compte) et contributions des proches (lien d'invitation).
-- Aucun accès direct aux tables : tout passe par les fonctions ci-dessous, qui exigent le jeton ou l'invitation.
create table if not exists public.lba_brouillons (
  jeton        uuid primary key default gen_random_uuid(),   -- lien privé de l'acheteur
  invite       uuid not null unique default gen_random_uuid(), -- lien à partager aux proches (ne donne pas accès à la planche)
  tpl          text not null default 'monde',
  composition  jsonb not null,
  cree_le      timestamptz not null default now(),
  maj_le       timestamptz not null default now()
);
create table if not exists public.lba_contributions (
  id         bigint generated always as identity primary key,
  brouillon  uuid not null references public.lba_brouillons(jeton) on delete cascade,
  de         text not null,
  message    text not null,
  cree_le    timestamptz not null default now()
);
create index if not exists lba_contributions_brouillon_idx on public.lba_contributions(brouillon);
alter table public.lba_brouillons enable row level security;
alter table public.lba_contributions enable row level security;
revoke all on public.lba_brouillons, public.lba_contributions from anon, authenticated;

create or replace function public.lba_brouillon_enregistrer(p_jeton uuid, p_tpl text, p_composition jsonb)
returns json language plpgsql security definer set search_path = '' as $$
declare r public.lba_brouillons;
begin
  if p_composition is null or jsonb_typeof(p_composition) <> 'object' or octet_length(p_composition::text) > 40000
     or p_tpl is null or p_tpl not in ('monde','histoire','coinL','coinP') then
    raise exception 'brouillon refusé';
  end if;
  -- purge : un brouillon sans modification depuis 90 jours disparaît, avec ses contributions
  delete from public.lba_brouillons where maj_le < now() - interval '90 days';
  if p_jeton is null then
    insert into public.lba_brouillons (tpl, composition) values (p_tpl, p_composition) returning * into r;
  else
    update public.lba_brouillons set tpl = p_tpl, composition = p_composition, maj_le = now() where jeton = p_jeton returning * into r;
    if not found then raise exception 'brouillon introuvable'; end if;
  end if;
  return json_build_object('jeton', r.jeton, 'invite', r.invite);
end $$;

create or replace function public.lba_brouillon_lire(p_jeton uuid)
returns json language sql stable security definer set search_path = '' as $$
  select json_build_object('jeton', b.jeton, 'invite', b.invite, 'tpl', b.tpl, 'composition', b.composition,
    'contributions', coalesce((select json_agg(json_build_object('id', c.id, 'de', c.de, 'message', c.message, 'le', c.cree_le) order by c.id)
                               from public.lba_contributions c where c.brouillon = b.jeton), '[]'::json))
  from public.lba_brouillons b where b.jeton = p_jeton;
$$;

create or replace function public.lba_invitation_lire(p_invite uuid)
returns json language sql stable security definer set search_path = '' as $$
  select json_build_object('prenom', left(b.composition->>'prenom', 60))
  from public.lba_brouillons b where b.invite = p_invite and b.maj_le > now() - interval '90 days';
$$;

create or replace function public.lba_contribuer(p_invite uuid, p_de text, p_message text)
returns boolean language plpgsql security definer set search_path = '' as $$
declare j uuid; d text := btrim(coalesce(p_de, '')); m text := btrim(coalesce(p_message, ''));
begin
  select jeton into j from public.lba_brouillons where invite = p_invite and maj_le > now() - interval '90 days';
  if j is null then raise exception 'invitation introuvable'; end if;
  if char_length(d) not between 1 and 40 or char_length(m) not between 1 and 160 then raise exception 'message refusé'; end if;
  if (select count(*) from public.lba_contributions where brouillon = j) >= 30 then raise exception 'trop de messages'; end if;
  insert into public.lba_contributions (brouillon, de, message) values (j, d, m);
  return true;
end $$;

create or replace function public.lba_contribution_supprimer(p_jeton uuid, p_id bigint)
returns boolean language sql security definer set search_path = '' as $$
  with x as (delete from public.lba_contributions where id = p_id and brouillon = p_jeton returning 1)
  select exists (select 1 from x);
$$;

revoke execute on function public.lba_brouillon_enregistrer(uuid, text, jsonb), public.lba_brouillon_lire(uuid), public.lba_invitation_lire(uuid), public.lba_contribuer(uuid, text, text), public.lba_contribution_supprimer(uuid, bigint) from public;
grant execute on function public.lba_brouillon_enregistrer(uuid, text, jsonb), public.lba_brouillon_lire(uuid), public.lba_invitation_lire(uuid), public.lba_contribuer(uuid, text, text), public.lba_contribution_supprimer(uuid, bigint) to anon, authenticated;
