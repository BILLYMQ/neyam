-- NEYAM — Phase 5 : types énumérés (messagerie, localisation, paramètres)
-- ============================================================

create type public.location_share_status as enum (
  'active',
  'stopped',
  'expired'
);

alter type public.notification_type add value if not exists 'message_received';
