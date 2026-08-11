-- NEYA — Phase 3 : nouveaux types de notification
-- ============================================================
-- Extension additive de l'enum notification_type (Phase 2). Isolée dans
-- sa propre migration/transaction : PostgreSQL interdit d'utiliser une
-- valeur d'enum ajoutée par ALTER TYPE dans la même transaction que son
-- ajout pour certaines opérations — aucune fonction de cette migration ne
-- doit donc être créée dans le même fichier.

alter type public.notification_type add value if not exists 'quote_available';
alter type public.notification_type add value if not exists 'quote_accepted';
alter type public.notification_type add value if not exists 'payment_confirmed';
alter type public.notification_type add value if not exists 'mission_paid';
alter type public.notification_type add value if not exists 'earning_available';
alter type public.notification_type add value if not exists 'payout_completed';
alter type public.notification_type add value if not exists 'new_review';
alter type public.notification_type add value if not exists 'dispute_opened';
alter type public.notification_type add value if not exists 'dispute_resolved';
