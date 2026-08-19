-- NEYAM — Phase 6.5 : candidatures et profil candidat
-- ============================================================

create table public.job_applications (
  id uuid primary key default gen_random_uuid(),
  job_post_id uuid not null references public.job_posts (id) on delete cascade,
  applicant_id uuid not null references public.profiles (id) on delete cascade,
  application_number text unique,
  status public.job_application_status not null default 'draft',
  cover_message text,
  salary_expectation integer,
  available_from date,
  submitted_at timestamptz,
  reviewed_at timestamptz,
  withdrawn_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (job_post_id, applicant_id)
);

create index job_applications_job_post_id_idx on public.job_applications (job_post_id);
create index job_applications_applicant_id_idx on public.job_applications (applicant_id);
create index job_applications_status_idx on public.job_applications (status);

create table public.application_events (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references public.job_applications (id) on delete cascade,
  actor_profile_id uuid references public.profiles (id) on delete set null,
  event_type text not null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index application_events_application_id_idx on public.application_events (application_id, created_at);

create table public.job_application_questions (
  id uuid primary key default gen_random_uuid(),
  job_post_id uuid not null references public.job_posts (id) on delete cascade,
  question text not null,
  question_type public.job_application_question_type not null,
  options jsonb,
  required boolean not null default false,
  position integer not null default 0
);

create index job_application_questions_job_post_id_idx on public.job_application_questions (job_post_id, position);

create table public.job_application_answers (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references public.job_applications (id) on delete cascade,
  question_id uuid not null references public.job_application_questions (id) on delete cascade,
  answer_text text,
  answer_number numeric,
  answer_options jsonb,
  created_at timestamptz not null default now(),
  unique (application_id, question_id)
);

-- candidate_documents — jamais la CNI/passeport (voir worker_documents,
-- système distinct et jamais référencé ici).
create table public.candidate_documents (
  id uuid primary key default gen_random_uuid(),
  applicant_id uuid not null references public.profiles (id) on delete cascade,
  application_id uuid references public.job_applications (id) on delete set null,
  document_type public.candidate_document_type not null,
  storage_path text not null,
  file_name text,
  created_at timestamptz not null default now()
);

create index candidate_documents_applicant_id_idx on public.candidate_documents (applicant_id);
create index candidate_documents_application_id_idx on public.candidate_documents (application_id);

-- worker_experiences / worker_education — CV NEYAM ----------------------
create table public.worker_experiences (
  id uuid primary key default gen_random_uuid(),
  worker_id uuid not null references public.workers (id) on delete cascade,
  job_title text not null,
  company_name text not null,
  city text,
  start_date date not null,
  end_date date,
  currently_working boolean not null default false,
  description text,
  reference_available boolean not null default false,
  created_at timestamptz not null default now()
);

create index worker_experiences_worker_id_idx on public.worker_experiences (worker_id);

create table public.worker_education (
  id uuid primary key default gen_random_uuid(),
  worker_id uuid not null references public.workers (id) on delete cascade,
  institution text not null,
  qualification text not null,
  field_of_study text,
  city text,
  start_year integer,
  end_year integer,
  description text,
  created_at timestamptz not null default now()
);

create index worker_education_worker_id_idx on public.worker_education (worker_id);

-- job_preferences — un par worker -----------------------------------------
create table public.job_preferences (
  worker_id uuid primary key references public.workers (id) on delete cascade,
  employment_status text,
  actively_looking boolean not null default true,
  available_from date,
  preferred_cities text[] not null default '{}',
  preferred_employment_types public.employment_type[] not null default '{}',
  minimum_salary integer,
  willing_to_relocate boolean not null default false,
  remote_allowed boolean not null default false,
  profile_visible_to_recruiters boolean not null default false,
  updated_at timestamptz not null default now()
);

create trigger before_job_applications_update
  before update on public.job_applications
  for each row execute function public.set_updated_at();

create trigger before_job_preferences_update
  before update on public.job_preferences
  for each row execute function public.set_updated_at();
