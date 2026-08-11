-- NEYA — Phase 1 : extensions et types énumérés
-- ============================================================

create extension if not exists "pgcrypto";

-- Rôles de compte. `company`, `trainer` et `staff` sont préparés pour les
-- phases futures mais aucun tableau de bord ne leur est associé pour le
-- moment (voir README, section "Phase 2").
create type public.user_role as enum (
  'worker',
  'client',
  'admin',
  'company',
  'trainer',
  'staff'
);

create type public.account_status as enum (
  'pending',
  'active',
  'suspended',
  'rejected'
);

create type public.worker_verification_status as enum (
  'not_submitted',
  'pending',
  'verified',
  'rejected'
);

create type public.worker_onboarding_status as enum (
  'not_started',
  'in_progress',
  'submitted',
  'completed'
);

create type public.skill_level as enum (
  'beginner',
  'intermediate',
  'advanced',
  'expert'
);

create type public.worker_document_type as enum (
  'national_id',
  'passport',
  'cv',
  'certificate',
  'other'
);

create type public.worker_document_status as enum (
  'pending',
  'verified',
  'rejected'
);
