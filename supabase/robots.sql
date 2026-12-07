-- =====================================================================
--  SI Papara — page Robots (entrainements/robots.html) : les programmes des robots gardés sur le compte de l'élève
--  (il les retrouve sur n'importe quel poste), et l'atelier « robots » de la page « En direct » de l'espace professeur.
--  À coller dans Supabase > SQL Editor > New query > Run (une fois ; rejouable sans risque).
--  Ne touche à rien d'autre dans la base que : la nouvelle table robots_eleves et ses fonctions, et la table « direct »
--  (créée si elle manque) qui accepte en plus l'atelier « robots ».
--  (Les mêmes blocs sont aussi dans schema.sql, pour une installation neuve, et dans direct.sql.)
-- =====================================================================

-- Une ligne par élève, par robot et par activité : son programme MakeCode (le projet tel que MakeCode le donne : header
-- et fichiers), 500 ko au plus. Le tutoriel en cours est dans le header : l'élève le reprend à l'étape où il en était.
create table if not exists public.robots_eleves (
  eleve_id uuid not null references public.eleves on delete cascade,
  robot    text not null check (robot in ('keyestudio', 'maqueen', 'mecanum', 'mbot', 'rover')),
  activite text not null check (activite in ('sumo', 'libre', 'telecommande')),
  projet   jsonb not null,
  maj_le   timestamptz not null default now(),
  primary key (eleve_id, robot, activite)
);
-- les robots ajoutés ensuite (mBot et Rover à carte Arduino, puis le Mecanum le 7 décembre) : une base créée avant eux
-- n'acceptait que keyestudio et maqueen (ou pas le Mecanum)
alter table public.robots_eleves drop constraint if exists robots_eleves_robot_check;
alter table public.robots_eleves add constraint robots_eleves_robot_check check (robot in ('keyestudio', 'maqueen', 'mecanum', 'mbot', 'rover'));
-- l'activité « Télécommande » : une base créée avant elle n'acceptait que sumo et libre (et, quelques heures, « bluetooth »)
alter table public.robots_eleves drop constraint if exists robots_eleves_activite_check;
update public.robots_eleves set activite = 'telecommande' where activite = 'bluetooth';
alter table public.robots_eleves add constraint robots_eleves_activite_check check (activite in ('sumo', 'libre', 'telecommande'));

-- Sécurité : rien n'est lisible avec la clé publique. Les élèves passent par les fonctions ci-dessous (jeton) ;
-- le professeur lit la table (« Ouvrir une copie » dans « En direct ») et peut en effacer des lignes.
alter table public.robots_eleves enable row level security;
drop policy if exists prof_lit on public.robots_eleves;
create policy prof_lit on public.robots_eleves for select to authenticated using (public.is_prof());
drop policy if exists prof_supprime on public.robots_eleves;
create policy prof_supprime on public.robots_eleves for delete to authenticated using (public.is_prof());
revoke all on public.robots_eleves from anon, authenticated;
grant select, delete on public.robots_eleves to authenticated;

-- API élève : la liste de ses programmes (sans leur contenu)
create or replace function public.robots_liste(p_jeton uuid)
returns json language plpgsql stable security definer set search_path = public as $$
declare v uuid := _eleve(p_jeton);
begin
  return coalesce((select json_agg(json_build_object('robot', robot, 'activite', activite, 'maj_le', maj_le) order by maj_le desc)
    from robots_eleves where eleve_id = v), '[]'::json);
end $$;

-- API élève : un de ses programmes ({ projet, maj_le }, ou null s'il n'en a pas)
create or replace function public.robot_lire(p_jeton uuid, p_robot text, p_activite text)
returns json language plpgsql stable security definer set search_path = public as $$
declare v uuid := _eleve(p_jeton); r public.robots_eleves;
begin
  select * into r from robots_eleves where eleve_id = v and robot = p_robot and activite = p_activite;
  if not found then return null; end if;
  return json_build_object('projet', r.projet, 'maj_le', r.maj_le);
end $$;

-- API élève : garder son programme (celui du même robot et de la même activité est remplacé) ; rend l'heure du serveur
create or replace function public.robot_garder(p_jeton uuid, p_robot text, p_activite text, p_projet jsonb)
returns timestamptz language plpgsql security definer set search_path = public as $$
declare v uuid := _eleve(p_jeton); t timestamptz := now();
begin
  if p_robot is null or p_robot not in ('keyestudio', 'maqueen', 'mecanum', 'mbot', 'rover') then raise exception 'ROBOT_INCONNU'; end if;
  if p_activite is null or p_activite not in ('sumo', 'libre', 'telecommande') then raise exception 'ROBOT_ACTIVITE'; end if;
  if p_projet is null or jsonb_typeof(p_projet) <> 'object' or coalesce(jsonb_typeof(p_projet -> 'header'), '') <> 'object'
     or coalesce(jsonb_typeof(p_projet -> 'text'), '') <> 'object' then raise exception 'ROBOT_INVALIDE'; end if;
  if pg_column_size(p_projet) > 500000 then raise exception 'ROBOT_TROP_GROS'; end if;
  insert into robots_eleves (eleve_id, robot, activite, projet, maj_le) values (v, p_robot, p_activite, p_projet, t)
    on conflict (eleve_id, robot, activite) do update set projet = excluded.projet, maj_le = excluded.maj_le;
  return t;
end $$;

-- API élève : effacer son programme (« Recommencer à zéro »)
create or replace function public.robot_effacer(p_jeton uuid, p_robot text, p_activite text)
returns void language plpgsql security definer set search_path = public as $$
declare v uuid := _eleve(p_jeton);
begin
  delete from robots_eleves where eleve_id = v and robot = p_robot and activite = p_activite;
end $$;

do $$
declare f text;
begin
  foreach f in array array['robots_liste(uuid)', 'robot_lire(uuid, text, text)', 'robot_garder(uuid, text, text, jsonb)', 'robot_effacer(uuid, text, text)'] loop
    execute format('revoke execute on function public.%s from public, anon, authenticated', f);
    execute format('grant execute on function public.%s to anon, authenticated', f);
  end loop;
end $$;

-- ---------------------------------------------------------------------
-- « En direct » : la page Robots pousse le programme en cours de l'élève et la mission du tutoriel (atelier « robots »).
-- Même bloc que supabase/direct.sql (la table est créée si elle manque ; sinon elle accepte en plus l'atelier « robots »).
-- ---------------------------------------------------------------------
create table if not exists public.direct (
  eleve_id uuid not null references public.eleves on delete cascade,
  atelier  text not null check (atelier in ('schemas', 'planeur', 'robots')),
  etat     jsonb not null default '{}'::jsonb,
  info     jsonb not null default '{}'::jsonb,
  maj_le   timestamptz not null default now(),
  vu_le    timestamptz not null default now(),
  primary key (eleve_id, atelier)
);
create index if not exists direct_atelier on public.direct (atelier, vu_le desc);
alter table public.direct drop constraint if exists direct_atelier_check;
alter table public.direct add constraint direct_atelier_check check (atelier in ('schemas', 'planeur', 'robots'));

alter table public.direct enable row level security;
drop policy if exists prof_lit on public.direct;
create policy prof_lit on public.direct for select to authenticated using (public.is_prof());
drop policy if exists prof_supprime on public.direct;
create policy prof_supprime on public.direct for delete to authenticated using (public.is_prof());
revoke all on public.direct from anon, authenticated;
grant select, delete on public.direct to authenticated;

create or replace function public.direct_pousser(p_jeton uuid, p_atelier text, p_etat jsonb, p_info jsonb)
returns timestamptz language plpgsql security definer set search_path = public as $$
declare v uuid := _eleve(p_jeton); t timestamptz := now(); i jsonb := coalesce(p_info, '{}'::jsonb);
begin
  if p_atelier is null or p_atelier not in ('schemas', 'planeur', 'robots') then raise exception 'DIRECT_ATELIER'; end if;
  if jsonb_typeof(i) <> 'object' or pg_column_size(i) > 4000 then i := '{}'::jsonb; end if;
  if p_etat is not null then
    if jsonb_typeof(p_etat) <> 'object' then raise exception 'DIRECT_INVALIDE'; end if;
    if pg_column_size(p_etat) > 300000 then raise exception 'DIRECT_TROP_GROS'; end if;
    insert into direct (eleve_id, atelier, etat, info, maj_le, vu_le) values (v, p_atelier, p_etat, i, t, t)
      on conflict (eleve_id, atelier) do update set etat = excluded.etat, info = excluded.info, maj_le = excluded.maj_le, vu_le = excluded.vu_le;
  else
    insert into direct (eleve_id, atelier, info, maj_le, vu_le) values (v, p_atelier, i, t, t)
      on conflict (eleve_id, atelier) do update set info = excluded.info, vu_le = excluded.vu_le;
  end if;
  return t;
end $$;

do $$
begin
  execute 'revoke execute on function public.direct_pousser(uuid, text, jsonb, jsonb) from public, anon, authenticated';
  execute 'grant execute on function public.direct_pousser(uuid, text, jsonb, jsonb) to anon, authenticated';
end $$;
