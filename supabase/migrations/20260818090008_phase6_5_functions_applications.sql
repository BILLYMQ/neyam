-- NEYAM — Phase 6.5 : fonctions candidatures
-- ============================================================

-- set_job_post_skills() — remplace l'ensemble des compétences requises ----
create or replace function public.set_job_post_skills(p_job_post_id uuid, p_skills jsonb)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_company_id uuid;
  v_item jsonb;
begin
  select company_id into v_company_id from public.job_posts where id = p_job_post_id;
  if v_company_id is null then
    raise exception 'Offre introuvable.';
  end if;
  if not public.is_company_member(v_company_id, array['owner', 'recruiter', 'manager']::public.company_member_role[]) then
    raise exception 'Action non autorisée.';
  end if;

  delete from public.job_post_skills where job_post_id = p_job_post_id;

  for v_item in select * from jsonb_array_elements(p_skills) loop
    insert into public.job_post_skills (job_post_id, skill_id, required, importance, minimum_years)
    values (
      p_job_post_id,
      (v_item->>'skill_id')::uuid,
      coalesce((v_item->>'required')::boolean, true),
      coalesce((v_item->>'importance')::smallint, 2),
      (v_item->>'minimum_years')::integer
    );
  end loop;
end;
$$;

revoke all on function public.set_job_post_skills(uuid, jsonb) from public, anon, authenticated;
grant execute on function public.set_job_post_skills(uuid, jsonb) to authenticated;

-- set_job_application_questions() — remplace les questions employeur ------
create or replace function public.set_job_application_questions(p_job_post_id uuid, p_questions jsonb)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_company_id uuid;
  v_item jsonb;
  v_position integer := 0;
begin
  select company_id into v_company_id from public.job_posts where id = p_job_post_id;
  if v_company_id is null then
    raise exception 'Offre introuvable.';
  end if;
  if not public.is_company_member(v_company_id, array['owner', 'recruiter', 'manager']::public.company_member_role[]) then
    raise exception 'Action non autorisée.';
  end if;

  delete from public.job_application_questions where job_post_id = p_job_post_id;

  for v_item in select * from jsonb_array_elements(p_questions) loop
    insert into public.job_application_questions (job_post_id, question, question_type, options, required, position)
    values (
      p_job_post_id,
      v_item->>'question',
      (v_item->>'question_type')::public.job_application_question_type,
      v_item->'options',
      coalesce((v_item->>'required')::boolean, false),
      v_position
    );
    v_position := v_position + 1;
  end loop;
end;
$$;

revoke all on function public.set_job_application_questions(uuid, jsonb) from public, anon, authenticated;
grant execute on function public.set_job_application_questions(uuid, jsonb) to authenticated;

-- guard_application_status() — machine à états candidature -----------------
create or replace function public.guard_application_status()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_company_id uuid;
begin
  if new.status is distinct from old.status then
    select company_id into v_company_id from public.job_posts where id = old.job_post_id;

    -- Chaque condition est enveloppée dans coalesce(..., false) : auth.uid()
    -- comparé directement (sans passer par is_admin()/is_company_member(),
    -- qui renvoient toujours un booléen via EXISTS) peut produire NULL, et
    -- `if not (NULL) then` est traité comme FALSE par PL/pgSQL — l'exception
    -- ne serait alors jamais levée (même classe de bug corrigée en Phase 5).
    if new.status = 'submitted' then
      if not coalesce(auth.uid() = old.applicant_id and old.status = 'draft', false) then
        raise exception 'Transition de statut non autorisée.';
      end if;
    elsif new.status = 'withdrawn' then
      if not coalesce(
        (auth.uid() = old.applicant_id or public.is_admin()) and old.status not in ('hired', 'withdrawn'),
        false
      ) then
        raise exception 'Transition de statut non autorisée.';
      end if;
    elsif new.status = 'offered' then
      if not (
        (public.is_admin() or public.is_company_member(v_company_id, array['owner', 'recruiter', 'manager']::public.company_member_role[]))
        and old.status in ('shortlisted', 'interview', 'finalist')
      ) then
        raise exception 'Transition de statut non autorisée.';
      end if;
    elsif new.status = 'hired' then
      if not coalesce(auth.uid() = old.applicant_id and old.status = 'offered', false) then
        raise exception 'Transition de statut non autorisée.';
      end if;
    elsif new.status = 'rejected' then
      if not (
        (public.is_admin() or public.is_company_member(v_company_id, array['owner', 'recruiter', 'manager']::public.company_member_role[]))
        and old.status not in ('hired', 'withdrawn', 'rejected')
      ) then
        raise exception 'Transition de statut non autorisée.';
      end if;
    elsif new.status in ('under_review', 'shortlisted', 'interview', 'finalist') then
      if not (
        (public.is_admin() or public.is_company_member(v_company_id, array['owner', 'recruiter', 'manager']::public.company_member_role[]))
        and old.status not in ('hired', 'withdrawn', 'rejected', 'offered')
      ) then
        raise exception 'Transition de statut non autorisée.';
      end if;
    else
      raise exception 'Transition de statut non autorisée.';
    end if;
  end if;

  new.updated_at := now();
  return new;
end;
$$;

revoke all on function public.guard_application_status() from public, anon, authenticated;

create trigger before_job_applications_status_update
  before update on public.job_applications
  for each row execute function public.guard_application_status();

-- start_job_application() — crée ou reprend un brouillon --------------------
create or replace function public.start_job_application(p_job_post_id uuid)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_worker_id uuid;
  v_application_id uuid;
  v_status public.job_post_status;
begin
  v_worker_id := public.current_worker_id();
  if v_worker_id is null then
    raise exception 'Seul un profil professionnel NEYAM peut postuler.';
  end if;

  select status into v_status from public.job_posts where id = p_job_post_id;
  if v_status is null then
    raise exception 'Offre introuvable.';
  end if;
  if v_status <> 'published' then
    raise exception 'Cette offre n''accepte plus de candidatures.';
  end if;

  select id into v_application_id from public.job_applications
  where job_post_id = p_job_post_id and applicant_id = auth.uid();

  if v_application_id is null then
    insert into public.job_applications (job_post_id, applicant_id, status)
    values (p_job_post_id, auth.uid(), 'draft')
    returning id into v_application_id;

    insert into public.application_events (application_id, actor_profile_id, event_type)
    values (v_application_id, auth.uid(), 'draft_started');
  end if;

  return v_application_id;
end;
$$;

revoke all on function public.start_job_application(uuid) from public, anon, authenticated;
grant execute on function public.start_job_application(uuid) to authenticated;

-- save_application_draft() ---------------------------------------------------
create or replace function public.save_application_draft(
  p_application_id uuid,
  p_cover_message text default null,
  p_salary_expectation integer default null,
  p_available_from date default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.job_applications
  set cover_message = p_cover_message,
      salary_expectation = p_salary_expectation,
      available_from = p_available_from
  where id = p_application_id and applicant_id = auth.uid() and status = 'draft';

  if not found then
    raise exception 'Brouillon introuvable ou déjà soumis.';
  end if;
end;
$$;

revoke all on function public.save_application_draft(uuid, text, integer, date) from public, anon, authenticated;
grant execute on function public.save_application_draft(uuid, text, integer, date) to authenticated;

-- submit_application_answers() — remplace les réponses aux questions -------
create or replace function public.submit_application_answers(p_application_id uuid, p_answers jsonb)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_item jsonb;
  v_applicant uuid;
begin
  select applicant_id into v_applicant from public.job_applications where id = p_application_id;
  if v_applicant is distinct from auth.uid() then
    raise exception 'Action non autorisée.';
  end if;

  delete from public.job_application_answers where application_id = p_application_id;

  for v_item in select * from jsonb_array_elements(p_answers) loop
    insert into public.job_application_answers (application_id, question_id, answer_text, answer_number, answer_options)
    values (
      p_application_id,
      (v_item->>'question_id')::uuid,
      v_item->>'answer_text',
      (v_item->>'answer_number')::numeric,
      v_item->'answer_options'
    );
  end loop;
end;
$$;

revoke all on function public.submit_application_answers(uuid, jsonb) from public, anon, authenticated;
grant execute on function public.submit_application_answers(uuid, jsonb) to authenticated;

-- submit_job_application() — brouillon -> soumise ----------------------------
create or replace function public.submit_job_application(p_application_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_job_post_id uuid;
  v_job_title text;
  v_company_id uuid;
  v_number text;
  v_recipient record;
begin
  select job_post_id into v_job_post_id from public.job_applications
  where id = p_application_id and applicant_id = auth.uid() and status = 'draft';

  if v_job_post_id is null then
    raise exception 'Brouillon introuvable.';
  end if;

  select title, company_id into v_job_title, v_company_id from public.job_posts where id = v_job_post_id;

  v_number := public.next_application_number();

  update public.job_applications
  set status = 'submitted', application_number = v_number, submitted_at = now()
  where id = p_application_id;

  insert into public.application_events (application_id, actor_profile_id, event_type)
  values (p_application_id, auth.uid(), 'submitted');

  for v_recipient in
    select profile_id from public.company_members
    where company_id = v_company_id and status = 'active' and role in ('owner', 'recruiter', 'manager')
  loop
    perform public.notify(
      v_recipient.profile_id, 'application_submitted'::notification_type,
      'Nouvelle candidature', v_job_title, 'job_application', p_application_id
    );
  end loop;
end;
$$;

revoke all on function public.submit_job_application(uuid) from public, anon, authenticated;
grant execute on function public.submit_job_application(uuid) to authenticated;

-- withdraw_job_application() -------------------------------------------------
create or replace function public.withdraw_job_application(p_application_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.job_applications set status = 'withdrawn', withdrawn_at = now()
  where id = p_application_id;

  if not found then
    raise exception 'Candidature introuvable.';
  end if;

  insert into public.application_events (application_id, actor_profile_id, event_type)
  values (p_application_id, auth.uid(), 'withdrawn');
end;
$$;

revoke all on function public.withdraw_job_application(uuid) from public, anon, authenticated;
grant execute on function public.withdraw_job_application(uuid) to authenticated;

-- mark_application_viewed() — événement léger, sans changement de statut --
create or replace function public.mark_application_viewed(p_application_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_company_id uuid;
  v_applicant uuid;
begin
  select jp.company_id, ja.applicant_id into v_company_id, v_applicant
  from public.job_applications ja
  join public.job_posts jp on jp.id = ja.job_post_id
  where ja.id = p_application_id;

  if v_company_id is null or not public.is_company_member(v_company_id, array['owner', 'recruiter', 'manager']::public.company_member_role[]) then
    raise exception 'Action non autorisée.';
  end if;

  if not exists (
    select 1 from public.application_events
    where application_id = p_application_id and event_type = 'viewed'
  ) then
    insert into public.application_events (application_id, actor_profile_id, event_type)
    values (p_application_id, auth.uid(), 'viewed');

    update public.job_applications set reviewed_at = coalesce(reviewed_at, now()) where id = p_application_id;

    perform public.notify(v_applicant, 'application_viewed'::notification_type, 'Candidature consultée', null, 'job_application', p_application_id);
  end if;
end;
$$;

revoke all on function public.mark_application_viewed(uuid) from public, anon, authenticated;
grant execute on function public.mark_application_viewed(uuid) to authenticated;

-- update_application_status() — décision entreprise --------------------------
create or replace function public.update_application_status(
  p_application_id uuid,
  p_status public.job_application_status,
  p_note text default null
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

  perform public.notify(
    v_applicant,
    case p_status
      when 'shortlisted' then 'application_shortlisted'::notification_type
      when 'rejected' then 'application_rejected'::notification_type
      else 'application_viewed'::notification_type
    end,
    case p_status
      when 'shortlisted' then 'Vous êtes présélectionné(e)'
      when 'rejected' then 'Candidature non retenue'
      when 'interview' then 'Entretien à venir'
      when 'finalist' then 'Vous êtes finaliste'
      else 'Mise à jour de votre candidature'
    end,
    p_note, 'job_application', p_application_id
  );
end;
$$;

revoke all on function public.update_application_status(uuid, public.job_application_status, text) from public, anon, authenticated;
grant execute on function public.update_application_status(uuid, public.job_application_status, text) to authenticated;
