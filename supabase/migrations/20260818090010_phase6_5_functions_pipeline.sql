-- NEYAM — Phase 6.5 : invitations, entretiens, offres d'embauche
-- ============================================================

-- send_job_invitation() ------------------------------------------------------
create or replace function public.send_job_invitation(
  p_job_post_id uuid,
  p_worker_id uuid,
  p_message text default null
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_company_id uuid;
  v_title text;
  v_profile_id uuid;
  v_invitation_id uuid;
begin
  select company_id, title into v_company_id, v_title from public.job_posts where id = p_job_post_id;
  if v_company_id is null then
    raise exception 'Offre introuvable.';
  end if;
  if not (public.is_admin() or public.is_company_member(v_company_id, array['owner', 'recruiter', 'manager']::public.company_member_role[])) then
    raise exception 'Action non autorisée.';
  end if;

  select profile_id into v_profile_id from public.workers where id = p_worker_id;
  if v_profile_id is null then
    raise exception 'Professionnel introuvable.';
  end if;

  insert into public.job_invitations (job_post_id, worker_id, invited_by, message)
  values (p_job_post_id, p_worker_id, auth.uid(), p_message)
  on conflict (job_post_id, worker_id) do update set message = excluded.message, status = 'pending', responded_at = null
  returning id into v_invitation_id;

  perform public.notify(
    v_profile_id, 'job_invitation'::notification_type,
    'Votre profil correspond à une nouvelle opportunité', v_title, 'job_invitation', v_invitation_id
  );

  return v_invitation_id;
end;
$$;

revoke all on function public.send_job_invitation(uuid, uuid, text) from public, anon, authenticated;
grant execute on function public.send_job_invitation(uuid, uuid, text) to authenticated;

-- respond_to_job_invitation() — candidat uniquement --------------------------
create or replace function public.respond_to_job_invitation(p_invitation_id uuid, p_accept boolean)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_worker_id uuid;
  v_job_post_id uuid;
  v_application_id uuid;
begin
  v_worker_id := public.current_worker_id();
  select job_post_id into v_job_post_id from public.job_invitations
  where id = p_invitation_id and worker_id = v_worker_id and status = 'pending';

  if v_job_post_id is null then
    raise exception 'Invitation introuvable.';
  end if;

  update public.job_invitations
  set status = case when p_accept then 'accepted' else 'declined' end, responded_at = now()
  where id = p_invitation_id;

  if p_accept then
    v_application_id := public.start_job_application(v_job_post_id);
  end if;

  return v_application_id;
end;
$$;

revoke all on function public.respond_to_job_invitation(uuid, boolean) from public, anon, authenticated;
grant execute on function public.respond_to_job_invitation(uuid, boolean) to authenticated;

-- schedule_interview() — entreprise ------------------------------------------
create or replace function public.schedule_interview(
  p_application_id uuid,
  p_interview_type public.job_interview_type,
  p_scheduled_at timestamptz,
  p_duration_minutes integer default 30,
  p_location text default null,
  p_meeting_url text default null
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_company_id uuid;
  v_applicant uuid;
  v_status public.job_application_status;
  v_interview_id uuid;
begin
  select jp.company_id, ja.applicant_id, ja.status into v_company_id, v_applicant, v_status
  from public.job_applications ja
  join public.job_posts jp on jp.id = ja.job_post_id
  where ja.id = p_application_id;

  if v_company_id is null then
    raise exception 'Candidature introuvable.';
  end if;
  if not (public.is_admin() or public.is_company_member(v_company_id, array['owner', 'recruiter', 'manager']::public.company_member_role[])) then
    raise exception 'Action non autorisée.';
  end if;
  if v_status not in ('shortlisted', 'interview', 'finalist') then
    raise exception 'Cette candidature n''est pas encore présélectionnée.';
  end if;

  insert into public.job_interviews (application_id, scheduled_by, interview_type, scheduled_at, duration_minutes, location, meeting_url)
  values (p_application_id, auth.uid(), p_interview_type, p_scheduled_at, p_duration_minutes, p_location, p_meeting_url)
  returning id into v_interview_id;

  if v_status = 'shortlisted' then
    update public.job_applications set status = 'interview' where id = p_application_id;
  end if;

  perform public.notify(v_applicant, 'interview_proposed'::notification_type, 'Entretien proposé', p_location, 'job_interview', v_interview_id);

  return v_interview_id;
end;
$$;

revoke all on function public.schedule_interview(uuid, public.job_interview_type, timestamptz, integer, text, text) from public, anon, authenticated;
grant execute on function public.schedule_interview(uuid, public.job_interview_type, timestamptz, integer, text, text) to authenticated;

-- respond_to_interview() — candidat uniquement --------------------------------
create or replace function public.respond_to_interview(p_interview_id uuid, p_response text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_applicant uuid;
  v_company_id uuid;
  v_new_status public.job_interview_status;
begin
  select ja.applicant_id, jp.company_id into v_applicant, v_company_id
  from public.job_interviews ji
  join public.job_applications ja on ja.id = ji.application_id
  join public.job_posts jp on jp.id = ja.job_post_id
  where ji.id = p_interview_id;

  if v_applicant is distinct from auth.uid() then
    raise exception 'Action non autorisée.';
  end if;
  if p_response not in ('confirm', 'decline', 'reschedule_request') then
    raise exception 'Réponse invalide.';
  end if;

  v_new_status := case p_response
    when 'confirm' then 'confirmed'
    when 'decline' then 'cancelled'
    else 'rescheduled'
  end;

  update public.job_interviews set status = v_new_status where id = p_interview_id;

  if p_response = 'confirm' then
    perform public.notify(
      cm.profile_id, 'interview_confirmed'::notification_type, 'Entretien confirmé', null, 'job_interview', p_interview_id
    )
    from public.company_members cm
    where cm.company_id = v_company_id and cm.status = 'active' and cm.role in ('owner', 'recruiter', 'manager');
  end if;
end;
$$;

revoke all on function public.respond_to_interview(uuid, text) from public, anon, authenticated;
grant execute on function public.respond_to_interview(uuid, text) to authenticated;

-- complete_interview() — entreprise -------------------------------------------
create or replace function public.complete_interview(p_interview_id uuid, p_notes_private text default null)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_company_id uuid;
begin
  select jp.company_id into v_company_id
  from public.job_interviews ji
  join public.job_applications ja on ja.id = ji.application_id
  join public.job_posts jp on jp.id = ja.job_post_id
  where ji.id = p_interview_id;

  if v_company_id is null or not public.is_company_member(v_company_id, array['owner', 'recruiter', 'manager']::public.company_member_role[]) then
    raise exception 'Action non autorisée.';
  end if;

  update public.job_interviews
  set status = 'completed', notes_private = coalesce(p_notes_private, notes_private)
  where id = p_interview_id;
end;
$$;

revoke all on function public.complete_interview(uuid, text) from public, anon, authenticated;
grant execute on function public.complete_interview(uuid, text) to authenticated;

-- send_job_offer() — entreprise -------------------------------------------------
create or replace function public.send_job_offer(
  p_application_id uuid,
  p_salary integer,
  p_employment_type public.employment_type,
  p_currency text default 'XAF',
  p_start_date date default null,
  p_message text default null,
  p_expires_at timestamptz default null
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_company_id uuid;
  v_applicant uuid;
  v_offer_id uuid;
begin
  select jp.company_id, ja.applicant_id into v_company_id, v_applicant
  from public.job_applications ja
  join public.job_posts jp on jp.id = ja.job_post_id
  where ja.id = p_application_id;

  if v_company_id is null then
    raise exception 'Candidature introuvable.';
  end if;
  if not (public.is_admin() or public.is_company_member(v_company_id, array['owner', 'manager']::public.company_member_role[])) then
    raise exception 'Action non autorisée.';
  end if;

  insert into public.job_offers (application_id, company_id, salary, currency, employment_type, start_date, message, status, expires_at)
  values (p_application_id, v_company_id, p_salary, p_currency, p_employment_type, p_start_date, p_message, 'sent', p_expires_at)
  returning id into v_offer_id;

  update public.job_applications set status = 'offered' where id = p_application_id;

  perform public.notify(v_applicant, 'job_offer_received'::notification_type, 'Offre d''embauche reçue', p_message, 'job_offer', v_offer_id);

  return v_offer_id;
end;
$$;

revoke all on function public.send_job_offer(uuid, integer, public.employment_type, text, date, text, timestamptz) from public, anon, authenticated;
grant execute on function public.send_job_offer(uuid, integer, public.employment_type, text, date, text, timestamptz) to authenticated;

-- respond_to_job_offer() — candidat uniquement ---------------------------------
create or replace function public.respond_to_job_offer(p_offer_id uuid, p_accept boolean)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_application_id uuid;
  v_applicant uuid;
  v_job_post_id uuid;
  v_company_id uuid;
  v_positions_available integer;
  v_positions_filled integer;
begin
  select jo.application_id, ja.applicant_id, ja.job_post_id, jo.company_id
  into v_application_id, v_applicant, v_job_post_id, v_company_id
  from public.job_offers jo
  join public.job_applications ja on ja.id = jo.application_id
  where jo.id = p_offer_id and jo.status = 'sent';

  if v_application_id is null then
    raise exception 'Offre introuvable ou déjà traitée.';
  end if;
  if v_applicant is distinct from auth.uid() then
    raise exception 'Action non autorisée.';
  end if;

  update public.job_offers set status = case when p_accept then 'accepted' else 'declined' end, responded_at = now()
  where id = p_offer_id;

  if p_accept then
    update public.job_applications set status = 'hired' where id = v_application_id;

    update public.job_posts
    set positions_filled = positions_filled + 1
    where id = v_job_post_id
    returning positions_available, positions_filled into v_positions_available, v_positions_filled;

    if v_positions_filled >= v_positions_available then
      update public.job_posts set status = 'filled' where id = v_job_post_id and status in ('published', 'paused');
    end if;

    perform public.log_audit('candidate_hired', 'job_application', v_application_id, jsonb_build_object('offer_id', p_offer_id));

    perform public.notify(
      cm.profile_id, 'job_offer_accepted'::notification_type, 'Offre acceptée', null, 'job_offer', p_offer_id
    )
    from public.company_members cm
    where cm.company_id = v_company_id and cm.status = 'active' and cm.role in ('owner', 'recruiter', 'manager');
  end if;
end;
$$;

revoke all on function public.respond_to_job_offer(uuid, boolean) from public, anon, authenticated;
grant execute on function public.respond_to_job_offer(uuid, boolean) to authenticated;
