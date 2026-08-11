-- CORRECTIF BUG — trouvé lors de la validation live Phase 2
-- ============================================================
-- respond_to_mission() affectait le résultat d'un CASE (typé `text` par
-- défaut) directement à la colonne `mission_assignments.response`
-- (enum `assignment_response`), sans cast explicite. Confirmé en
-- conditions réelles :
--   ERROR: 42804: column "response" is of type assignment_response but
--   expression is of type text

create or replace function public.respond_to_mission(
  p_mission_id uuid,
  p_accept boolean,
  p_reason text default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_mission public.missions;
  v_worker_profile_id uuid;
  v_assignment_id uuid;
  v_client_id uuid;
begin
  select * into v_mission from public.missions where id = p_mission_id;
  if v_mission.id is null then
    raise exception 'Mission introuvable.';
  end if;

  select profile_id into v_worker_profile_id from public.workers where id = v_mission.worker_id;
  if v_worker_profile_id is distinct from auth.uid() then
    raise exception 'Seul le travailleur affecté peut répondre à cette mission.';
  end if;

  if v_mission.status <> 'assigned' then
    raise exception 'Cette mission n''est plus en attente de réponse.';
  end if;

  select id into v_assignment_id from public.mission_assignments
  where mission_id = p_mission_id and worker_id = v_mission.worker_id and response = 'pending'
  order by assigned_at desc limit 1;

  if v_assignment_id is null then
    raise exception 'Aucune proposition en attente pour ce travailleur.';
  end if;

  select client_id into v_client_id from public.service_requests where id = v_mission.request_id;

  perform set_config('neya.system_transition', 'true', true);

  update public.mission_assignments
  set response = (case when p_accept then 'accepted' else 'declined' end)::public.assignment_response,
      responded_at = now(),
      reason = p_reason
  where id = v_assignment_id;

  if p_accept then
    update public.missions set status = 'accepted', accepted_at = now() where id = p_mission_id;
    update public.service_requests set status = 'matched' where id = v_mission.request_id;
    perform public.log_mission_event(p_mission_id, 'worker_accepted', '{}'::jsonb);
    perform public.notify(v_client_id, 'mission_accepted', 'Professionnel confirmé',
      'Un professionnel a accepté votre demande.', 'mission', p_mission_id);
    perform public.log_audit('worker_accepted', 'mission', p_mission_id, '{}'::jsonb);
  else
    update public.missions set status = 'declined' where id = p_mission_id;
    perform public.log_mission_event(p_mission_id, 'worker_declined', jsonb_build_object('reason', p_reason));
    perform public.notify(v_client_id, 'mission_declined',
      'Le professionnel affecté n''est pas disponible',
      'NEYA recherche un autre professionnel pour vous.', 'mission', p_mission_id);
    perform public.log_audit('worker_declined', 'mission', p_mission_id, jsonb_build_object('reason', p_reason));
  end if;
end;
$$;

revoke execute on function public.respond_to_mission(uuid, boolean, text) from public, anon;
grant execute on function public.respond_to_mission(uuid, boolean, text) to authenticated;
