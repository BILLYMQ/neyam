-- NEYAM — Phase 6.5 : correction — CASE sans cast explicite vers un enum
-- ============================================================
-- Un CASE sans cast retombe sur `text` et ne s'unifie pas automatiquement
-- avec une colonne enum dans un UPDATE ... SET (à la différence d'une
-- affectation de variable PL/pgSQL, plus permissive) — même classe de bug
-- que Phases 3 et 4 (respond_to_quote, set_earning_hold,
-- submit_assessment_attempt). Confirmé en direct sur respond_to_job_offer :
-- "column status is of type job_offer_status but expression is of type text".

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
  set status = (case when p_accept then 'accepted' else 'declined' end)::public.job_invitation_status, responded_at = now()
  where id = p_invitation_id;

  if p_accept then
    v_application_id := public.start_job_application(v_job_post_id);
  end if;

  return v_application_id;
end;
$$;

revoke all on function public.respond_to_job_invitation(uuid, boolean) from public, anon, authenticated;
grant execute on function public.respond_to_job_invitation(uuid, boolean) to authenticated;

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

  update public.job_offers
  set status = (case when p_accept then 'accepted' else 'declined' end)::public.job_offer_status, responded_at = now()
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
  set status = (case when p_accept then 'accepted' else 'declined' end)::public.staffing_candidate_status,
      accepted_at = case when p_accept then now() else accepted_at end
  where id = p_staffing_candidate_id and worker_id = v_worker_id and status = 'proposed';

  if not found then
    raise exception 'Proposition introuvable.';
  end if;
end;
$$;

revoke all on function public.respond_to_staffing_candidacy(uuid, boolean) from public, anon, authenticated;
grant execute on function public.respond_to_staffing_candidacy(uuid, boolean) to authenticated;
