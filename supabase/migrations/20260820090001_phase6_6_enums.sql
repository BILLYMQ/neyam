-- NEYAM — Phase 6.6 : enums
-- ============================================================

create type public.job_conversation_related_type as enum (
  'job_application', 'job_invitation', 'job_interview', 'job_offer', 'staffing_request'
);

create type public.company_invitation_status as enum ('pending', 'accepted', 'declined', 'expired', 'revoked');

create type public.job_rejection_reason as enum (
  'experience', 'skill', 'availability', 'salary', 'position_filled', 'other'
);

create type public.candidate_document_report_status as enum ('open', 'reviewing', 'resolved', 'dismissed');

create type public.job_alert_delivery_channel as enum ('notification', 'email');
create type public.job_alert_delivery_status as enum ('sent', 'failed');

alter type public.notification_type add value if not exists 'job_message_received';
alter type public.notification_type add value if not exists 'recruiter_message_received';
alter type public.notification_type add value if not exists 'candidate_message_received';
alter type public.notification_type add value if not exists 'job_alert_match';
alter type public.notification_type add value if not exists 'company_invitation_received';
