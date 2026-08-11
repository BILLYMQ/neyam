-- Correctif de suivi — trouvé lors de l'application live Phase 2
-- ============================================================
-- guard_mission_update(), guard_service_request_update() et
-- set_updated_at() avaient reçu un grant EXECUTE sur le pseudo-rôle
-- PUBLIC (proacl = {=X/postgres,...}) plutôt que des grants directs
-- anon/authenticated. anon et authenticated héritent d'EXECUTE via PUBLIC
-- tant que celui-ci n'est pas explicitement révoqué : le correctif
-- précédent (20260811090007), qui ne révoquait que anon/authenticated,
-- était donc un no-op pour ces trois fonctions. Vérifié réellement via
-- pg_proc.proacl avant/après.
--
-- Par prudence, cette migration révoque désormais systématiquement
-- PUBLIC et anon/authenticated pour toutes les fonctions internes et
-- fonctions déclencheurs Phase 2, quel que soit le mécanisme de grant
-- observé.

revoke execute on function public.guard_mission_update() from public;
revoke execute on function public.guard_service_request_update() from public;
revoke execute on function public.set_updated_at() from public;

revoke execute on function public.notify(uuid, public.notification_type, text, text, text, uuid) from public;
revoke execute on function public.log_audit(text, text, uuid, jsonb) from public;
revoke execute on function public.log_mission_event(uuid, text, jsonb) from public;
