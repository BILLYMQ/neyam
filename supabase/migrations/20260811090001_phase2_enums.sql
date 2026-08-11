-- NEYA — Phase 2 : types énumérés (moteur de services, disponibilités, missions)
-- ============================================================
-- Aucune table ni fonction Phase 1 n'est modifiée par cette migration.

create type public.availability_status as enum (
  'available',
  'unavailable'
);

create type public.worker_presence_status as enum (
  'available_now',
  'available_today',
  'scheduled_only',
  'unavailable'
);

create type public.service_request_status as enum (
  'draft',
  'submitted',
  'reviewing',
  'matched',
  'cancelled',
  'closed'
);

create type public.request_urgency as enum (
  'low',
  'normal',
  'high',
  'urgent'
);

create type public.mission_status as enum (
  'assigned',
  'accepted',
  'declined',
  'on_the_way',
  'arrived',
  'working',
  'completed',
  'cancelled',
  'disputed'
);

create type public.assignment_response as enum (
  'pending',
  'accepted',
  'declined',
  'expired'
);

create type public.notification_type as enum (
  'new_mission',
  'mission_accepted',
  'mission_declined',
  'mission_completed',
  'new_request',
  'profile_verified'
);
