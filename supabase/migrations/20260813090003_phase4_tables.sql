-- NEYA — Phase 4 : académie, certifications, badges, tenues
-- ============================================================
-- Montants en `integer` FCFA (jamais de flottant). `certifications` est
-- créée avant `training_courses` car une formation peut référencer la
-- certification qu'elle permet d'obtenir.

-- certifications ----------------------------------------------------
create table public.certifications (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  code text not null unique,
  description text,
  skill_id uuid references public.skills (id) on delete set null,
  validity_months integer check (validity_months is null or validity_months > 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- training_courses ----------------------------------------------------
create table public.training_courses (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  description text,
  category_id uuid references public.service_categories (id) on delete set null,
  skill_id uuid references public.skills (id) on delete set null,
  level public.skill_level not null default 'beginner',
  duration_hours integer check (duration_hours is null or duration_hours >= 0),
  delivery_mode public.delivery_mode not null default 'online',
  certification_enabled boolean not null default false,
  certification_id uuid references public.certifications (id) on delete set null,
  passing_score integer check (passing_score is null or passing_score between 0 and 100),
  is_active boolean not null default true,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint training_courses_certification_requires_flag check (
    certification_id is null or certification_enabled
  )
);

create index training_courses_category_id_idx on public.training_courses (category_id);
create index training_courses_skill_id_idx on public.training_courses (skill_id);

-- training_modules ----------------------------------------------------
create table public.training_modules (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.training_courses (id) on delete cascade,
  title text not null,
  description text,
  position integer not null default 0,
  estimated_minutes integer check (estimated_minutes is null or estimated_minutes >= 0),
  content text,
  is_required boolean not null default true,
  created_at timestamptz not null default now()
);

create index training_modules_course_id_idx on public.training_modules (course_id);

-- training_enrollments ----------------------------------------------------
create table public.training_enrollments (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.training_courses (id) on delete cascade,
  worker_id uuid not null references public.workers (id) on delete cascade,
  status public.enrollment_status not null default 'enrolled',
  enrolled_at timestamptz not null default now(),
  started_at timestamptz,
  completed_at timestamptz,
  final_score numeric(5, 2),
  certified_at timestamptz
);

create index training_enrollments_worker_id_idx on public.training_enrollments (worker_id);
create index training_enrollments_course_id_idx on public.training_enrollments (course_id);
-- Une seule inscription active (enrolled/in_progress) par worker et par
-- formation — empêche les doublons sans bloquer une réinscription après
-- échec ou annulation.
create unique index training_enrollments_one_active_idx
  on public.training_enrollments (course_id, worker_id)
  where status in ('enrolled', 'in_progress');

-- training_progress ----------------------------------------------------
create table public.training_progress (
  id uuid primary key default gen_random_uuid(),
  enrollment_id uuid not null references public.training_enrollments (id) on delete cascade,
  module_id uuid not null references public.training_modules (id) on delete cascade,
  status public.training_progress_status not null default 'not_started',
  started_at timestamptz,
  completed_at timestamptz,
  constraint training_progress_unique unique (enrollment_id, module_id)
);

create index training_progress_enrollment_id_idx on public.training_progress (enrollment_id);

-- training_assessments ----------------------------------------------------
create table public.training_assessments (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.training_courses (id) on delete cascade,
  title text not null,
  description text,
  passing_score integer not null check (passing_score between 0 and 100),
  max_attempts integer not null default 3 check (max_attempts > 0),
  created_at timestamptz not null default now()
);

create index training_assessments_course_id_idx on public.training_assessments (course_id);

-- training_questions ----------------------------------------------------
create table public.training_questions (
  id uuid primary key default gen_random_uuid(),
  assessment_id uuid not null references public.training_assessments (id) on delete cascade,
  question text not null,
  question_type public.question_type not null default 'single_choice',
  position integer not null default 0,
  points integer not null default 1 check (points > 0),
  created_at timestamptz not null default now()
);

create index training_questions_assessment_id_idx on public.training_questions (assessment_id);

-- training_question_options ----------------------------------------------------
-- IMPORTANT : `is_correct` ne doit jamais être exposé à un worker avant
-- soumission. Aucune policy SELECT directe n'est accordée à un worker sur
-- cette table (voir migration RLS) — l'accès passe exclusivement par
-- `get_assessment_questions()` qui masque la colonne.
create table public.training_question_options (
  id uuid primary key default gen_random_uuid(),
  question_id uuid not null references public.training_questions (id) on delete cascade,
  label text not null,
  is_correct boolean not null default false,
  position integer not null default 0
);

create index training_question_options_question_id_idx on public.training_question_options (question_id);

-- training_attempts ----------------------------------------------------
create table public.training_attempts (
  id uuid primary key default gen_random_uuid(),
  assessment_id uuid not null references public.training_assessments (id) on delete cascade,
  enrollment_id uuid not null references public.training_enrollments (id) on delete cascade,
  attempt_number integer not null check (attempt_number > 0),
  score numeric(5, 2),
  passed boolean,
  started_at timestamptz not null default now(),
  submitted_at timestamptz,
  graded_at timestamptz,
  constraint training_attempts_unique unique (enrollment_id, assessment_id, attempt_number)
);

create index training_attempts_enrollment_id_idx on public.training_attempts (enrollment_id);

-- training_answers ----------------------------------------------------
-- Le calcul (`points_awarded`, `is_correct`) est effectué exclusivement par
-- `submit_assessment_attempt()` côté serveur — jamais fourni par le client.
create table public.training_answers (
  id uuid primary key default gen_random_uuid(),
  attempt_id uuid not null references public.training_attempts (id) on delete cascade,
  question_id uuid not null references public.training_questions (id) on delete cascade,
  answer_payload jsonb not null,
  points_awarded numeric(5, 2) not null default 0,
  is_correct boolean,
  constraint training_answers_unique unique (attempt_id, question_id)
);

-- practical_assessments ----------------------------------------------------
create table public.practical_assessments (
  id uuid primary key default gen_random_uuid(),
  enrollment_id uuid not null references public.training_enrollments (id) on delete cascade,
  assessor_profile_id uuid references public.profiles (id) on delete set null,
  status public.practical_status not null default 'pending',
  score numeric(5, 2),
  notes text,
  assessed_at timestamptz,
  created_at timestamptz not null default now()
);

create index practical_assessments_enrollment_id_idx on public.practical_assessments (enrollment_id);

-- training_assessors ----------------------------------------------------
create table public.training_assessors (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles (id) on delete cascade,
  course_id uuid not null references public.training_courses (id) on delete cascade,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  constraint training_assessors_unique unique (profile_id, course_id)
);

-- worker_certifications ----------------------------------------------------
create table public.worker_certifications (
  id uuid primary key default gen_random_uuid(),
  worker_id uuid not null references public.workers (id) on delete cascade,
  certification_id uuid not null references public.certifications (id) on delete cascade,
  certificate_number text not null unique,
  issued_at timestamptz not null default now(),
  expires_at timestamptz,
  status public.certification_status not null default 'active',
  issued_by uuid references public.profiles (id) on delete set null,
  verification_token text not null unique,
  created_at timestamptz not null default now()
);

create index worker_certifications_worker_id_idx on public.worker_certifications (worker_id);
-- Une seule certification active par worker et par certification.
create unique index worker_certifications_one_active_idx
  on public.worker_certifications (worker_id, certification_id)
  where status = 'active';

-- worker_badges ----------------------------------------------------
-- Un seul badge par professionnel (le cycle de vie passe par `status` et
-- l'historique par `badge_events` — jamais de suppression).
create table public.worker_badges (
  id uuid primary key default gen_random_uuid(),
  worker_id uuid not null unique references public.workers (id) on delete cascade,
  badge_number text not null unique,
  status public.badge_status not null default 'pending',
  issued_at timestamptz,
  expires_at timestamptz,
  issued_by uuid references public.profiles (id) on delete set null,
  verification_token text not null unique,
  photo_url text,
  physical_status public.physical_card_status not null default 'digital_only',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- badge_events ----------------------------------------------------
create table public.badge_events (
  id uuid primary key default gen_random_uuid(),
  badge_id uuid not null references public.worker_badges (id) on delete cascade,
  actor_profile_id uuid references public.profiles (id) on delete set null,
  action text not null,
  reason text,
  created_at timestamptz not null default now()
);

create index badge_events_badge_id_idx on public.badge_events (badge_id);

-- uniform_products ----------------------------------------------------
create table public.uniform_products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  category text,
  price integer check (price is null or price >= 0),
  currency text not null default 'XAF',
  sizes text[] not null default array[]::text[],
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- uniform_orders ----------------------------------------------------
create table public.uniform_orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  worker_id uuid not null references public.workers (id) on delete cascade,
  status public.uniform_order_status not null default 'pending',
  total_amount integer not null default 0 check (total_amount >= 0),
  currency text not null default 'XAF',
  payment_status public.payment_status not null default 'pending',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index uniform_orders_worker_id_idx on public.uniform_orders (worker_id);

-- uniform_order_items ----------------------------------------------------
create table public.uniform_order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.uniform_orders (id) on delete cascade,
  product_id uuid not null references public.uniform_products (id) on delete restrict,
  quantity integer not null check (quantity > 0),
  size text,
  unit_price integer check (unit_price is null or unit_price >= 0)
);

create index uniform_order_items_order_id_idx on public.uniform_order_items (order_id);

-- Triggers `updated_at` (réutilise public.set_updated_at(), Phase 1) --------
create trigger before_training_courses_update
  before update on public.training_courses
  for each row execute function public.set_updated_at();

create trigger before_worker_badges_update
  before update on public.worker_badges
  for each row execute function public.set_updated_at();

create trigger before_uniform_orders_update
  before update on public.uniform_orders
  for each row execute function public.set_updated_at();
