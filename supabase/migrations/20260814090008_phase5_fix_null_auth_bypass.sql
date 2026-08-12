-- NEYAM — Phase 5 : correction contournement d'autorisation via NULL (logique à 3 valeurs SQL)
-- ============================================================
-- Testé en direct : un utilisateur authentifié mais étranger à la mission
-- (ni admin, ni worker, ni client) pouvait contourner la vérification
-- d'autorisation de get_mission_location() et get_or_create_conversation().
-- Cause : `is_admin() or x = current_worker_id() or y = auth.uid()` — quand
-- current_worker_id() (ou toute variable comparée) vaut NULL, la
-- comparaison `x = NULL` renvoie NULL et non FALSE. `false or null or false`
-- s'évalue à NULL, et `if not (NULL) then ... end if` en PL/pgSQL traite
-- NULL comme FALSE : le `raise exception` est silencieusement ignoré.
-- Fix : envelopper chaque comparaison dans coalesce(..., false).

create or replace function public.get_mission_location(p_mission_id uuid)
returns table(latitude numeric, longitude numeric, updated_at timestamptz)
language plpgsql
security definer
set search_path = public
stable
as $$
declare
  v_mission public.missions;
  v_client_id uuid;
begin
  select * into v_mission from public.missions where id = p_mission_id;
  if v_mission.id is null then
    raise exception 'Mission introuvable.';
  end if;

  select client_id into v_client_id from public.service_requests where id = v_mission.request_id;

  if not (
    public.is_admin()
    or coalesce(v_mission.worker_id = public.current_worker_id(), false)
    or coalesce(v_client_id = auth.uid(), false)
  ) then
    raise exception 'Action non autorisée.';
  end if;

  return query
  select s.latitude, s.longitude, s.updated_at
  from public.worker_location_shares s
  where s.mission_id = p_mission_id and s.status = 'active' and s.expires_at > now();
end;
$$;

revoke all on function public.get_mission_location(uuid) from public, anon, authenticated;
grant execute on function public.get_mission_location(uuid) to authenticated;

create or replace function public.get_or_create_conversation(p_mission_id uuid)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_mission public.missions;
  v_worker_profile_id uuid;
  v_client_id uuid;
  v_conversation_id uuid;
begin
  select * into v_mission from public.missions where id = p_mission_id;
  if v_mission.id is null then
    raise exception 'Mission introuvable.';
  end if;

  select profile_id into v_worker_profile_id from public.workers where id = v_mission.worker_id;
  select client_id into v_client_id from public.service_requests where id = v_mission.request_id;

  if not (
    public.is_admin()
    or coalesce(auth.uid() = v_worker_profile_id, false)
    or coalesce(auth.uid() = v_client_id, false)
  ) then
    raise exception 'Action non autorisée.';
  end if;

  select id into v_conversation_id from public.conversations where mission_id = p_mission_id;

  if v_conversation_id is null then
    insert into public.conversations (mission_id) values (p_mission_id) returning id into v_conversation_id;
    insert into public.conversation_participants (conversation_id, profile_id)
    values (v_conversation_id, v_worker_profile_id), (v_conversation_id, v_client_id)
    on conflict do nothing;
  end if;

  insert into public.conversation_participants (conversation_id, profile_id)
  values (v_conversation_id, auth.uid())
  on conflict do nothing;

  return v_conversation_id;
end;
$$;

revoke all on function public.get_or_create_conversation(uuid) from public, anon, authenticated;
grant execute on function public.get_or_create_conversation(uuid) to authenticated;
