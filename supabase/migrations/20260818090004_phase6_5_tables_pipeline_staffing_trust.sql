-- NEYAM — Phase 6.5 : invitations, entretiens, offres, placement, confiance
-- ============================================================

create table public.job_invitations (
  id uuid primary key default gen_random_uuid(),
  job_post_id uuid not null references public.job_posts (id) on delete cascade,
  worker_id uuid not null references public.workers (id) on delete cascade,
  invited_by uuid references public.profiles (id) on delete set null,
  status public.job_invitation_status not null default 'pending',
  message text,
  created_at timestamptz not null default now(),
  responded_at timestamptz,
  unique (job_post_id, worker_id)
);

create index job_invitations_worker_id_idx on public.job_invitations (worker_id);

create table public.job_interviews (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references public.job_applications (id) on delete cascade,
  scheduled_by uuid references public.profiles (id) on delete set null,
  interview_type public.job_interview_type not null,
  scheduled_at timestamptz not null,
  duration_minutes integer not null default 30,
  location text,
  meeting_url text,
  status public.job_interview_status not null default 'proposed',
  notes_private text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index job_interviews_application_id_idx on public.job_interviews (application_id);

create table public.job_offers (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references public.job_applications (id) on delete cascade,
  company_id uuid not null references public.companies (id) on delete cascade,
  salary integer not null,
  currency text not null default 'XAF',
  employment_type public.employment_type not null,
  start_date date,
  message text,
  status public.job_offer_status not null default 'draft',
  expires_at timestamptz,
  created_at timestamptz not null default now(),
  responded_at timestamptz
);

create index job_offers_application_id_idx on public.job_offers (application_id);

-- staffing_requests / staffing_candidates — placement temporaire multiple --
create table public.staffing_requests (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies (id) on delete cascade,
  category_id uuid references public.service_categories (id) on delete set null,
  created_by uuid references public.profiles (id) on delete set null,
  title text not null,
  description text,
  number_of_workers integer not null check (number_of_workers > 0),
  city text,
  district text,
  start_date date,
  end_date date,
  schedule_description text,
  budget_per_worker integer,
  employment_mode public.employment_type not null default 'temporary',
  status public.staffing_request_status not null default 'draft',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index staffing_requests_company_id_idx on public.staffing_requests (company_id);
create index staffing_requests_status_idx on public.staffing_requests (status);

create table public.staffing_candidates (
  id uuid primary key default gen_random_uuid(),
  staffing_request_id uuid not null references public.staffing_requests (id) on delete cascade,
  worker_id uuid not null references public.workers (id) on delete cascade,
  status public.staffing_candidate_status not null default 'proposed',
  proposed_at timestamptz not null default now(),
  accepted_at timestamptz,
  unique (staffing_request_id, worker_id)
);

create index staffing_candidates_worker_id_idx on public.staffing_candidates (worker_id);

-- media_consents — consentement séparé, jamais déduit des CGU -------------
create table public.media_consents (
  id uuid primary key default gen_random_uuid(),
  worker_id uuid not null references public.workers (id) on delete cascade,
  related_type text check (related_type in ('job_post', 'staffing_request')),
  related_id uuid,
  usage_scope text not null,
  platforms text[] not null default '{}',
  valid_from date not null default current_date,
  valid_until date,
  status public.media_consent_status not null default 'active',
  consented_at timestamptz not null default now(),
  withdrawn_at timestamptz
);

create index media_consents_worker_id_idx on public.media_consents (worker_id);

-- job_reports — modération --------------------------------------------------
create table public.job_reports (
  id uuid primary key default gen_random_uuid(),
  job_post_id uuid not null references public.job_posts (id) on delete cascade,
  reported_by uuid references public.profiles (id) on delete set null,
  reason public.job_report_reason not null,
  details text,
  status public.job_report_status not null default 'open',
  resolved_by uuid references public.profiles (id) on delete set null,
  resolution_notes text,
  created_at timestamptz not null default now(),
  resolved_at timestamptz
);

create index job_reports_job_post_id_idx on public.job_reports (job_post_id);
create index job_reports_status_idx on public.job_reports (status);

-- company_favorite_candidates — « Enregistrer ce candidat » ----------------
create table public.company_favorite_candidates (
  company_id uuid not null references public.companies (id) on delete cascade,
  worker_id uuid not null references public.workers (id) on delete cascade,
  saved_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  primary key (company_id, worker_id)
);

-- job_alerts -----------------------------------------------------------------
create table public.job_alerts (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles (id) on delete cascade,
  job_title_keyword text,
  city text,
  employment_type public.employment_type,
  minimum_salary integer,
  frequency text not null default 'daily',
  created_at timestamptz not null default now()
);

create index job_alerts_profile_id_idx on public.job_alerts (profile_id);

create trigger before_job_interviews_update
  before update on public.job_interviews
  for each row execute function public.set_updated_at();

create trigger before_staffing_requests_update
  before update on public.staffing_requests
  for each row execute function public.set_updated_at();
