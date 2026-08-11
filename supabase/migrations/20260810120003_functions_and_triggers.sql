-- NEYA — Phase 1 : fonctions de sécurité et triggers
-- ============================================================

-- is_admin() ---------------------------------------------------
-- Fonction SECURITY DEFINER utilisée par les policies RLS pour vérifier
-- le rôle admin sans provoquer de récursion RLS sur `profiles`, et sans
-- jamais faire confiance à une valeur envoyée par le client.
create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

comment on function public.is_admin() is 'Retourne true si l''utilisateur authentifié courant est admin. À utiliser dans les policies RLS.';

-- handle_new_user() ---------------------------------------------------
-- Déclenché à la création d'un utilisateur Supabase Auth. Lit le rôle
-- demandé dans raw_user_meta_data (renseigné par le server action
-- d'inscription après validation Zod) et le contraint strictement à
-- 'worker' ou 'client' : impossible de devenir admin depuis l'inscription
-- publique, quelle que soit la valeur envoyée par le navigateur.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  requested_role public.user_role;
  initial_status public.account_status;
  new_worker_id uuid;
begin
  requested_role := nullif(new.raw_user_meta_data ->> 'role', '')::public.user_role;

  if requested_role is null or requested_role not in ('worker', 'client') then
    requested_role := 'client';
  end if;

  initial_status := case when requested_role = 'worker' then 'pending' else 'active' end;

  insert into public.profiles (id, role, first_name, last_name, email, account_status)
  values (
    new.id,
    requested_role,
    coalesce(new.raw_user_meta_data ->> 'first_name', ''),
    coalesce(new.raw_user_meta_data ->> 'last_name', ''),
    new.email,
    initial_status
  );

  if requested_role = 'worker' then
    insert into public.workers (profile_id) values (new.id) returning id into new_worker_id;
  end if;

  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- guard_profile_update() ---------------------------------------------------
-- Empêche un utilisateur non-admin de modifier son propre rôle ou son
-- statut de compte, même s'il parvient à forger une requête UPDATE.
create or replace function public.guard_profile_update()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    if new.role is distinct from old.role then
      raise exception 'Modification du rôle non autorisée.';
    end if;
    if new.account_status is distinct from old.account_status then
      raise exception 'Modification du statut de compte non autorisée.';
    end if;
  end if;

  new.updated_at := now();
  return new;
end;
$$;

create trigger before_profile_update
  before update on public.profiles
  for each row execute function public.guard_profile_update();

-- guard_worker_update() ---------------------------------------------------
-- Un worker peut soumettre sa candidature (not_submitted|rejected -> pending)
-- mais seul un admin peut faire passer verification_status à verified/rejected.
create or replace function public.guard_worker_update()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    if new.verification_status is distinct from old.verification_status then
      if not (
        old.verification_status in ('not_submitted', 'rejected')
        and new.verification_status = 'pending'
      ) then
        raise exception 'Changement de statut de vérification non autorisé.';
      end if;
    end if;
  end if;

  new.updated_at := now();
  return new;
end;
$$;

create trigger before_worker_update
  before update on public.workers
  for each row execute function public.guard_worker_update();

-- promote_to_admin() ---------------------------------------------------
-- Fonction d'assistance documentée pour transformer manuellement un
-- utilisateur existant en administrateur depuis le SQL editor Supabase.
-- Volontairement NON exposée via l'API (à exécuter uniquement en tant
-- que postgres/service role dans le SQL editor). Voir README.
create or replace function public.promote_to_admin(target_email text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.profiles
  set role = 'admin', account_status = 'active'
  where email = target_email;

  if not found then
    raise exception 'Aucun profil trouvé pour l''email %', target_email;
  end if;
end;
$$;

comment on function public.promote_to_admin(text) is
  'Usage manuel uniquement (SQL editor Supabase) : select public.promote_to_admin(''email@exemple.com'');';

revoke execute on function public.promote_to_admin(text) from anon, authenticated;
