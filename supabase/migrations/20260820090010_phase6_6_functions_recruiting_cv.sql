-- NEYAM — Phase 6.6 : recherches sauvegardées, talent lists, raison de
-- refus interne, CV public opt-in
-- ============================================================

-- create_saved_search() / delete_saved_search() ------------------------------
create or replace function public.create_saved_search(p_company_id uuid, p_name text, p_filters jsonb default '{}'::jsonb)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_id uuid;
begin
  if not public.is_company_member(p_company_id) then
    raise exception 'Action non autorisée.';
  end if;

  insert into public.candidate_saved_searches (company_id, created_by, name, filters)
  values (p_company_id, auth.uid(), p_name, p_filters)
  returning id into v_id;

  perform public.log_audit('candidate_saved_search_created', 'candidate_saved_search', v_id, jsonb_build_object('name', p_name));

  return v_id;
end;
$$;

revoke all on function public.create_saved_search(uuid, text, jsonb) from public, anon, authenticated;
grant execute on function public.create_saved_search(uuid, text, jsonb) to authenticated;

create or replace function public.delete_saved_search(p_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_company_id uuid;
  v_created_by uuid;
begin
  select company_id, created_by into v_company_id, v_created_by from public.candidate_saved_searches where id = p_id;
  if v_company_id is null then
    raise exception 'Recherche introuvable.';
  end if;
  if not (
    v_created_by = auth.uid()
    or public.is_company_member(v_company_id, array['owner', 'manager']::public.company_member_role[])
  ) then
    raise exception 'Action non autorisée.';
  end if;

  delete from public.candidate_saved_searches where id = p_id;
end;
$$;

revoke all on function public.delete_saved_search(uuid) from public, anon, authenticated;
grant execute on function public.delete_saved_search(uuid) to authenticated;

-- create_talent_list() --------------------------------------------------------
create or replace function public.create_talent_list(p_company_id uuid, p_name text)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_id uuid;
begin
  if not public.is_company_member(p_company_id, array['owner', 'recruiter', 'manager']::public.company_member_role[]) then
    raise exception 'Action non autorisée.';
  end if;

  insert into public.talent_lists (company_id, created_by, name)
  values (p_company_id, auth.uid(), p_name)
  returning id into v_id;

  perform public.log_audit('talent_list_created', 'talent_list', v_id, jsonb_build_object('name', p_name));

  return v_id;
end;
$$;

revoke all on function public.create_talent_list(uuid, text) from public, anon, authenticated;
grant execute on function public.create_talent_list(uuid, text) to authenticated;

-- add_talent_list_member() — le candidat doit avoir postulé, accepté une
-- invitation, ou être visible aux recruteurs (§25).
create or replace function public.add_talent_list_member(p_list_id uuid, p_worker_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_company_id uuid;
  v_eligible boolean;
begin
  select company_id into v_company_id from public.talent_lists where id = p_list_id;
  if v_company_id is null then
    raise exception 'Liste introuvable.';
  end if;
  if not public.is_company_member(v_company_id, array['owner', 'recruiter', 'manager']::public.company_member_role[]) then
    raise exception 'Action non autorisée.';
  end if;

  select
    exists (
      select 1 from public.job_applications ja
      join public.job_posts jp on jp.id = ja.job_post_id
      join public.workers w on w.profile_id = ja.applicant_id
      where w.id = p_worker_id and jp.company_id = v_company_id
    )
    or exists (
      select 1 from public.job_invitations ji
      join public.job_posts jp on jp.id = ji.job_post_id
      where ji.worker_id = p_worker_id and jp.company_id = v_company_id and ji.status = 'accepted'
    )
    or exists (
      select 1 from public.job_preferences jp2
      where jp2.worker_id = p_worker_id and jp2.profile_visible_to_recruiters = true
    )
  into v_eligible;

  if not coalesce(v_eligible, false) then
    raise exception 'Ce professionnel n''est pas éligible (aucune candidature, invitation acceptée, ou visibilité recruteur activée).';
  end if;

  insert into public.talent_list_members (list_id, worker_id, added_by)
  values (p_list_id, p_worker_id, auth.uid())
  on conflict do nothing;

  perform public.log_audit('candidate_added_to_talent_list', 'talent_list', p_list_id, jsonb_build_object('worker_id', p_worker_id));
end;
$$;

revoke all on function public.add_talent_list_member(uuid, uuid) from public, anon, authenticated;
grant execute on function public.add_talent_list_member(uuid, uuid) to authenticated;

create or replace function public.delete_talent_list(p_list_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_company_id uuid;
begin
  select company_id into v_company_id from public.talent_lists where id = p_list_id;
  if v_company_id is null then
    raise exception 'Liste introuvable.';
  end if;
  if not public.is_company_member(v_company_id, array['owner', 'manager']::public.company_member_role[]) then
    raise exception 'Action non autorisée.';
  end if;

  delete from public.talent_lists where id = p_list_id;
end;
$$;

revoke all on function public.delete_talent_list(uuid) from public, anon, authenticated;
grant execute on function public.delete_talent_list(uuid) to authenticated;

-- update_application_status() — reprise de Phase 6.5, augmentée d'une raison
-- de refus interne (§29). p_note reste le message visible au candidat
-- (inchangé, stocké dans application_events comme avant) ; p_reason_internal
-- n'est JAMAIS écrit dans application_events (visible au candidat) — table
-- séparée job_application_decisions, RLS entreprise/admin uniquement.
drop function if exists public.update_application_status(uuid, public.job_application_status, text);

create or replace function public.update_application_status(
  p_application_id uuid,
  p_status public.job_application_status,
  p_note text default null,
  p_reason_internal public.job_rejection_reason default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_applicant uuid;
begin
  select applicant_id into v_applicant from public.job_applications where id = p_application_id;
  if v_applicant is null then
    raise exception 'Candidature introuvable.';
  end if;

  update public.job_applications set status = p_status where id = p_application_id;

  insert into public.application_events (application_id, actor_profile_id, event_type, metadata)
  values (p_application_id, auth.uid(), 'status_' || p_status::text, jsonb_build_object('note', p_note));

  if p_status = 'rejected' and (p_reason_internal is not null or p_note is not null) then
    insert into public.job_application_decisions (application_id, reason_internal, message_candidate, decided_by)
    values (p_application_id, p_reason_internal, p_note, auth.uid())
    on conflict (application_id) do update set
      reason_internal = excluded.reason_internal,
      message_candidate = excluded.message_candidate,
      decided_by = excluded.decided_by,
      decided_at = now();
  end if;

  perform public.notify(
    v_applicant,
    case p_status
      when 'shortlisted' then 'application_shortlisted'::notification_type
      when 'rejected' then 'application_rejected'::notification_type
      else 'application_viewed'::notification_type
    end,
    case p_status
      when 'shortlisted' then 'Vous êtes présélectionné(e)'
      when 'rejected' then 'Votre candidature n''a pas été retenue'
      when 'interview' then 'Entretien à venir'
      when 'finalist' then 'Vous êtes finaliste'
      else 'Mise à jour de votre candidature'
    end,
    p_note, 'job_application', p_application_id
  );
end;
$$;

revoke all on function public.update_application_status(uuid, public.job_application_status, text, public.job_rejection_reason) from public, anon, authenticated;
grant execute on function public.update_application_status(uuid, public.job_application_status, text, public.job_rejection_reason) to authenticated;

-- CV public opt-in (§33) ------------------------------------------------------
create or replace function public.enable_cv_public_link()
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_worker_id uuid;
  v_token text;
begin
  v_worker_id := public.current_worker_id();
  if v_worker_id is null then
    raise exception 'Profil travailleur introuvable.';
  end if;

  insert into public.worker_cv_public_links (worker_id, enabled)
  values (v_worker_id, true)
  on conflict (worker_id) do update set enabled = true, updated_at = now()
  returning token into v_token;

  perform public.log_audit('cv_public_link_enabled', 'worker', v_worker_id, '{}'::jsonb);

  return v_token;
end;
$$;

revoke all on function public.enable_cv_public_link() from public, anon, authenticated;
grant execute on function public.enable_cv_public_link() to authenticated;

create or replace function public.disable_cv_public_link()
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_worker_id uuid;
begin
  v_worker_id := public.current_worker_id();
  update public.worker_cv_public_links set enabled = false, updated_at = now() where worker_id = v_worker_id;

  perform public.log_audit('cv_public_link_disabled', 'worker', v_worker_id, '{}'::jsonb);
end;
$$;

revoke all on function public.disable_cv_public_link() from public, anon, authenticated;
grant execute on function public.disable_cv_public_link() to authenticated;

create or replace function public.regenerate_cv_public_link_token()
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_worker_id uuid;
  v_token text;
begin
  v_worker_id := public.current_worker_id();
  update public.worker_cv_public_links
  set token = encode(gen_random_bytes(24), 'hex'), updated_at = now()
  where worker_id = v_worker_id
  returning token into v_token;

  if v_token is null then
    raise exception 'Aucun lien CV existant. Activez-le d''abord.';
  end if;

  return v_token;
end;
$$;

revoke all on function public.regenerate_cv_public_link_token() from public, anon, authenticated;
grant execute on function public.regenerate_cv_public_link_token() to authenticated;

-- get_public_cv() — SECURITY DEFINER, appelable par anon : ne renvoie
-- jamais rien d'autre que ce qui est déjà public sur /emplois (identité
-- professionnelle, compétences, expériences, formations). Jamais CNI,
-- passeport, revenus, litiges — ces tables ne sont même pas référencées ici.
create or replace function public.get_public_cv(p_token text)
returns table (
  first_name text,
  last_name text,
  professional_title text,
  bio text,
  city text,
  years_experience integer
)
language sql
security definer
set search_path = public
stable
as $$
  select p.first_name, p.last_name, w.professional_title, w.bio, p.city, w.years_experience
  from public.worker_cv_public_links l
  join public.workers w on w.id = l.worker_id
  join public.profiles p on p.id = w.profile_id
  where l.token = p_token and l.enabled = true;
$$;

revoke all on function public.get_public_cv(text) from public;
grant execute on function public.get_public_cv(text) to anon, authenticated;

create or replace function public.get_public_cv_skills(p_token text)
returns table (skill_name text, is_primary boolean)
language sql
security definer
set search_path = public
stable
as $$
  select s.name, ws.is_primary
  from public.worker_cv_public_links l
  join public.worker_skills ws on ws.worker_id = l.worker_id
  join public.skills s on s.id = ws.skill_id
  where l.token = p_token and l.enabled = true;
$$;

revoke all on function public.get_public_cv_skills(text) from public;
grant execute on function public.get_public_cv_skills(text) to anon, authenticated;

create or replace function public.get_public_cv_experiences(p_token text)
returns table (job_title text, company_name text, start_date date, end_date date, currently_working boolean, description text)
language sql
security definer
set search_path = public
stable
as $$
  select e.job_title, e.company_name, e.start_date, e.end_date, e.currently_working, e.description
  from public.worker_cv_public_links l
  join public.worker_experiences e on e.worker_id = l.worker_id
  where l.token = p_token and l.enabled = true
  order by e.start_date desc;
$$;

revoke all on function public.get_public_cv_experiences(text) from public;
grant execute on function public.get_public_cv_experiences(text) to anon, authenticated;

create or replace function public.get_public_cv_education(p_token text)
returns table (institution text, qualification text, field_of_study text, start_year integer, end_year integer)
language sql
security definer
set search_path = public
stable
as $$
  select ed.institution, ed.qualification, ed.field_of_study, ed.start_year, ed.end_year
  from public.worker_cv_public_links l
  join public.worker_education ed on ed.worker_id = l.worker_id
  where l.token = p_token and l.enabled = true
  order by ed.start_year desc;
$$;

revoke all on function public.get_public_cv_education(text) from public;
grant execute on function public.get_public_cv_education(text) to anon, authenticated;
