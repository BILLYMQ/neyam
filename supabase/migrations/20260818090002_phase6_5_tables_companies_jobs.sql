-- NEYAM — Phase 6.5 : entreprises et offres d'emploi
-- ============================================================
-- Aucun nouveau rôle global n'est ajouté à `profiles`. L'appartenance à une
-- entreprise est modélisée uniquement via `company_members` : un même
-- profil (worker ou client) peut appartenir à une ou plusieurs entreprises
-- sans que son rôle NEYAM ne change — zéro risque pour les phases 1 à 5.

create table public.companies (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  industry text,
  registration_number text,
  city text,
  district text,
  address text,
  phone text,
  email text,
  website text,
  logo_path text,
  verification_status public.company_verification_status not null default 'pending',
  account_status public.account_status not null default 'active',
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index companies_verification_status_idx on public.companies (verification_status);

create table public.company_members (
  company_id uuid not null references public.companies (id) on delete cascade,
  profile_id uuid not null references public.profiles (id) on delete cascade,
  role public.company_member_role not null default 'viewer',
  status public.company_member_status not null default 'active',
  created_at timestamptz not null default now(),
  primary key (company_id, profile_id)
);

create index company_members_profile_id_idx on public.company_members (profile_id);

-- job_posts ----------------------------------------------------
create table public.job_posts (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies (id) on delete cascade,
  created_by uuid references public.profiles (id) on delete set null,
  category_id uuid references public.service_categories (id) on delete set null,
  title text not null,
  slug text not null unique,
  description text not null,
  responsibilities text,
  employment_type public.employment_type not null,
  workplace_type public.workplace_type not null default 'onsite',
  city text,
  district text,
  latitude numeric,
  longitude numeric,
  salary_min integer,
  salary_max integer,
  salary_period public.salary_period not null default 'monthly',
  currency text not null default 'XAF',
  positions_available integer not null default 1 check (positions_available > 0),
  positions_filled integer not null default 0 check (positions_filled >= 0),
  experience_years_min integer,
  education_level text,
  application_deadline date,
  expected_start_date date,
  status public.job_post_status not null default 'draft',
  published_at timestamptz,
  closed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index job_posts_company_id_idx on public.job_posts (company_id);
create index job_posts_status_idx on public.job_posts (status);
create index job_posts_category_id_idx on public.job_posts (category_id);
create index job_posts_city_idx on public.job_posts (city);

create table public.job_post_skills (
  job_post_id uuid not null references public.job_posts (id) on delete cascade,
  skill_id uuid not null references public.skills (id) on delete cascade,
  required boolean not null default true,
  importance smallint not null default 2 check (importance between 1 and 3),
  minimum_years integer,
  primary key (job_post_id, skill_id)
);

-- job_post_favorites — « Enregistrer cette offre » côté candidat ----------
create table public.job_post_favorites (
  profile_id uuid not null references public.profiles (id) on delete cascade,
  job_post_id uuid not null references public.job_posts (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (profile_id, job_post_id)
);

create trigger before_companies_update
  before update on public.companies
  for each row execute function public.set_updated_at();

create trigger before_job_posts_update
  before update on public.job_posts
  for each row execute function public.set_updated_at();
