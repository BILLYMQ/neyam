-- NEYAM — Phase 5 : correction récursion RLS sur conversation_participants
-- ============================================================
-- La policy conversation_participants_select (20260814090005) référençait
-- sa PROPRE table dans une sous-requête pour permettre à un participant de
-- voir les AUTRES participants de sa conversation. Testé en direct : Postgres
-- lève `42P17 infinite recursion detected in policy for relation
-- "conversation_participants"` car évaluer la policy pour une ligne déclenche
-- une ré-évaluation de la même policy pour la sous-requête, indéfiniment.
--
-- Fix : passer par une fonction SECURITY DEFINER (contourne RLS en interne),
-- même pattern que current_worker_id()/is_admin() — accordée à anon ET
-- authenticated pour éviter la classe de bug "permission denied for
-- function" rencontrée en Phase 4 sur les policies anon.
create or replace function public.is_conversation_participant(p_conversation_id uuid, p_profile_id uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.conversation_participants cp
    where cp.conversation_id = p_conversation_id and cp.profile_id = p_profile_id
  );
$$;

revoke all on function public.is_conversation_participant(uuid, uuid) from public;
grant execute on function public.is_conversation_participant(uuid, uuid) to anon, authenticated;

drop policy conversation_participants_select on public.conversation_participants;

create policy conversation_participants_select on public.conversation_participants
  for select to authenticated
  using (
    public.is_admin()
    or profile_id = auth.uid()
    or public.is_conversation_participant(conversation_id, auth.uid())
  );
