-- CORRECTIF BUG CRITIQUE — trouvé lors de la validation live Phase 1
-- ============================================================
-- bootstrap admin impossible : promote_to_admin() est SECURITY DEFINER et
-- contourne la RLS, mais le trigger BEFORE UPDATE guard_profile_update()
-- s'exécute quel que soit le chemin d'appel. Or auth.uid() est NULL hors
-- contexte de requête applicative (SQL editor, rôle postgres...), donc
-- is_admin() renvoie false et le trigger bloque le tout premier
-- changement de rôle — rendant la procédure de bootstrap documentée dans
-- le README réellement inutilisable telle quelle. Confirmé en conditions
-- réelles :
--   ERROR: Modification du rôle non autorisée.
--   CONTEXT: guard_profile_update() ... promote_to_admin(text)
--
-- Correctif : promote_to_admin() pose un drapeau local à la transaction
-- (GUC neya.bootstrap_admin) juste avant sa propre mise à jour ; le
-- trigger accepte ce drapeau comme autorisation alternative à is_admin().
-- Le drapeau ne peut pas être forgé par un client : il n'est positionné
-- que par cette fonction, elle-même toujours verrouillée (EXECUTE révoqué
-- pour anon/authenticated).

create or replace function public.guard_profile_update()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin()
     and current_setting('neya.bootstrap_admin', true) is distinct from 'true' then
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

create or replace function public.promote_to_admin(target_email text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  perform set_config('neya.bootstrap_admin', 'true', true);

  update public.profiles
  set role = 'admin', account_status = 'active'
  where email = target_email;

  if not found then
    raise exception 'Aucun profil trouvé pour l''email %', target_email;
  end if;
end;
$$;

revoke execute on function public.promote_to_admin(text) from public;
