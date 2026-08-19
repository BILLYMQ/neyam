-- NEYAM — Phase 6.5 : NEYAM Emploi — types énumérés
-- ============================================================
-- Aucune valeur technique n'est traduite ici : les libellés français sont
-- gérés côté application (lib/constants.ts), comme pour toutes les phases
-- précédentes.

create type public.employment_type as enum (
  'permanent', 'fixed_term', 'temporary', 'part_time', 'internship',
  'apprenticeship', 'freelance', 'daily', 'seasonal'
);

create type public.workplace_type as enum ('onsite', 'hybrid', 'remote');

create type public.salary_period as enum ('hourly', 'daily', 'weekly', 'monthly', 'yearly');

create type public.job_post_status as enum (
  'draft', 'pending_review', 'published', 'paused', 'closed', 'filled', 'rejected', 'archived'
);

create type public.company_verification_status as enum ('pending', 'verified', 'rejected', 'suspended');

create type public.company_member_role as enum ('owner', 'recruiter', 'manager', 'viewer');

create type public.company_member_status as enum ('active', 'invited', 'removed');

create type public.job_application_status as enum (
  'draft', 'submitted', 'under_review', 'shortlisted', 'interview',
  'finalist', 'offered', 'hired', 'rejected', 'withdrawn'
);

create type public.job_application_question_type as enum (
  'text', 'textarea', 'yes_no', 'single_choice', 'multiple_choice', 'number'
);

create type public.job_invitation_status as enum ('pending', 'accepted', 'declined', 'expired');

create type public.job_interview_type as enum ('in_person', 'phone', 'video');

create type public.job_interview_status as enum (
  'proposed', 'confirmed', 'completed', 'cancelled', 'no_show', 'rescheduled'
);

create type public.job_offer_status as enum ('draft', 'sent', 'accepted', 'declined', 'expired', 'withdrawn');

create type public.staffing_request_status as enum (
  'draft', 'submitted', 'reviewing', 'sourcing', 'shortlist_ready',
  'approved', 'staffed', 'completed', 'cancelled'
);

create type public.staffing_candidate_status as enum ('proposed', 'accepted', 'declined', 'replaced');

create type public.media_consent_status as enum ('active', 'withdrawn', 'expired');

create type public.job_report_reason as enum (
  'fraud', 'misleading_salary', 'abusive_content', 'discrimination',
  'illegal_request', 'fake_employer', 'other'
);

create type public.job_report_status as enum ('open', 'reviewing', 'resolved', 'dismissed');

create type public.candidate_document_type as enum ('cv', 'cover_letter', 'diploma', 'certificate', 'reference');

-- Nouveaux types de notification (Emploi) — ajout de valeur seul dans ce
-- fichier, jamais utilisée dans la même migration (règle Postgres sur
-- ALTER TYPE ... ADD VALUE), comme en Phase 5.
alter type public.notification_type add value if not exists 'job_published';
alter type public.notification_type add value if not exists 'application_submitted';
alter type public.notification_type add value if not exists 'application_viewed';
alter type public.notification_type add value if not exists 'application_shortlisted';
alter type public.notification_type add value if not exists 'application_rejected';
alter type public.notification_type add value if not exists 'job_invitation';
alter type public.notification_type add value if not exists 'interview_proposed';
alter type public.notification_type add value if not exists 'interview_confirmed';
alter type public.notification_type add value if not exists 'job_offer_received';
alter type public.notification_type add value if not exists 'job_offer_accepted';
alter type public.notification_type add value if not exists 'hired';
alter type public.notification_type add value if not exists 'staffing_candidate_selected';
