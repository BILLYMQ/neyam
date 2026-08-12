-- NEYA — Phase 4 : correctif — cast enum manquant dans submit_assessment_attempt()
-- ============================================================
-- Bug détecté en test live : `case when v_passed then 'assessment_passed'
-- else 'assessment_failed' end` est évalué en `text` par PL/pgSQL et n'est
-- jamais auto-casté vers `notification_type` lors de l'appel à
-- `public.notify()`, contrairement à un littéral simple. Erreur observée :
--   42883: function public.notify(uuid, text, text, text, unknown, uuid)
--   does not exist
-- Même classe de bug que les Phases 2/3 (CASE non casté explicitement).
-- Correctif : cast explicite ::public.notification_type.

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
    (case when v_passed then 'assessment_passed' else 'assessment_failed' end)::public.notification_type,
    case when v_passed then 'Examen réussi' else 'Examen échoué' end,
    v_assessment.title, 'training_attempt', p_attempt_id);

  perform public.recompute_enrollment_status(v_enrollment.id);

  perform public.log_audit('assessment_submitted', 'training_attempt', p_attempt_id,
    jsonb_build_object('score', v_score, 'passed', v_passed));

  return query select v_score, v_passed;
end;
$$;

revoke all on function public.submit_assessment_attempt(uuid, jsonb) from public, anon, authenticated;
grant execute on function public.submit_assessment_attempt(uuid, jsonb) to authenticated;
