-- NEYA — Phase 4 : Row Level Security
-- ============================================================
-- Principe inchangé depuis les Phases 1-3 : aucune écriture sensible n'est
-- autorisée directement par RLS pour un utilisateur standard, seules les
-- fonctions SECURITY DEFINER de la migration précédente écrivent. Les
-- bonnes réponses d'examen (`training_question_options.is_correct` et,
-- par prudence, `training_questions` elles-mêmes) ne sont accessibles à
-- AUCUN rôle non-admin via une policy directe — uniquement via
-- `get_assessment_questions()`, qui les masque.

alter table public.certifications enable row level security;
alter table public.training_courses enable row level security;
alter table public.training_modules enable row level security;
alter table public.training_assessments enable row level security;
alter table public.training_questions enable row level security;
alter table public.training_question_options enable row level security;
alter table public.training_enrollments enable row level security;
alter table public.training_progress enable row level security;
alter table public.training_assessors enable row level security;
alter table public.training_attempts enable row level security;
alter table public.training_answers enable row level security;
alter table public.practical_assessments enable row level security;
alter table public.worker_certifications enable row level security;
alter table public.worker_badges enable row level security;
alter table public.badge_events enable row level security;
alter table public.uniform_products enable row level security;
alter table public.uniform_orders enable row level security;
alter table public.uniform_order_items enable row level security;

-- certifications ----------------------------------------------------
-- Catalogue public (comme service_categories) : jamais de donnée sensible.
create policy "certifications_select_active_or_admin"
  on public.certifications for select
  using (is_active or public.is_admin());

create policy "certifications_admin_write"
  on public.certifications for all
  using (public.is_admin())
  with check (public.is_admin());

-- training_courses ----------------------------------------------------
create policy "training_courses_select_active_or_admin"
  on public.training_courses for select
  using (is_active or public.is_admin());

create policy "training_courses_admin_write"
  on public.training_courses for all
  using (public.is_admin())
  with check (public.is_admin());

-- training_modules ----------------------------------------------------
-- Le contenu pédagogique n'est pas public : seuls les inscrits, les
-- évaluateurs désignés et l'admin y accèdent.
create policy "training_modules_select_enrolled_or_staff"
  on public.training_modules for select
  using (public.can_access_course_content(course_id));

create policy "training_modules_admin_write"
  on public.training_modules for all
  using (public.is_admin())
  with check (public.is_admin());

-- training_assessments ----------------------------------------------------
create policy "training_assessments_select_enrolled_or_staff"
  on public.training_assessments for select
  using (public.can_access_course_content(course_id));

create policy "training_assessments_admin_write"
  on public.training_assessments for all
  using (public.is_admin())
  with check (public.is_admin());

-- training_questions / training_question_options ----------------------------------------------------
-- Aucune policy SELECT pour authenticated : l'accès passe exclusivement
-- par get_assessment_questions() (qui masque is_correct et vérifie
-- l'inscription). Seul l'admin lit/écrit directement ces deux tables.
create policy "training_questions_admin_all"
  on public.training_questions for all
  using (public.is_admin())
  with check (public.is_admin());

create policy "training_question_options_admin_all"
  on public.training_question_options for all
  using (public.is_admin())
  with check (public.is_admin());

-- training_enrollments ----------------------------------------------------
create policy "training_enrollments_select_own_or_staff"
  on public.training_enrollments for select
  using (
    public.is_admin()
    or exists (select 1 from public.workers w where w.id = training_enrollments.worker_id and w.profile_id = auth.uid())
    or exists (
      select 1 from public.training_assessors ta
      where ta.course_id = training_enrollments.course_id and ta.profile_id = auth.uid() and ta.is_active
    )
  );

create policy "training_enrollments_admin_write"
  on public.training_enrollments for all
  using (public.is_admin())
  with check (public.is_admin());

-- training_progress ----------------------------------------------------
create policy "training_progress_select_own_or_admin"
  on public.training_progress for select
  using (public.is_admin() or public.is_own_enrollment(enrollment_id));

create policy "training_progress_admin_write"
  on public.training_progress for all
  using (public.is_admin())
  with check (public.is_admin());

-- training_assessors ----------------------------------------------------
create policy "training_assessors_select_own_or_admin"
  on public.training_assessors for select
  using (public.is_admin() or profile_id = auth.uid());

create policy "training_assessors_admin_write"
  on public.training_assessors for all
  using (public.is_admin())
  with check (public.is_admin());

-- training_attempts ----------------------------------------------------
create policy "training_attempts_select_own_or_admin"
  on public.training_attempts for select
  using (public.is_admin() or public.is_own_enrollment(enrollment_id));

create policy "training_attempts_admin_write"
  on public.training_attempts for all
  using (public.is_admin())
  with check (public.is_admin());

-- training_answers ----------------------------------------------------
create policy "training_answers_select_own_or_admin"
  on public.training_answers for select
  using (
    public.is_admin()
    or exists (
      select 1 from public.training_attempts t
      where t.id = training_answers.attempt_id and public.is_own_enrollment(t.enrollment_id)
    )
  );

create policy "training_answers_admin_write"
  on public.training_answers for all
  using (public.is_admin())
  with check (public.is_admin());

-- practical_assessments ----------------------------------------------------
create policy "practical_assessments_select_own_or_staff"
  on public.practical_assessments for select
  using (
    public.is_admin()
    or public.is_own_enrollment(enrollment_id)
    or assessor_profile_id = auth.uid()
  );

create policy "practical_assessments_admin_write"
  on public.practical_assessments for all
  using (public.is_admin())
  with check (public.is_admin());

-- worker_certifications ----------------------------------------------------
-- Jamais exposée directement au public : la vérification passe par
-- get_certificate_public() (token imprévisible, champs limités).
create policy "worker_certifications_select_own_or_admin"
  on public.worker_certifications for select
  using (
    public.is_admin()
    or exists (select 1 from public.workers w where w.id = worker_certifications.worker_id and w.profile_id = auth.uid())
  );

create policy "worker_certifications_admin_write"
  on public.worker_certifications for all
  using (public.is_admin())
  with check (public.is_admin());

-- worker_badges ----------------------------------------------------
-- Jamais exposée directement au public : la vérification passe par
-- get_badge_public().
create policy "worker_badges_select_own_or_admin"
  on public.worker_badges for select
  using (
    public.is_admin()
    or exists (select 1 from public.workers w where w.id = worker_badges.worker_id and w.profile_id = auth.uid())
  );

create policy "worker_badges_admin_write"
  on public.worker_badges for all
  using (public.is_admin())
  with check (public.is_admin());

-- badge_events ----------------------------------------------------
create policy "badge_events_select_own_or_admin"
  on public.badge_events for select
  using (public.is_admin() or public.is_own_badge(badge_id));

create policy "badge_events_admin_write"
  on public.badge_events for all
  using (public.is_admin())
  with check (public.is_admin());

-- uniform_products ----------------------------------------------------
create policy "uniform_products_select_active_or_admin"
  on public.uniform_products for select
  using (is_active or public.is_admin());

create policy "uniform_products_admin_write"
  on public.uniform_products for all
  using (public.is_admin())
  with check (public.is_admin());

-- uniform_orders ----------------------------------------------------
create policy "uniform_orders_select_own_or_admin"
  on public.uniform_orders for select
  using (
    public.is_admin()
    or exists (select 1 from public.workers w where w.id = uniform_orders.worker_id and w.profile_id = auth.uid())
  );

create policy "uniform_orders_admin_write"
  on public.uniform_orders for all
  using (public.is_admin())
  with check (public.is_admin());

-- uniform_order_items ----------------------------------------------------
create policy "uniform_order_items_select_own_or_admin"
  on public.uniform_order_items for select
  using (
    public.is_admin()
    or exists (
      select 1 from public.uniform_orders o
      join public.workers w on w.id = o.worker_id
      where o.id = uniform_order_items.order_id and w.profile_id = auth.uid()
    )
  );

create policy "uniform_order_items_admin_write"
  on public.uniform_order_items for all
  using (public.is_admin())
  with check (public.is_admin());
