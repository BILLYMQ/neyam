-- NEYA — Phase 4 : fonctions serveur (académie, examens, certifications,
-- badges, tenues)
-- ============================================================
-- Même architecture que les Phases 2/3 : toute écriture sensible passe par
-- une fonction SECURITY DEFINER dédiée. Chaque fonction reçoit un
-- `revoke all ... from public, anon, authenticated` explicite avant tout
-- grant ciblé (leçon des phases précédentes).

-- Helpers RLS ---------------------------------------------------------
-- Utilisés à la fois par les fonctions ci-dessous et par les policies RLS
-- de la migration suivante. SECURITY DEFINER pour éviter toute récursion
-- de policy (bypass RLS en interne, comme is_admin()).
create or replace function public.can_access_course_content(p_course_id uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select public.is_admin()
    or exists (
      select 1 from public.training_assessors ta
      where ta.course_id = p_course_id and ta.profile_id = auth.uid() and ta.is_active
    )
    or exists (
      select 1 from public.training_enrollments e
      join public.workers w on w.id = e.worker_id
      where e.course_id = p_course_id and w.profile_id = auth.uid()
    );
$$;

create or replace function public.is_own_enrollment(p_enrollment_id uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.training_enrollments e
    join public.workers w on w.id = e.worker_id
    where e.id = p_enrollment_id and w.profile_id = auth.uid()
  );
$$;

create or replace function public.is_own_badge(p_badge_id uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.worker_badges b
    join public.workers w on w.id = b.worker_id
    where b.id = p_badge_id and w.profile_id = auth.uid()
  );
$$;

-- recompute_enrollment_status() — interne ---------------------------------------------------
-- Réévalue l'état d'une inscription après toute évolution (progression,
-- tentative d'examen, évaluation pratique). Jamais appelée directement par
-- un client — uniquement via `perform` depuis les fonctions ci-dessous.
create or replace function public.recompute_enrollment_status(p_enrollment_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_enrollment public.training_enrollments;
  v_required_pending boolean;
  v_has_assessment boolean;
  v_best_passed boolean;
  v_exhausted_failed boolean;
  v_practical_status public.practical_status;
  v_practical_required boolean;
begin
  select * into v_enrollment from public.training_enrollments where id = p_enrollment_id;
  if v_enrollment.id is null then
    return;
  end if;
  if v_enrollment.status in ('completed', 'failed', 'cancelled') then
    return;
  end if;

  v_required_pending := exists (
    select 1 from public.training_modules m
    where m.course_id = v_enrollment.course_id and m.is_required
      and not exists (
        select 1 from public.training_progress p
        where p.enrollment_id = p_enrollment_id and p.module_id = m.id and p.status = 'completed'
      )
  );

  v_has_assessment := exists (
    select 1 from public.training_assessments a where a.course_id = v_enrollment.course_id
  );

  v_best_passed := exists (
    select 1 from public.training_attempts t
    join public.training_assessments a on a.id = t.assessment_id
    where t.enrollment_id = p_enrollment_id and a.course_id = v_enrollment.course_id and t.passed
  );

  v_exhausted_failed := v_has_assessment and not v_best_passed and exists (
    select 1 from public.training_assessments a
    where a.course_id = v_enrollment.course_id
      and (
        select count(*) from public.training_attempts t
        where t.enrollment_id = p_enrollment_id and t.assessment_id = a.id
      ) >= a.max_attempts
  );

  select status into v_practical_status
  from public.practical_assessments
  where enrollment_id = p_enrollment_id
  order by assessed_at desc nulls last, created_at desc
  limit 1;
  v_practical_required := v_practical_status is not null;

  if not v_required_pending
    and (not v_has_assessment or v_best_passed)
    and (not v_practical_required or v_practical_status = 'passed')
  then
    update public.training_enrollments
    set status = 'completed', completed_at = now()
    where id = p_enrollment_id;
    perform public.notify(
      (select profile_id from public.workers where id = v_enrollment.worker_id),
      'training_completed', 'Formation terminée',
      (select title from public.training_courses where id = v_enrollment.course_id),
      'training_enrollment', p_enrollment_id
    );
  elsif v_exhausted_failed or v_practical_status = 'failed' then
    update public.training_enrollments set status = 'failed' where id = p_enrollment_id;
  elsif v_enrollment.status = 'enrolled' and (
    exists (select 1 from public.training_progress p where p.enrollment_id = p_enrollment_id and p.status <> 'not_started')
    or exists (select 1 from public.training_attempts t where t.enrollment_id = p_enrollment_id)
  ) then
    update public.training_enrollments
    set status = 'in_progress', started_at = coalesce(v_enrollment.started_at, now())
    where id = p_enrollment_id;
  end if;
end;
$$;

-- enroll_in_course() — worker uniquement ---------------------------------------------------
create or replace function public.enroll_in_course(p_course_id uuid)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_worker_id uuid;
  v_course public.training_courses;
  v_enrollment_id uuid;
begin
  v_worker_id := public.current_worker_id();
  if v_worker_id is null then
    raise exception 'Profil travailleur introuvable.';
  end if;

  select * into v_course from public.training_courses where id = p_course_id;
  if v_course.id is null or not v_course.is_active then
    raise exception 'Formation introuvable ou indisponible.';
  end if;

  begin
    insert into public.training_enrollments (course_id, worker_id, status)
    values (p_course_id, v_worker_id, 'enrolled')
    returning id into v_enrollment_id;
  exception when unique_violation then
    raise exception 'Vous êtes déjà inscrit à cette formation.';
  end;

  perform public.notify(auth.uid(), 'training_enrolled', 'Inscription confirmée', v_course.title, 'training_enrollment', v_enrollment_id);
  perform public.log_audit('training_enrolled', 'training_enrollment', v_enrollment_id, jsonb_build_object('course_id', p_course_id));

  return v_enrollment_id;
end;
$$;

-- update_training_progress() — worker propriétaire uniquement ---------------------------------------------------
create or replace function public.update_training_progress(
  p_enrollment_id uuid,
  p_module_id uuid,
  p_status public.training_progress_status
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_enrollment public.training_enrollments;
  v_worker_profile_id uuid;
  v_module public.training_modules;
begin
  select * into v_enrollment from public.training_enrollments where id = p_enrollment_id;
  if v_enrollment.id is null then
    raise exception 'Inscription introuvable.';
  end if;

  select profile_id into v_worker_profile_id from public.workers where id = v_enrollment.worker_id;
  if auth.uid() is distinct from v_worker_profile_id then
    raise exception 'Action non autorisée.';
  end if;

  if v_enrollment.status in ('completed', 'failed', 'cancelled') then
    raise exception 'Cette inscription est terminée, la progression ne peut plus être modifiée.';
  end if;

  select * into v_module from public.training_modules where id = p_module_id and course_id = v_enrollment.course_id;
  if v_module.id is null then
    raise exception 'Module introuvable pour cette formation.';
  end if;

  insert into public.training_progress (enrollment_id, module_id, status, started_at, completed_at)
  values (
    p_enrollment_id, p_module_id, p_status,
    case when p_status <> 'not_started' then now() else null end,
    case when p_status = 'completed' then now() else null end
  )
  on conflict (enrollment_id, module_id) do update
  set status = excluded.status,
      started_at = coalesce(public.training_progress.started_at, excluded.started_at),
      completed_at = case when excluded.status = 'completed' then now() else public.training_progress.completed_at end;

  perform public.recompute_enrollment_status(p_enrollment_id);
end;
$$;

-- get_assessment_questions() — masque is_correct ---------------------------------------------------
create or replace function public.get_assessment_questions(p_assessment_id uuid)
returns table(
  question_id uuid,
  question text,
  question_type public.question_type,
  question_position integer,
  points integer,
  option_id uuid,
  option_label text,
  option_position integer
)
language plpgsql
security definer
set search_path = public
stable
as $$
declare
  v_assessment public.training_assessments;
begin
  select * into v_assessment from public.training_assessments where id = p_assessment_id;
  if v_assessment.id is null then
    raise exception 'Examen introuvable.';
  end if;

  if not public.can_access_course_content(v_assessment.course_id) then
    raise exception 'Action non autorisée.';
  end if;

  return query
  select q.id, q.question, q.question_type, q.position, q.points, o.id, o.label, o.position
  from public.training_questions q
  left join public.training_question_options o on o.question_id = q.id
  where q.assessment_id = p_assessment_id
  order by q.position, o.position;
end;
$$;

-- start_assessment_attempt() — worker inscrit uniquement ---------------------------------------------------
create or replace function public.start_assessment_attempt(p_assessment_id uuid)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_assessment public.training_assessments;
  v_enrollment public.training_enrollments;
  v_worker_id uuid;
  v_attempt_count integer;
  v_attempt_id uuid;
begin
  v_worker_id := public.current_worker_id();
  if v_worker_id is null then
    raise exception 'Profil travailleur introuvable.';
  end if;

  select * into v_assessment from public.training_assessments where id = p_assessment_id;
  if v_assessment.id is null then
    raise exception 'Examen introuvable.';
  end if;

  select * into v_enrollment from public.training_enrollments
  where course_id = v_assessment.course_id and worker_id = v_worker_id
  order by enrolled_at desc limit 1;

  if v_enrollment.id is null or v_enrollment.status not in ('enrolled', 'in_progress') then
    raise exception 'Vous devez être inscrit et actif dans cette formation pour passer cet examen.';
  end if;

  select count(*) into v_attempt_count from public.training_attempts
  where enrollment_id = v_enrollment.id and assessment_id = p_assessment_id;

  if v_attempt_count >= v_assessment.max_attempts then
    raise exception 'Nombre maximal de tentatives atteint pour cet examen.';
  end if;

  begin
    insert into public.training_attempts (assessment_id, enrollment_id, attempt_number)
    values (p_assessment_id, v_enrollment.id, v_attempt_count + 1)
    returning id into v_attempt_id;
  exception when unique_violation then
    raise exception 'Une tentative est déjà en cours pour cet examen.';
  end;

  perform public.log_audit('assessment_attempt_started', 'training_attempt', v_attempt_id,
    jsonb_build_object('assessment_id', p_assessment_id, 'attempt_number', v_attempt_count + 1));

  return v_attempt_id;
end;
$$;

-- submit_assessment_attempt() — notation exclusivement côté serveur ---------------------------------------------------
-- p_answers : [{"question_id": "...", "option_ids": ["..."]}, {"question_id": "...", "text": "..."}]
-- Choix (single/multiple/true_false) : égalité exacte de l'ensemble des
-- options soumises avec l'ensemble des options correctes (tout ou rien).
-- Réponse libre (short_answer) : comparaison insensible à la casse avec
-- les options marquées correctes, utilisées comme liste de réponses
-- acceptées.
create or replace function public.submit_assessment_attempt(p_attempt_id uuid, p_answers jsonb)
returns table(score numeric, passed boolean)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_attempt public.training_attempts;
  v_assessment public.training_assessments;
  v_enrollment public.training_enrollments;
  v_worker_profile_id uuid;
  v_question record;
  v_answer_obj jsonb;
  v_submitted_ids text[];
  v_correct_ids text[];
  v_submitted_text text;
  v_is_correct boolean;
  v_points numeric;
  v_total_points numeric := 0;
  v_earned_points numeric := 0;
  v_score numeric;
  v_passed boolean;
begin
  select * into v_attempt from public.training_attempts where id = p_attempt_id;
  if v_attempt.id is null then
    raise exception 'Tentative introuvable.';
  end if;
  if v_attempt.submitted_at is not null then
    raise exception 'Cette tentative a déjà été soumise.';
  end if;

  select * into v_enrollment from public.training_enrollments where id = v_attempt.enrollment_id;
  select profile_id into v_worker_profile_id from public.workers where id = v_enrollment.worker_id;
  if auth.uid() is distinct from v_worker_profile_id then
    raise exception 'Action non autorisée.';
  end if;

  select * into v_assessment from public.training_assessments where id = v_attempt.assessment_id;

  for v_question in
    select q.id, q.points, q.question_type
    from public.training_questions q
    where q.assessment_id = v_assessment.id
  loop
    select elem into v_answer_obj
    from jsonb_array_elements(coalesce(p_answers, '[]'::jsonb)) elem
    where elem->>'question_id' = v_question.id::text
    limit 1;

    v_correct_ids := array(
      select o.id::text from public.training_question_options o
      where o.question_id = v_question.id and o.is_correct
      order by 1
    );

    if v_question.question_type = 'short_answer' then
      v_submitted_text := lower(trim(coalesce(v_answer_obj->>'text', '')));
      v_is_correct := v_submitted_text <> '' and exists (
        select 1 from public.training_question_options o
        where o.question_id = v_question.id and o.is_correct
          and lower(trim(o.label)) = v_submitted_text
      );
    else
      v_submitted_ids := array(
        select jsonb_array_elements_text(coalesce(v_answer_obj->'option_ids', '[]'::jsonb)) order by 1
      );
      v_is_correct := v_submitted_ids = v_correct_ids and array_length(v_correct_ids, 1) > 0;
    end if;

    v_points := case when v_is_correct then v_question.points else 0 end;
    v_total_points := v_total_points + v_question.points;
    v_earned_points := v_earned_points + v_points;

    insert into public.training_answers (attempt_id, question_id, answer_payload, points_awarded, is_correct)
    values (p_attempt_id, v_question.id, coalesce(v_answer_obj, '{}'::jsonb), v_points, v_is_correct);

    v_answer_obj := null;
  end loop;

  v_score := case when v_total_points > 0 then round((v_earned_points / v_total_points) * 100, 2) else 0 end;
  v_passed := v_score >= v_assessment.passing_score;

  update public.training_attempts
  set score = v_score, passed = v_passed, submitted_at = now(), graded_at = now()
  where id = p_attempt_id;

  update public.training_enrollments
  set final_score = greatest(coalesce(final_score, 0), v_score)
  where id = v_enrollment.id;

  perform public.notify(v_worker_profile_id,
    case when v_passed then 'assessment_passed' else 'assessment_failed' end,
    case when v_passed then 'Examen réussi' else 'Examen échoué' end,
    v_assessment.title, 'training_attempt', p_attempt_id);

  perform public.recompute_enrollment_status(v_enrollment.id);

  perform public.log_audit('assessment_submitted', 'training_attempt', p_attempt_id,
    jsonb_build_object('score', v_score, 'passed', v_passed));

  return query select v_score, v_passed;
end;
$$;

-- record_practical_assessment() — admin ou évaluateur désigné ---------------------------------------------------
create or replace function public.record_practical_assessment(
  p_enrollment_id uuid,
  p_status public.practical_status,
  p_score numeric default null,
  p_notes text default null
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_enrollment public.training_enrollments;
  v_authorized boolean;
  v_id uuid;
begin
  select * into v_enrollment from public.training_enrollments where id = p_enrollment_id;
  if v_enrollment.id is null then
    raise exception 'Inscription introuvable.';
  end if;

  v_authorized := public.is_admin() or exists (
    select 1 from public.training_assessors ta
    where ta.course_id = v_enrollment.course_id and ta.profile_id = auth.uid() and ta.is_active
  );
  if not v_authorized then
    raise exception 'Action réservée aux administrateurs ou évaluateurs désignés.';
  end if;

  insert into public.practical_assessments (enrollment_id, assessor_profile_id, status, score, notes, assessed_at)
  values (p_enrollment_id, auth.uid(), p_status, p_score, p_notes, now())
  returning id into v_id;

  perform public.recompute_enrollment_status(p_enrollment_id);
  perform public.log_audit('practical_assessment_recorded', 'practical_assessment', v_id,
    jsonb_build_object('enrollment_id', p_enrollment_id, 'status', p_status));

  return v_id;
end;
$$;

-- evaluate_certification_eligibility() — lecture seule, worker propriétaire ou admin ---------------------------------------------------
create or replace function public.evaluate_certification_eligibility(p_worker_id uuid, p_certification_id uuid)
returns table(eligible boolean, reasons text[])
language plpgsql
security definer
set search_path = public
stable
as $$
declare
  v_worker public.workers;
  v_certification public.certifications;
  v_reasons text[] := array[]::text[];
  v_course_completed boolean;
begin
  select * into v_worker from public.workers where id = p_worker_id;
  if v_worker.id is null then
    raise exception 'Professionnel introuvable.';
  end if;

  if not (public.is_admin() or v_worker.profile_id = auth.uid()) then
    raise exception 'Action non autorisée.';
  end if;

  select * into v_certification from public.certifications where id = p_certification_id;
  if v_certification.id is null then
    raise exception 'Certification introuvable.';
  end if;

  if v_worker.verification_status <> 'verified' then
    v_reasons := array_append(v_reasons, 'worker_not_verified');
  end if;

  if not exists (select 1 from public.training_courses c where c.certification_id = p_certification_id and c.is_active) then
    v_reasons := array_append(v_reasons, 'no_course_configured');
  else
    v_course_completed := exists (
      select 1 from public.training_enrollments e
      join public.training_courses c on c.id = e.course_id
      where e.worker_id = p_worker_id and c.certification_id = p_certification_id and e.status = 'completed'
    );
    if not v_course_completed then
      v_reasons := array_append(v_reasons, 'course_not_completed');
    end if;
  end if;

  return query select (array_length(v_reasons, 1) is null), v_reasons;
end;
$$;

-- issue_certification() — admin uniquement ---------------------------------------------------
create or replace function public.issue_certification(p_worker_id uuid, p_certification_id uuid)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_eligible boolean;
  v_reasons text[];
  v_certification public.certifications;
  v_worker_profile_id uuid;
  v_certificate_number text;
  v_token text;
  v_expires_at timestamptz;
  v_id uuid;
begin
  if not public.is_admin() then
    raise exception 'Action réservée aux administrateurs.';
  end if;

  select e.eligible, e.reasons into v_eligible, v_reasons
  from public.evaluate_certification_eligibility(p_worker_id, p_certification_id) e;

  if not v_eligible then
    raise exception 'Professionnel non éligible : %', array_to_string(v_reasons, ', ');
  end if;

  select * into v_certification from public.certifications where id = p_certification_id;
  select profile_id into v_worker_profile_id from public.workers where id = p_worker_id;

  v_certificate_number := public.next_certificate_number();
  v_token := public.generate_verification_token();
  v_expires_at := case
    when v_certification.validity_months is not null then now() + (v_certification.validity_months || ' months')::interval
    else null
  end;

  begin
    insert into public.worker_certifications
      (worker_id, certification_id, certificate_number, expires_at, status, issued_by, verification_token)
    values (p_worker_id, p_certification_id, v_certificate_number, v_expires_at, 'active', auth.uid(), v_token)
    returning id into v_id;
  exception when unique_violation then
    raise exception 'Une certification active existe déjà pour ce professionnel.';
  end;

  update public.training_enrollments e
  set certified_at = now()
  from public.training_courses c
  where e.course_id = c.id and c.certification_id = p_certification_id
    and e.worker_id = p_worker_id and e.status = 'completed' and e.certified_at is null;

  perform public.notify(v_worker_profile_id, 'certification_issued', 'Certification obtenue', v_certification.title, 'worker_certification', v_id);
  perform public.log_audit('certification_issued', 'worker_certification', v_id,
    jsonb_build_object('worker_id', p_worker_id, 'certification_id', p_certification_id, 'certificate_number', v_certificate_number));

  return v_id;
end;
$$;

-- set_certification_status() — admin uniquement (révocation, correction manuelle) ---------------------------------------------------
create or replace function public.set_certification_status(
  p_worker_certification_id uuid,
  p_status public.certification_status,
  p_reason text default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'Action réservée aux administrateurs.';
  end if;

  update public.worker_certifications set status = p_status where id = p_worker_certification_id;
  if not found then
    raise exception 'Certification introuvable.';
  end if;

  perform public.log_audit('certification_status_changed', 'worker_certification', p_worker_certification_id,
    jsonb_build_object('status', p_status, 'reason', p_reason));
end;
$$;

-- evaluate_badge_eligibility() — lecture seule, worker propriétaire ou admin ---------------------------------------------------
create or replace function public.evaluate_badge_eligibility(p_worker_id uuid)
returns table(eligible boolean, reasons text[])
language plpgsql
security definer
set search_path = public
stable
as $$
declare
  v_worker public.workers;
  v_profile public.profiles;
  v_reasons text[] := array[]::text[];
  v_existing_badge public.worker_badges;
  v_general_certified boolean;
begin
  select * into v_worker from public.workers where id = p_worker_id;
  if v_worker.id is null then
    raise exception 'Professionnel introuvable.';
  end if;

  if not (public.is_admin() or v_worker.profile_id = auth.uid()) then
    raise exception 'Action non autorisée.';
  end if;

  select * into v_profile from public.profiles where id = v_worker.profile_id;

  if v_worker.verification_status <> 'verified' then
    v_reasons := array_append(v_reasons, 'worker_not_verified');
  end if;

  if v_profile.account_status <> 'active' then
    v_reasons := array_append(v_reasons, 'account_not_active');
  end if;

  -- Formation générale NEYA validée = certification « NEYA-GENERAL » active
  -- (voir seed Phase 4). Le lien formation -> certification est porté par
  -- training_courses.certification_id, jamais par une chaîne de caractères
  -- de titre.
  v_general_certified := exists (
    select 1 from public.worker_certifications wc
    join public.certifications c on c.id = wc.certification_id
    where wc.worker_id = p_worker_id and wc.status = 'active' and c.code = 'NEYA-GENERAL'
  );
  if not v_general_certified then
    v_reasons := array_append(v_reasons, 'general_training_not_certified');
  end if;

  select * into v_existing_badge from public.worker_badges where worker_id = p_worker_id;
  if v_existing_badge.id is not null and v_existing_badge.status in ('active', 'suspended') then
    v_reasons := array_append(v_reasons, 'badge_already_active');
  end if;

  return query select (array_length(v_reasons, 1) is null), v_reasons;
end;
$$;

-- issue_badge() — admin uniquement ---------------------------------------------------
create or replace function public.issue_badge(p_worker_id uuid)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_eligible boolean;
  v_reasons text[];
  v_worker_profile_id uuid;
  v_photo_url text;
  v_badge_number text;
  v_token text;
  v_id uuid;
begin
  if not public.is_admin() then
    raise exception 'Action réservée aux administrateurs.';
  end if;

  select e.eligible, e.reasons into v_eligible, v_reasons
  from public.evaluate_badge_eligibility(p_worker_id) e;
  if not v_eligible then
    raise exception 'Professionnel non éligible : %', array_to_string(v_reasons, ', ');
  end if;

  select profile_id into v_worker_profile_id from public.workers where id = p_worker_id;
  select profile_photo_url into v_photo_url from public.profiles where id = v_worker_profile_id;

  v_badge_number := public.next_badge_number();
  v_token := public.generate_verification_token();

  insert into public.worker_badges (worker_id, badge_number, status, issued_at, issued_by, verification_token, photo_url)
  values (p_worker_id, v_badge_number, 'active', now(), auth.uid(), v_token, v_photo_url)
  on conflict (worker_id) do update
  set badge_number = excluded.badge_number,
      status = 'active',
      issued_at = now(),
      expires_at = null,
      issued_by = excluded.issued_by,
      verification_token = excluded.verification_token,
      photo_url = excluded.photo_url
  returning id into v_id;

  insert into public.badge_events (badge_id, actor_profile_id, action, reason)
  values (v_id, auth.uid(), 'issued', null);

  perform public.notify(v_worker_profile_id, 'badge_issued', 'Badge professionnel émis', v_badge_number, 'worker_badge', v_id);
  perform public.log_audit('badge_issued', 'worker_badge', v_id, jsonb_build_object('worker_id', p_worker_id, 'badge_number', v_badge_number));

  return v_id;
end;
$$;

-- set_badge_status() — admin uniquement (suspendre/réactiver/révoquer/perdu) ---------------------------------------------------
create or replace function public.set_badge_status(
  p_badge_id uuid,
  p_status public.badge_status,
  p_reason text default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_badge public.worker_badges;
  v_worker_profile_id uuid;
begin
  if not public.is_admin() then
    raise exception 'Action réservée aux administrateurs.';
  end if;

  select * into v_badge from public.worker_badges where id = p_badge_id;
  if v_badge.id is null then
    raise exception 'Badge introuvable.';
  end if;

  update public.worker_badges set status = p_status where id = p_badge_id;

  insert into public.badge_events (badge_id, actor_profile_id, action, reason)
  values (p_badge_id, auth.uid(), p_status::text, p_reason);

  if p_status = 'suspended' then
    select profile_id into v_worker_profile_id from public.workers where id = v_badge.worker_id;
    perform public.notify(v_worker_profile_id, 'badge_suspended', 'Badge suspendu', p_reason, 'worker_badge', p_badge_id);
  end if;

  perform public.log_audit('badge_status_changed', 'worker_badge', p_badge_id,
    jsonb_build_object('status', p_status, 'reason', p_reason));
end;
$$;

-- set_badge_physical_status() — admin uniquement (suivi carte physique) ---------------------------------------------------
create or replace function public.set_badge_physical_status(p_badge_id uuid, p_status public.physical_card_status)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'Action réservée aux administrateurs.';
  end if;

  update public.worker_badges set physical_status = p_status where id = p_badge_id;
  if not found then
    raise exception 'Badge introuvable.';
  end if;

  perform public.log_audit('badge_physical_status_changed', 'worker_badge', p_badge_id, jsonb_build_object('status', p_status));
end;
$$;

-- refresh_expired_certifications() / refresh_expired_badges() ---------------------------------------------------
-- Aucun scheduler (pg_cron) n'est activé dans cette phase. Ces fonctions
-- sont conçues pour être appelées soit manuellement par un admin, soit
-- plus tard par `select cron.schedule('refresh-expirations', '0 3 * * *',
-- $$ select public.refresh_expired_certifications(); select
-- public.refresh_expired_badges(); $$)` une fois pg_cron activé sur le
-- projet.
create or replace function public.refresh_expired_certifications()
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_count integer;
begin
  if not public.is_admin() then
    raise exception 'Action réservée aux administrateurs.';
  end if;

  update public.worker_certifications
  set status = 'expired'
  where status = 'active' and expires_at is not null and expires_at < now();

  get diagnostics v_count = row_count;

  if v_count > 0 then
    perform public.log_audit('certifications_expired', 'worker_certification', null, jsonb_build_object('count', v_count));
  end if;

  return v_count;
end;
$$;

create or replace function public.refresh_expired_badges()
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_count integer;
begin
  if not public.is_admin() then
    raise exception 'Action réservée aux administrateurs.';
  end if;

  update public.worker_badges
  set status = 'expired'
  where status = 'active' and expires_at is not null and expires_at < now();

  get diagnostics v_count = row_count;

  if v_count > 0 then
    perform public.log_audit('badges_expired', 'worker_badge', null, jsonb_build_object('count', v_count));
  end if;

  return v_count;
end;
$$;

create or replace function public.notify_expiring_certifications(p_days_ahead integer default 30)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_count integer := 0;
  v_row record;
begin
  if not public.is_admin() then
    raise exception 'Action réservée aux administrateurs.';
  end if;

  for v_row in
    select wc.id, w.profile_id, c.title
    from public.worker_certifications wc
    join public.workers w on w.id = wc.worker_id
    join public.certifications c on c.id = wc.certification_id
    where wc.status = 'active'
      and wc.expires_at is not null
      and wc.expires_at between now() and now() + (p_days_ahead || ' days')::interval
  loop
    perform public.notify(v_row.profile_id, 'certification_expiring', 'Certification bientôt expirée', v_row.title, 'worker_certification', v_row.id);
    v_count := v_count + 1;
  end loop;

  return v_count;
end;
$$;

create or replace function public.notify_expiring_badges(p_days_ahead integer default 30)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_count integer := 0;
  v_row record;
begin
  if not public.is_admin() then
    raise exception 'Action réservée aux administrateurs.';
  end if;

  for v_row in
    select b.id, w.profile_id, b.badge_number
    from public.worker_badges b
    join public.workers w on w.id = b.worker_id
    where b.status = 'active'
      and b.expires_at is not null
      and b.expires_at between now() and now() + (p_days_ahead || ' days')::interval
  loop
    perform public.notify(v_row.profile_id, 'badge_expiring', 'Badge bientôt expiré', v_row.badge_number, 'worker_badge', v_row.id);
    v_count := v_count + 1;
  end loop;

  return v_count;
end;
$$;

-- create_uniform_order() — worker uniquement ---------------------------------------------------
-- p_items : [{"product_id": "...", "quantity": n, "size": "M"}, ...]
create or replace function public.create_uniform_order(p_items jsonb)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_worker_id uuid;
  v_item jsonb;
  v_product public.uniform_products;
  v_quantity integer;
  v_size text;
  v_total integer := 0;
  v_order_id uuid;
  v_order_number text;
begin
  v_worker_id := public.current_worker_id();
  if v_worker_id is null then
    raise exception 'Profil travailleur introuvable.';
  end if;

  if p_items is null or jsonb_array_length(p_items) = 0 then
    raise exception 'La commande doit contenir au moins un article.';
  end if;

  v_order_number := public.next_uniform_order_number();

  insert into public.uniform_orders (order_number, worker_id, status, total_amount, payment_status)
  values (v_order_number, v_worker_id, 'pending', 0, 'pending')
  returning id into v_order_id;

  for v_item in select * from jsonb_array_elements(p_items)
  loop
    select * into v_product from public.uniform_products where id = (v_item->>'product_id')::uuid;
    if v_product.id is null or not v_product.is_active then
      raise exception 'Produit introuvable ou indisponible.';
    end if;
    if v_product.price is null then
      raise exception 'Le produit "%" n''est pas encore disponible à la commande.', v_product.name;
    end if;

    v_quantity := coalesce((v_item->>'quantity')::integer, 0);
    if v_quantity <= 0 then
      raise exception 'Quantité invalide.';
    end if;
    v_size := v_item->>'size';

    insert into public.uniform_order_items (order_id, product_id, quantity, size, unit_price)
    values (v_order_id, v_product.id, v_quantity, v_size, v_product.price);

    v_total := v_total + (v_product.price * v_quantity);
  end loop;

  update public.uniform_orders set total_amount = v_total where id = v_order_id;

  perform public.log_audit('uniform_order_created', 'uniform_order', v_order_id, jsonb_build_object('total_amount', v_total));

  return v_order_id;
end;
$$;

-- update_uniform_order_status() — admin uniquement ---------------------------------------------------
create or replace function public.update_uniform_order_status(p_order_id uuid, p_status public.uniform_order_status)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order public.uniform_orders;
begin
  if not public.is_admin() then
    raise exception 'Action réservée aux administrateurs.';
  end if;

  select * into v_order from public.uniform_orders where id = p_order_id;
  if v_order.id is null then
    raise exception 'Commande introuvable.';
  end if;

  update public.uniform_orders set status = p_status where id = p_order_id;

  if p_status = 'ready' then
    perform public.notify(
      (select profile_id from public.workers where id = v_order.worker_id),
      'uniform_order_ready', 'Commande prête', v_order.order_number, 'uniform_order', p_order_id
    );
  end if;

  perform public.log_audit('uniform_order_status_changed', 'uniform_order', p_order_id, jsonb_build_object('status', p_status));
end;
$$;

-- record_uniform_payment() — admin uniquement ---------------------------------------------------
-- Réutilise le moteur de paiement administratif de la Phase 3 (même
-- enum payment_method) sans dupliquer une nouvelle table `payments` :
-- les commandes de tenues ne sont pas liées à une mission.
create or replace function public.record_uniform_payment(
  p_order_id uuid,
  p_method public.payment_method,
  p_external_reference text default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'Action réservée aux administrateurs.';
  end if;

  update public.uniform_orders set payment_status = 'paid' where id = p_order_id;
  if not found then
    raise exception 'Commande introuvable.';
  end if;

  perform public.log_audit('uniform_order_paid', 'uniform_order', p_order_id,
    jsonb_build_object('method', p_method, 'reference', p_external_reference));
end;
$$;

-- get_certificate_public() — vérification publique, aucune donnée sensible ---------------------------------------------------
create or replace function public.get_certificate_public(p_token text)
returns table(
  first_name text,
  last_name text,
  certification_title text,
  certificate_number text,
  status public.certification_status,
  issued_at timestamptz,
  expires_at timestamptz
)
language plpgsql
security definer
set search_path = public
stable
as $$
begin
  return query
  select
    p.first_name,
    p.last_name,
    c.title,
    wc.certificate_number,
    case
      when wc.status = 'active' and wc.expires_at is not null and wc.expires_at < now() then 'expired'::public.certification_status
      else wc.status
    end,
    wc.issued_at,
    wc.expires_at
  from public.worker_certifications wc
  join public.workers w on w.id = wc.worker_id
  join public.profiles p on p.id = w.profile_id
  join public.certifications c on c.id = wc.certification_id
  where wc.verification_token = p_token;
end;
$$;

-- get_badge_public() — vérification publique, aucune donnée sensible ---------------------------------------------------
create or replace function public.get_badge_public(p_token text)
returns table(
  first_name text,
  last_name text,
  photo_url text,
  professional_title text,
  badge_number text,
  status public.badge_status,
  issued_at timestamptz,
  certifications text[]
)
language plpgsql
security definer
set search_path = public
stable
as $$
begin
  return query
  select
    p.first_name,
    p.last_name,
    b.photo_url,
    w.professional_title,
    b.badge_number,
    case
      when b.status = 'active' and b.expires_at is not null and b.expires_at < now() then 'expired'::public.badge_status
      else b.status
    end,
    b.issued_at,
    (
      select coalesce(array_agg(c.title order by wc.issued_at desc), array[]::text[])
      from public.worker_certifications wc
      join public.certifications c on c.id = wc.certification_id
      where wc.worker_id = b.worker_id and wc.status = 'active'
    )
  from public.worker_badges b
  join public.workers w on w.id = b.worker_id
  join public.profiles p on p.id = w.profile_id
  where b.verification_token = p_token;
end;
$$;

-- Grants ---------------------------------------------------------------------
revoke all on function public.can_access_course_content(uuid) from public, anon, authenticated;
grant execute on function public.can_access_course_content(uuid) to authenticated;

revoke all on function public.is_own_enrollment(uuid) from public, anon, authenticated;
grant execute on function public.is_own_enrollment(uuid) to authenticated;

revoke all on function public.is_own_badge(uuid) from public, anon, authenticated;
grant execute on function public.is_own_badge(uuid) to authenticated;

revoke all on function public.recompute_enrollment_status(uuid) from public, anon, authenticated;

revoke all on function public.enroll_in_course(uuid) from public, anon, authenticated;
grant execute on function public.enroll_in_course(uuid) to authenticated;

revoke all on function public.update_training_progress(uuid, uuid, public.training_progress_status) from public, anon, authenticated;
grant execute on function public.update_training_progress(uuid, uuid, public.training_progress_status) to authenticated;

revoke all on function public.get_assessment_questions(uuid) from public, anon, authenticated;
grant execute on function public.get_assessment_questions(uuid) to authenticated;

revoke all on function public.start_assessment_attempt(uuid) from public, anon, authenticated;
grant execute on function public.start_assessment_attempt(uuid) to authenticated;

revoke all on function public.submit_assessment_attempt(uuid, jsonb) from public, anon, authenticated;
grant execute on function public.submit_assessment_attempt(uuid, jsonb) to authenticated;

revoke all on function public.record_practical_assessment(uuid, public.practical_status, numeric, text) from public, anon, authenticated;
grant execute on function public.record_practical_assessment(uuid, public.practical_status, numeric, text) to authenticated;

revoke all on function public.evaluate_certification_eligibility(uuid, uuid) from public, anon, authenticated;
grant execute on function public.evaluate_certification_eligibility(uuid, uuid) to authenticated;

revoke all on function public.issue_certification(uuid, uuid) from public, anon, authenticated;
grant execute on function public.issue_certification(uuid, uuid) to authenticated;

revoke all on function public.set_certification_status(uuid, public.certification_status, text) from public, anon, authenticated;
grant execute on function public.set_certification_status(uuid, public.certification_status, text) to authenticated;

revoke all on function public.evaluate_badge_eligibility(uuid) from public, anon, authenticated;
grant execute on function public.evaluate_badge_eligibility(uuid) to authenticated;

revoke all on function public.issue_badge(uuid) from public, anon, authenticated;
grant execute on function public.issue_badge(uuid) to authenticated;

revoke all on function public.set_badge_status(uuid, public.badge_status, text) from public, anon, authenticated;
grant execute on function public.set_badge_status(uuid, public.badge_status, text) to authenticated;

revoke all on function public.set_badge_physical_status(uuid, public.physical_card_status) from public, anon, authenticated;
grant execute on function public.set_badge_physical_status(uuid, public.physical_card_status) to authenticated;

revoke all on function public.refresh_expired_certifications() from public, anon, authenticated;
grant execute on function public.refresh_expired_certifications() to authenticated;

revoke all on function public.refresh_expired_badges() from public, anon, authenticated;
grant execute on function public.refresh_expired_badges() to authenticated;

revoke all on function public.notify_expiring_certifications(integer) from public, anon, authenticated;
grant execute on function public.notify_expiring_certifications(integer) to authenticated;

revoke all on function public.notify_expiring_badges(integer) from public, anon, authenticated;
grant execute on function public.notify_expiring_badges(integer) to authenticated;

revoke all on function public.create_uniform_order(jsonb) from public, anon, authenticated;
grant execute on function public.create_uniform_order(jsonb) to authenticated;

revoke all on function public.update_uniform_order_status(uuid, public.uniform_order_status) from public, anon, authenticated;
grant execute on function public.update_uniform_order_status(uuid, public.uniform_order_status) to authenticated;

revoke all on function public.record_uniform_payment(uuid, public.payment_method, text) from public, anon, authenticated;
grant execute on function public.record_uniform_payment(uuid, public.payment_method, text) to authenticated;

revoke all on function public.get_certificate_public(text) from public, anon, authenticated;
grant execute on function public.get_certificate_public(text) to anon, authenticated;

revoke all on function public.get_badge_public(text) from public, anon, authenticated;
grant execute on function public.get_badge_public(text) to anon, authenticated;
