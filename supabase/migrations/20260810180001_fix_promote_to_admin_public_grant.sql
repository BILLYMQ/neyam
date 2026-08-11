-- CORRECTIF SÉCURITÉ CRITIQUE — trouvé lors de la validation live Phase 1
-- ============================================================
-- PostgreSQL accorde EXECUTE à PUBLIC par défaut à la création de toute
-- fonction. Le REVOKE ciblé sur anon/authenticated de la migration
-- ..._functions_and_triggers.sql était insuffisant : anon et authenticated
-- héritaient toujours de l'accès via le rôle pseudo PUBLIC, rendant
-- promote_to_admin() appelable via POST /rest/v1/rpc/promote_to_admin par
-- n'importe quel visiteur ou utilisateur connecté.
--
-- Vérifié réellement via has_function_privilege('anon', ...) = true avant
-- correctif, false après.

revoke execute on function public.promote_to_admin(text) from public;

-- Durcissement complémentaire (recommandé par l'advisor de sécurité
-- Supabase) : les fonctions suivantes ne sont pas destinées à être
-- appelées directement via l'API REST publique.
--
-- - handle_new_user / guard_profile_update / guard_worker_update sont des
--   fonctions déclencheurs (RETURNS trigger) : Postgres refuse déjà tout
--   appel direct hors contexte trigger, et le déclenchement par trigger ne
--   nécessite pas de privilège EXECUTE explicite pour le rôle à l'origine
--   du DML. Elles peuvent donc perdre leur accès PUBLIC sans rien casser.
-- - is_admin() est en revanche utilisée à l'intérieur des clauses USING de
--   plusieurs policies RLS (profiles, workers, skills, service_categories,
--   worker_documents, audit_logs) évaluées sous les rôles anon et
--   authenticated : son accès EXECUTE doit donc leur être explicitement
--   maintenu, sous peine de casser la lecture publique des catégories et
--   compétences ainsi que tout accès aux tables protégées.

revoke execute on function public.handle_new_user() from public;
revoke execute on function public.guard_profile_update() from public;
revoke execute on function public.guard_worker_update() from public;

revoke execute on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;
