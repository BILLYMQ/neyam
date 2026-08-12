-- NEYA — Phase 4 : correctif — erreur de permission pour anon sur les policies
-- utilisant can_access_course_content()
-- ============================================================
-- Bug détecté en test live : `can_access_course_content()` n'est accordée
-- qu'à `authenticated` (à raison : elle ne doit jamais être invoquée pour
-- un visiteur anonyme). Mais les policies RLS `training_modules_select_*`
-- et `training_assessments_select_*` s'appliquaient à tous les rôles, y
-- compris `anon` : PostgreSQL tente alors d'évaluer la fonction pour
-- `anon`, qui n'a pas le droit EXECUTE, et renvoie une erreur 42501
-- (« permission denied for function ») au lieu d'un résultat vide standard
-- attendu par RLS. Correctif : restreindre ces policies au rôle
-- `authenticated` — le contenu pédagogique n'est de toute façon jamais
-- public, `anon` ne doit obtenir qu'un résultat vide, jamais une erreur.

drop policy "training_modules_select_enrolled_or_staff" on public.training_modules;
create policy "training_modules_select_enrolled_or_staff"
  on public.training_modules for select
  to authenticated
  using (public.can_access_course_content(course_id));

drop policy "training_assessments_select_enrolled_or_staff" on public.training_assessments;
create policy "training_assessments_select_enrolled_or_staff"
  on public.training_assessments for select
  to authenticated
  using (public.can_access_course_content(course_id));

-- Même correctif pour toutes les policies utilisant is_own_enrollment() /
-- is_own_badge() : ces fonctions ne sont accordées qu'à `authenticated`
-- (aucun visiteur anonyme n'a de raison légitime de les invoquer), donc les
-- policies qui les utilisent doivent être explicitement restreintes à ce
-- rôle pour éviter la même erreur 42501 au lieu d'un résultat vide.
drop policy "training_progress_select_own_or_admin" on public.training_progress;
create policy "training_progress_select_own_or_admin"
  on public.training_progress for select
  to authenticated
  using (public.is_admin() or public.is_own_enrollment(enrollment_id));

drop policy "training_attempts_select_own_or_admin" on public.training_attempts;
create policy "training_attempts_select_own_or_admin"
  on public.training_attempts for select
  to authenticated
  using (public.is_admin() or public.is_own_enrollment(enrollment_id));

drop policy "training_answers_select_own_or_admin" on public.training_answers;
create policy "training_answers_select_own_or_admin"
  on public.training_answers for select
  to authenticated
  using (
    public.is_admin()
    or exists (
      select 1 from public.training_attempts t
      where t.id = training_answers.attempt_id and public.is_own_enrollment(t.enrollment_id)
    )
  );

drop policy "practical_assessments_select_own_or_staff" on public.practical_assessments;
create policy "practical_assessments_select_own_or_staff"
  on public.practical_assessments for select
  to authenticated
  using (
    public.is_admin()
    or public.is_own_enrollment(enrollment_id)
    or assessor_profile_id = auth.uid()
  );

drop policy "badge_events_select_own_or_admin" on public.badge_events;
create policy "badge_events_select_own_or_admin"
  on public.badge_events for select
  to authenticated
  using (public.is_admin() or public.is_own_badge(badge_id));

-- training_enrollments et training_assessors utilisent aussi des sous-
-- requêtes sur training_assessors dans leurs USING — sans risque pour
-- anon puisqu'elles ne référencent aucune fonction restreinte à
-- authenticated, mais restreintes par cohérence et défense en profondeur :
-- aucune de ces données n'a vocation à être publique.
drop policy "training_enrollments_select_own_or_staff" on public.training_enrollments;
create policy "training_enrollments_select_own_or_staff"
  on public.training_enrollments for select
  to authenticated
  using (
    public.is_admin()
    or exists (select 1 from public.workers w where w.id = training_enrollments.worker_id and w.profile_id = auth.uid())
    or exists (
      select 1 from public.training_assessors ta
      where ta.course_id = training_enrollments.course_id and ta.profile_id = auth.uid() and ta.is_active
    )
  );

drop policy "training_assessors_select_own_or_admin" on public.training_assessors;
create policy "training_assessors_select_own_or_admin"
  on public.training_assessors for select
  to authenticated
  using (public.is_admin() or profile_id = auth.uid());

drop policy "worker_certifications_select_own_or_admin" on public.worker_certifications;
create policy "worker_certifications_select_own_or_admin"
  on public.worker_certifications for select
  to authenticated
  using (
    public.is_admin()
    or exists (select 1 from public.workers w where w.id = worker_certifications.worker_id and w.profile_id = auth.uid())
  );

drop policy "worker_badges_select_own_or_admin" on public.worker_badges;
create policy "worker_badges_select_own_or_admin"
  on public.worker_badges for select
  to authenticated
  using (
    public.is_admin()
    or exists (select 1 from public.workers w where w.id = worker_badges.worker_id and w.profile_id = auth.uid())
  );

drop policy "uniform_orders_select_own_or_admin" on public.uniform_orders;
create policy "uniform_orders_select_own_or_admin"
  on public.uniform_orders for select
  to authenticated
  using (
    public.is_admin()
    or exists (select 1 from public.workers w where w.id = uniform_orders.worker_id and w.profile_id = auth.uid())
  );

drop policy "uniform_order_items_select_own_or_admin" on public.uniform_order_items;
create policy "uniform_order_items_select_own_or_admin"
  on public.uniform_order_items for select
  to authenticated
  using (
    public.is_admin()
    or exists (
      select 1 from public.uniform_orders o
      join public.workers w on w.id = o.worker_id
      where o.id = uniform_order_items.order_id and w.profile_id = auth.uid()
    )
  );
