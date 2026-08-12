-- NEYA — Phase 4 : types énumérés (académie, certifications, badges, tenues)
-- ============================================================
-- Aucune table ni fonction des Phases 1/2/3 n'est modifiée par cette
-- migration. `skill_level` (Phase 1) et `payment_method`/`payment_status`
-- (Phase 3) sont réutilisés tels quels là où le domaine de valeurs est
-- identique, pour éviter toute duplication d'enum.

create type public.delivery_mode as enum (
  'in_person',
  'online',
  'hybrid'
);

create type public.enrollment_status as enum (
  'enrolled',
  'in_progress',
  'completed',
  'failed',
  'cancelled'
);

create type public.training_progress_status as enum (
  'not_started',
  'in_progress',
  'completed'
);

create type public.question_type as enum (
  'single_choice',
  'multiple_choice',
  'true_false',
  'short_answer'
);

create type public.practical_status as enum (
  'pending',
  'passed',
  'failed'
);

create type public.certification_status as enum (
  'active',
  'expired',
  'revoked'
);

create type public.badge_status as enum (
  'pending',
  'active',
  'suspended',
  'expired',
  'revoked',
  'lost'
);

create type public.physical_card_status as enum (
  'digital_only',
  'physical_requested',
  'printing',
  'ready',
  'delivered'
);

create type public.uniform_order_status as enum (
  'pending',
  'confirmed',
  'preparing',
  'ready',
  'delivered',
  'cancelled'
);
