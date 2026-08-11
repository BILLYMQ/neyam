-- Durcissement (moindre privilège) — trouvé lors de la validation live Phase 2
-- ============================================================
-- Les fonctions helper introduites par 20260811100001 pour casser la
-- récursion RLS ont été accordées à `anon` par réflexe (calque du
-- pattern is_admin()), mais aucune page publique ne requête
-- workers/missions/service_requests : anon n'a aucun besoin légitime de
-- les exécuter. Chacune ne fait que renvoyer false/vide pour un appelant
-- non connecté (auth.uid() est alors NULL) — ce n'est donc pas une faille
-- exploitable, mais une surface d'exposition inutile à retirer par
-- principe de moindre privilège, comme pour les fonctions déclencheurs de
-- la Phase 1.

revoke execute on function public.current_worker_id() from anon;
revoke execute on function public.request_has_my_mission(uuid) from anon;
revoke execute on function public.is_request_owned_by_me(uuid) from anon;
revoke execute on function public.is_worker_linked_to_my_requests(uuid) from anon;
revoke execute on function public.is_worker_profile_linked_to_my_requests(uuid) from anon;
revoke execute on function public.is_client_linked_to_my_missions(uuid) from anon;
