-- NEYAM — Phase 6.5 : placement temporaire et consentement image
-- ============================================================

create or replace function public.create_staffing_request(
  p_company_id uuid,
  p_title text,
  p_number_of_workers integer,
  p_category_id uuid default null,
  p_description text default null,
  p_city text default null,
  p_district text default null,
  p_start_date date default null,
  p_end_date date default null,
  p_schedule_description text default null,
  p_budget_per_worker integer default null,
  p_employment_mode public.employment_type default 'temporary'
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_request_id uuid;
begin
  if not public.is_company_member(p_company_id, array['owner', 'recruiter', 'manager']::public.company_member_role[]) then
    raise exception 'Action non autorisée.';
  end if;

  insert into public.staffing_requests (
    company_id, category_id, created_by, title, description, number_of_workers,
    city, district, start_date, end_date, schedule_description, budget_per_worker, employment_mode
  ) values (
    p_company_id, p_category_id, auth.uid(), p_title, p_description, p_number_of_workers,
    p_city, p_district, p_start_date, p_end_date, p_schedule_description, p_budget_per_worker, p_employment_mode
  )
  returning id into v_request_id;

  perform public.log_audit('staffing_request_created', 'staffing_request', v_request_id, jsonb_build_object('title', p_title));

  return v_request_id;
end;
$$;

revoke all on function public.create_staffing_request(
  uuid, text, integer, uuid, text, text, text, date, date, text, integer, public.employment_type
) from public, anon, authenticated;
grant execute on function public.create_staffing_request(
  uuid, text, integer, uuid, text, text, text, date, date, text, integer, public.employment_type
) to authenticated;

-- update_staffing_request_status() -------------------------------------------
-- draft/submitted/cancelled : entreprise. reviewing/sourcing/shortlist_ready/
-- staffed : admin (le sourcing NEYAM). approved/completed : les deux.
create or replace function public.update_staffing_request_status(
  p_staffing_request_id uuid,
  p_status public.staffing_request_status
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_company_id uuid;
  v_old_status public.staffing_request_status;
  v_is_company boolean;
begin
  select company_id, status into v_company_id, v_old_status
  from public.staffing_requests where id = p_staffing_request_id;

  if v_company_id is null then
    raise exception 'Demande introuvable.';
  end if;

  v_is_company := public.is_company_member(v_company_id, array['owner', 'recruiter', 'manager']::public.company_member_role[]);

  if not (public.is_admin() or v_is_company) then
    raise exception 'Action non autorisée.';
  end if;

  if p_status in ('reviewing', 'sourcing', 'shortlist_ready', 'staffed') and not public.is_admin() then
    raise exception 'Cette étape est gérée par l''équipe NEYAM.';
  end if;
  if p_status in ('submitted', 'cancelled') and not (v_is_company or public.is_admin()) then
    raise exception 'Action non autorisée.';
  end if;

  update public.staffing_requests set status = p_status where id = p_staffing_request_id;

  perform public.log_audit('staffing_status_changed', 'staffing_request', p_staffing_request_id, jsonb_build_object('status', p_status));
end;
$$;

revoke all on function public.update_staffing_request_status(uuid, public.staffing_request_status) from public, anon, authenticated;
grant execute on function public.update_staffing_request_status(uuid, public.staffing_request_status) to authenticated;

-- propose_staffing_candidates() — admin uniquement (sourcing NEYAM) ----------
create or replace function public.propose_staffing_candidates(p_staffing_request_id uuid, p_worker_ids uuid[])
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_title text;
  v_worker_id uuid;
  v_profile_id uuid;
begin
  if not public.is_admin() then
    raise exception 'Action réservée aux administrateurs.';
  end if;

  select title into v_title from public.staffing_requests where id = p_staffing_request_id;
  if v_title is null then
    raise exception 'Demande introuvable.';
  end if;

  foreach v_worker_id in array p_worker_ids loop
    insert into public.staffing_candidates (staffing_request_id, worker_id, status)
    values (p_staffing_request_id, v_worker_id, 'proposed')
    on conflict (staffing_request_id, worker_id) do update set status = 'proposed', proposed_at = now(), accepted_at = null;

    select profile_id into v_profile_id from public.workers where id = v_worker_id;
    if v_profile_id is not null then
      perform public.notify(
        v_profile_id, 'staffing_candidate_selected'::notification_type,
        'Nouvelle opportunité de placement', v_title, 'staffing_request', p_staffing_request_id
      );
    end if;
  end loop;

  update public.staffing_requests set status = 'shortlist_ready'
  where id = p_staffing_request_id and status in ('submitted', 'reviewing', 'sourcing');
end;
$$;

revoke all on function public.propose_staffing_candidates(uuid, uuid[]) from public, anon, authenticated;
grant execute on function public.propose_staffing_candidates(uuid, uuid[]) to authenticated;

-- respond_to_staffing_candidacy() — worker uniquement -------------------------
create or replace function public.respond_to_staffing_candidacy(p_staffing_candidate_id uuid, p_accept boolean)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_worker_id uuid;
begin
  v_worker_id := public.current_worker_id();

  update public.staffing_candidates
  set status = case when p_accept then 'accepted' else 'declined' end,
      accepted_at = case when p_accept then now() else accepted_at end
  where id = p_staffing_candidate_id and worker_id = v_worker_id and status = 'proposed';

  if not found then
    raise exception 'Proposition introuvable.';
  end if;
end;
$$;

revoke all on function public.respond_to_staffing_candidacy(uuid, boolean) from public, anon, authenticated;
grant execute on function public.respond_to_staffing_candidacy(uuid, boolean) to authenticated;

-- record_media_consent() — le professionnel consent lui-même, jamais déduit --
create or replace function public.record_media_consent(
  p_usage_scope text,
  p_platforms text[] default '{}',
  p_related_type text default null,
  p_related_id uuid default null,
  p_valid_until date default null
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_worker_id uuid;
  v_consent_id uuid;
begin
  v_worker_id := public.current_worker_id();
  if v_worker_id is null then
    raise exception 'Profil travailleur introuvable.';
  end if;

  insert into public.media_consents (worker_id, related_type, related_id, usage_scope, platforms, valid_until)
  values (v_worker_id, p_related_type, p_related_id, p_usage_scope, p_platforms, p_valid_until)
  returning id into v_consent_id;

  return v_consent_id;
end;
$$;

revoke all on function public.record_media_consent(text, text[], text, uuid, date) from public, anon, authenticated;
grant execute on function public.record_media_consent(text, text[], text, uuid, date) to authenticated;

-- withdraw_media_consent() ----------------------------------------------------
create or replace function public.withdraw_media_consent(p_consent_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.media_consents
  set status = 'withdrawn', withdrawn_at = now()
  where id = p_consent_id and worker_id = public.current_worker_id();

  if not found then
    raise exception 'Consentement introuvable.';
  end if;
end;
$$;

revoke all on function public.withdraw_media_consent(uuid) from public, anon, authenticated;
grant execute on function public.withdraw_media_consent(uuid) to authenticated;
