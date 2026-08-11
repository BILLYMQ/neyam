-- CORRECTIF SÉCURITÉ CRITIQUE — trouvé lors de l'application live Phase 2
-- ============================================================
-- Même schéma de faille que le correctif Phase 1
-- (20260810180001_fix_promote_to_admin_public_grant.sql) : Supabase
-- applique un GRANT EXECUTE direct à anon/authenticated via
-- ALTER DEFAULT PRIVILEGES à la création de toute fonction du schéma
-- public. `revoke ... from public` (rôle pseudo PUBLIC) ne retire pas ce
-- grant direct. Vérifié réellement via has_function_privilege() : toutes
-- les fonctions Phase 2 étaient exécutables par `anon`, y compris les
-- helpers internes notify()/log_audit()/log_mission_event() qui auraient
-- permis à un visiteur non authentifié de créer de fausses notifications
-- ou de polluer le journal d'audit.

-- Fonctions internes : jamais appelables directement, uniquement via des
-- appels imbriqués depuis les fonctions métier ci-dessous.
revoke execute on function public.notify(uuid, public.notification_type, text, text, text, uuid) from anon, authenticated;
revoke execute on function public.log_audit(text, text, uuid, jsonb) from anon, authenticated;
revoke execute on function public.log_mission_event(uuid, text, jsonb) from anon, authenticated;
revoke execute on function public.guard_mission_update() from anon, authenticated;
revoke execute on function public.guard_service_request_update() from anon, authenticated;

-- Fonctions métier : réservées aux utilisateurs connectés (chacune valide
-- en plus l'autorisation exacte — admin, propriétaire, worker affecté —
-- en son sein).
revoke execute on function public.submit_service_request(uuid) from anon;
revoke execute on function public.cancel_service_request(uuid, text) from anon;
revoke execute on function public.assign_worker_to_request(uuid, uuid) from anon;
revoke execute on function public.respond_to_mission(uuid, boolean, text) from anon;
revoke execute on function public.update_mission_progress(uuid, public.mission_status, text) from anon;
revoke execute on function public.cancel_mission(uuid, text) from anon;
revoke execute on function public.search_workers(
  uuid, uuid, uuid, text, text, numeric, numeric, boolean, boolean, text, int, int
) from anon;

-- Durcissement : search_path explicite manquant sur set_updated_at().
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

revoke execute on function public.set_updated_at() from anon, authenticated;
