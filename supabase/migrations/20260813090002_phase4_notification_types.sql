-- NEYA — Phase 4 : nouveaux types de notification
-- ============================================================
-- ALTER TYPE ... ADD VALUE ne peut pas être exécuté dans le même bloc de
-- transaction qu'un usage de la valeur (leçon Phase 3) : migration dédiée,
-- séparée de toute fonction qui les utiliserait.

alter type public.notification_type add value if not exists 'training_enrolled';
alter type public.notification_type add value if not exists 'training_started';
alter type public.notification_type add value if not exists 'training_completed';
alter type public.notification_type add value if not exists 'assessment_available';
alter type public.notification_type add value if not exists 'assessment_passed';
alter type public.notification_type add value if not exists 'assessment_failed';
alter type public.notification_type add value if not exists 'certification_issued';
alter type public.notification_type add value if not exists 'certification_expiring';
alter type public.notification_type add value if not exists 'badge_issued';
alter type public.notification_type add value if not exists 'badge_suspended';
alter type public.notification_type add value if not exists 'badge_expiring';
alter type public.notification_type add value if not exists 'uniform_order_ready';
