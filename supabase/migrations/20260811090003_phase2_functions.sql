-- NEYA — Phase 2 : fonctions serveur (cycle de vie des demandes/missions,
-- matching, notifications, audit)
-- ============================================================
-- Architecture : tous les changements de statut de service_requests et
-- missions transitent par des fonctions SECURITY DEFINER dédiées plutôt
-- que par des UPDATE directs. Cela centralise la validation métier, écrit
-- systématiquement l'événement de chronologie (mission_events) et la
-- notification associée dans la même transaction, et évite de devoir
-- coder une machine à états complexe dans des policies RLS. Les triggers
-- de garde ci-dessous ne sont qu'une défense en profondeur contre une
-- tentative de contournement par écriture directe.

-- set_updated_at() — trigger générique ---------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger before_availability_slots_update
  before update on public.availability_slots
  for each row execute function public.set_updated_at();

create trigger before_worker_locations_update
  before update on public.worker_locations
  for each row execute function public.set_updated_at();

create trigger before_worker_presence_update
  before update on public.worker_presence
  for each row execute function public.set_updated_at();

create trigger before_missions_update
  before update on public.missions
  for each row execute function public.set_updated_at();

create trigger before_service_requests_update
  before update on public.service_requests
  for each row execute function public.set_updated_at();

-- guard_service_request_update() ---------------------------------------
create or replace function public.guard_service_request_update()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin()
     and current_setting('neya.system_transition', true) is distinct from 'true' then
    if new.status is distinct from old.status then
      if not (
        (old.status = 'draft' and new.status = 'submitted')
        or (new.status = 'cancelled' and old.status in ('submitted', 'reviewing', 'matched'))
      ) then
        raise exception 'Changement de statut de la demande non autorisé.';
      end if;
    end if;
  end if;
  return new;
end;
$$;

create trigger before_service_request_status_guard
  before update on public.service_requests
  for each row execute function public.guard_service_request_update();

-- guard_mission_update() ---------------------------------------
create or replace function public.guard_mission_update()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin()
     and current_setting('neya.system_transition', true) is distinct from 'true' then
    if new.status is distinct from old.status then
      raise exception 'Changement de statut de mission non autorisé en écriture directe.';
    end if;
  end if;
  return new;
end;
$$;

create trigger before_mission_status_guard
  before update on public.missions
  for each row execute function public.guard_mission_update();

-- notify() — helper interne ---------------------------------------
create or replace function public.notify(
  p_profile_id uuid,
  p_type public.notification_type,
  p_title text,
  p_body text default null,
  p_related_entity_type text default null,
  p_related_entity_id uuid default null
)
returns void
language sql
security definer
set search_path = public
as $$
  insert into public.notifications (
    profile_id, type, title, body, related_entity_type, related_entity_id
  ) values (
    p_profile_id, p_type, p_title, p_body, p_related_entity_type, p_related_entity_id
  );
$$;

revoke execute on function public.notify(uuid, public.notification_type, text, text, text, uuid) from public;

-- log_audit() — helper interne, capture toujours l'appelant réel --------
create or replace function public.log_audit(
  p_action text,
  p_entity_type text,
  p_entity_id uuid,
  p_metadata jsonb default '{}'::jsonb
)
returns void
language sql
security definer
set search_path = public
as $$
  insert into public.audit_logs (actor_profile_id, action, entity_type, entity_id, metadata)
  values (auth.uid(), p_action, p_entity_type, p_entity_id, p_metadata);
$$;

revoke execute on function public.log_audit(text, text, uuid, jsonb) from public;

-- log_mission_event() — helper interne ---------------------------------
create or replace function public.log_mission_event(
  p_mission_id uuid,
  p_event_type text,
  p_metadata jsonb default '{}'::jsonb
)
returns void
language sql
security definer
set search_path = public
as $$
  insert into public.mission_events (mission_id, event_type, actor_profile_id, metadata)
  values (p_mission_id, p_event_type, auth.uid(), p_metadata);
$$;

revoke execute on function public.log_mission_event(uuid, text, jsonb) from public;

-- submit_service_request() ---------------------------------------
create or replace function public.submit_service_request(p_request_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_request public.service_requests;
begin
  select * into v_request from public.service_requests where id = p_request_id;

  if v_request.id is null then
    raise exception 'Demande introuvable.';
  end if;

  if v_request.client_id is distinct from auth.uid() and not public.is_admin() then
    raise exception 'Action non autorisée.';
  end if;

  if v_request.status <> 'draft' then
    raise exception 'Seule une demande en brouillon peut être soumise.';
  end if;

  if v_request.category_id is null or coalesce(trim(v_request.title), '') = ''
     or coalesce(trim(v_request.city), '') = '' then
    raise exception 'Catégorie, titre et ville sont requis avant soumission.';
  end if;

  perform set_config('neya.system_transition', 'true', true);
  update public.service_requests set status = 'submitted' where id = p_request_id;

  perform public.log_audit('request_submitted', 'service_request', p_request_id, '{}'::jsonb);

  insert into public.notifications (profile_id, type, title, body, related_entity_type, related_entity_id)
  select id, 'new_request', 'Nouvelle demande de service', v_request.title, 'service_request', p_request_id
  from public.profiles where role = 'admin';
end;
$$;

revoke execute on function public.submit_service_request(uuid) from public;
grant execute on function public.submit_service_request(uuid) to authenticated;

-- cancel_service_request() ---------------------------------------
create or replace function public.cancel_service_request(p_request_id uuid, p_reason text default null)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_request public.service_requests;
  v_mission public.missions;
begin
  select * into v_request from public.service_requests where id = p_request_id;

  if v_request.id is null then
    raise exception 'Demande introuvable.';
  end if;

  if v_request.client_id is distinct from auth.uid() and not public.is_admin() then
    raise exception 'Action non autorisée.';
  end if;

  if v_request.status in ('closed', 'cancelled') then
    raise exception 'Cette demande ne peut plus être annulée.';
  end if;

  perform set_config('neya.system_transition', 'true', true);
  update public.service_requests set status = 'cancelled' where id = p_request_id;

  select * into v_mission from public.missions
  where request_id = p_request_id and status not in ('completed', 'cancelled')
  order by created_at desc limit 1;

  if v_mission.id is not null then
    update public.missions set status = 'cancelled', cancelled_at = now() where id = v_mission.id;
    perform public.log_mission_event(v_mission.id, 'mission_cancelled', jsonb_build_object('reason', p_reason));
  end if;

  perform public.log_audit('request_cancelled', 'service_request', p_request_id, jsonb_build_object('reason', p_reason));
end;
$$;

revoke execute on function public.cancel_service_request(uuid, text) from public;
grant execute on function public.cancel_service_request(uuid, text) to authenticated;

-- assign_worker_to_request() — admin uniquement ---------------------------------------
create or replace function public.assign_worker_to_request(p_request_id uuid, p_worker_id uuid)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_request public.service_requests;
  v_worker public.workers;
  v_mission_id uuid;
  v_worker_profile_id uuid;
begin
  if not public.is_admin() then
    raise exception 'Action réservée aux administrateurs.';
  end if;

  select * into v_request from public.service_requests where id = p_request_id;
  if v_request.id is null then
    raise exception 'Demande introuvable.';
  end if;
  if v_request.status not in ('submitted', 'reviewing') then
    raise exception 'Cette demande ne peut pas être affectée dans son état actuel.';
  end if;

  select * into v_worker from public.workers where id = p_worker_id;
  if v_worker.id is null then
    raise exception 'Travailleur introuvable.';
  end if;
  if v_worker.verification_status <> 'verified' then
    raise exception 'Seul un travailleur vérifié peut être affecté.';
  end if;
  v_worker_profile_id := v_worker.profile_id;

  select id into v_mission_id from public.missions
  where request_id = p_request_id and status not in ('completed', 'cancelled')
  order by created_at desc limit 1;

  perform set_config('neya.system_transition', 'true', true);

  if v_mission_id is null then
    insert into public.missions (request_id, worker_id, assigned_by, status, assigned_at)
    values (p_request_id, p_worker_id, auth.uid(), 'assigned', now())
    returning id into v_mission_id;
  else
    update public.missions
    set worker_id = p_worker_id,
        assigned_by = auth.uid(),
        status = 'assigned',
        assigned_at = now(),
        accepted_at = null,
        started_at = null,
        completed_at = null,
        cancelled_at = null
    where id = v_mission_id;
  end if;

  insert into public.mission_assignments (mission_id, worker_id, assigned_at, response)
  values (v_mission_id, p_worker_id, now(), 'pending');

  update public.service_requests set status = 'reviewing' where id = p_request_id;

  perform public.log_mission_event(v_mission_id, 'worker_assigned', jsonb_build_object('worker_id', p_worker_id));
  perform public.notify(
    v_worker_profile_id, 'new_mission', 'Nouvelle mission proposée',
    v_request.title, 'mission', v_mission_id
  );
  perform public.log_audit('mission_assigned', 'mission', v_mission_id,
    jsonb_build_object('request_id', p_request_id, 'worker_id', p_worker_id));

  return v_mission_id;
end;
$$;

revoke execute on function public.assign_worker_to_request(uuid, uuid) from public;
grant execute on function public.assign_worker_to_request(uuid, uuid) to authenticated;

-- respond_to_mission() — worker affecté uniquement ---------------------------------------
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
  set response = case when p_accept then 'accepted' else 'declined' end,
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

revoke execute on function public.respond_to_mission(uuid, boolean, text) from public;
grant execute on function public.respond_to_mission(uuid, boolean, text) to authenticated;

-- update_mission_progress() — worker affecté uniquement ---------------------------------------
create or replace function public.update_mission_progress(
  p_mission_id uuid,
  p_new_status public.mission_status,
  p_notes text default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_mission public.missions;
  v_worker_profile_id uuid;
  v_client_id uuid;
  v_allowed boolean := false;
begin
  select * into v_mission from public.missions where id = p_mission_id;
  if v_mission.id is null then
    raise exception 'Mission introuvable.';
  end if;

  select profile_id into v_worker_profile_id from public.workers where id = v_mission.worker_id;
  if v_worker_profile_id is distinct from auth.uid() then
    raise exception 'Seul le travailleur affecté peut mettre à jour cette mission.';
  end if;

  v_allowed := (v_mission.status = 'accepted' and p_new_status = 'on_the_way')
    or (v_mission.status = 'on_the_way' and p_new_status = 'arrived')
    or (v_mission.status = 'arrived' and p_new_status = 'working')
    or (v_mission.status = 'working' and p_new_status = 'completed');

  if not v_allowed then
    raise exception 'Transition de statut non autorisée (% -> %).', v_mission.status, p_new_status;
  end if;

  select client_id into v_client_id from public.service_requests where id = v_mission.request_id;

  perform set_config('neya.system_transition', 'true', true);

  update public.missions
  set status = p_new_status,
      started_at = case when p_new_status = 'working' then now() else started_at end,
      completed_at = case when p_new_status = 'completed' then now() else completed_at end,
      completion_notes = case when p_new_status = 'completed' then p_notes else completion_notes end
  where id = p_mission_id;

  if p_new_status = 'completed' then
    update public.service_requests set status = 'closed' where id = v_mission.request_id;
  end if;

  perform public.log_mission_event(p_mission_id, 'status_' || p_new_status::text, jsonb_build_object('notes', p_notes));

  if p_new_status = 'completed' then
    perform public.notify(v_client_id, 'mission_completed', 'Mission terminée',
      'Le professionnel a terminé la mission.', 'mission', p_mission_id);
  end if;

  perform public.log_audit('mission_status_' || p_new_status::text, 'mission', p_mission_id,
    jsonb_build_object('notes', p_notes));
end;
$$;

revoke execute on function public.update_mission_progress(uuid, public.mission_status, text) from public;
grant execute on function public.update_mission_progress(uuid, public.mission_status, text) to authenticated;

-- cancel_mission() — admin ou client propriétaire de la demande ---------------------------------------
create or replace function public.cancel_mission(p_mission_id uuid, p_reason text default null)
returns void
language plpgsql
security definer
set search_path = public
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

  if not public.is_admin() and v_client_id is distinct from auth.uid() then
    raise exception 'Action non autorisée.';
  end if;

  if v_mission.status in ('completed', 'cancelled') then
    raise exception 'Cette mission ne peut plus être annulée.';
  end if;

  perform set_config('neya.system_transition', 'true', true);

  update public.missions set status = 'cancelled', cancelled_at = now() where id = p_mission_id;
  update public.service_requests set status = 'cancelled' where id = v_mission.request_id;

  perform public.log_mission_event(p_mission_id, 'mission_cancelled', jsonb_build_object('reason', p_reason));
  perform public.log_audit('mission_cancelled', 'mission', p_mission_id, jsonb_build_object('reason', p_reason));
end;
$$;

revoke execute on function public.cancel_mission(uuid, text) from public;
grant execute on function public.cancel_mission(uuid, text) to authenticated;
