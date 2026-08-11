-- Correctif de suivi — trouvé lors de la validation live Phase 1
-- ============================================================
-- Le correctif précédent (20260810180001) a révoqué EXECUTE depuis
-- PUBLIC, mais l'ACL réelle de ces trois fonctions déclencheurs accordait
-- EXECUTE directement à anon/authenticated (pas via PUBLIC — via
-- ALTER DEFAULT PRIVILEGES appliqué automatiquement par Supabase à la
-- création de toute fonction dans le schéma public). Le correctif
-- précédent était donc un no-op pour elles. Vérifié via
-- has_function_privilege() avant/après.
--
-- Confirmé empiriquement (select public.handle_new_user() renvoie
-- "ERROR: trigger functions can only be called as triggers") que ces
-- fonctions ne sont de toute façon pas exploitables directement quel que
-- soit leur grant EXECUTE — ce correctif est un durcissement de principe
-- (moindre privilège), pas la fermeture d'une faille réellement exploitable.

revoke execute on function public.handle_new_user() from anon, authenticated;
revoke execute on function public.guard_profile_update() from anon, authenticated;
revoke execute on function public.guard_worker_update() from anon, authenticated;
