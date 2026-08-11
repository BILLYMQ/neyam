-- NEYA — Phase 1 : tables principales
-- ============================================================

-- profiles ----------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role public.user_role not null default 'client',
  first_name text not null default '',
  last_name text not null default '',
  phone text,
  email text not null,
  city text,
  district text,
  profile_photo_url text,
  account_status public.account_status not null default 'pending',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.profiles is 'Profil de base pour tout utilisateur NEYA (worker, client, admin...).';

-- service_categories --------------------------------------------
create table public.service_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  icon text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- skills ----------------------------------------------------
create table public.skills (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.service_categories (id) on delete set null,
  name text not null,
  slug text not null unique,
  description text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- workers ----------------------------------------------------
create table public.workers (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null unique references public.profiles (id) on delete cascade,
  date_of_birth date,
  professional_title text,
  bio text,
  years_experience integer,
  can_travel boolean not null default false,
  verification_status public.worker_verification_status not null default 'not_submitted',
  onboarding_status public.worker_onboarding_status not null default 'not_started',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint workers_years_experience_check check (
    years_experience is null or years_experience between 0 and 80
  )
);

comment on table public.workers is 'Informations professionnelles complémentaires pour les comptes worker.';

-- worker_skills ----------------------------------------------------
create table public.worker_skills (
  id uuid primary key default gen_random_uuid(),
  worker_id uuid not null references public.workers (id) on delete cascade,
  skill_id uuid not null references public.skills (id) on delete cascade,
  experience_level public.skill_level not null default 'beginner',
  years_experience integer,
  is_primary boolean not null default false,
  created_at timestamptz not null default now(),
  constraint worker_skills_worker_skill_unique unique (worker_id, skill_id),
  constraint worker_skills_years_experience_check check (
    years_experience is null or years_experience between 0 and 80
  )
);

-- Un seul worker_skill peut être marqué comme compétence principale
-- par travailleur — garanti au niveau base de données.
create unique index worker_skills_one_primary_idx
  on public.worker_skills (worker_id)
  where is_primary;

-- worker_documents ----------------------------------------------------
create table public.worker_documents (
  id uuid primary key default gen_random_uuid(),
  worker_id uuid not null references public.workers (id) on delete cascade,
  document_type public.worker_document_type not null,
  storage_path text not null,
  status public.worker_document_status not null default 'pending',
  uploaded_at timestamptz not null default now(),
  verified_at timestamptz,
  verified_by uuid references public.profiles (id) on delete set null,
  rejection_reason text
);

comment on table public.worker_documents is 'Métadonnées des documents privés (CNI, CV...). Fichiers stockés dans le bucket privé worker-documents, jamais accessibles via URL publique.';

-- audit_logs ----------------------------------------------------
create table public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_profile_id uuid references public.profiles (id) on delete set null,
  action text not null,
  entity_type text not null,
  entity_id uuid,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

comment on table public.audit_logs is 'Trace des actions administratives sensibles (validation, refus, suspension...).';

-- Index utiles ----------------------------------------------------
create index profiles_role_idx on public.profiles (role);
create index profiles_account_status_idx on public.profiles (account_status);
create index workers_verification_status_idx on public.workers (verification_status);
create index worker_skills_worker_id_idx on public.worker_skills (worker_id);
create index worker_skills_skill_id_idx on public.worker_skills (skill_id);
create index skills_category_id_idx on public.skills (category_id);
create index worker_documents_worker_id_idx on public.worker_documents (worker_id);
create index audit_logs_entity_idx on public.audit_logs (entity_type, entity_id);
