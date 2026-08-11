-- NEYA — Phase 3 : types énumérés (tarification, paiements, revenus, avis, litiges)
-- ============================================================
-- Aucune table ni fonction Phase 1/2 n'est modifiée par cette migration.

create type public.pricing_type as enum (
  'fixed',
  'hourly',
  'quote',
  'negotiated'
);

-- Statut financier global de la mission (distinct du statut de la
-- table `payments`, nommé `payment_status` — voir plus bas).
create type public.mission_payment_status as enum (
  'unpaid',
  'partial',
  'paid',
  'refunded'
);

create type public.quote_status as enum (
  'draft',
  'sent',
  'accepted',
  'rejected',
  'expired',
  'cancelled'
);

create type public.payment_method as enum (
  'cash',
  'orange_money',
  'mtn_momo',
  'bank_transfer',
  'card',
  'other'
);

create type public.payment_status as enum (
  'pending',
  'processing',
  'paid',
  'failed',
  'refunded',
  'cancelled'
);

create type public.earning_status as enum (
  'pending',
  'available',
  'paid',
  'held',
  'cancelled'
);

create type public.payout_status as enum (
  'pending',
  'processing',
  'paid',
  'failed',
  'cancelled'
);

create type public.invoice_status as enum (
  'draft',
  'issued',
  'paid',
  'cancelled'
);

create type public.dispute_status as enum (
  'open',
  'reviewing',
  'resolved',
  'rejected',
  'cancelled'
);

create type public.dispute_category as enum (
  'payment',
  'theft',
  'damage',
  'behavior',
  'service_quality',
  'no_show',
  'safety',
  'other'
);

create type public.dispute_priority as enum (
  'low',
  'normal',
  'high',
  'urgent'
);

create type public.evidence_type as enum (
  'photo',
  'document',
  'other'
);

create type public.commission_type as enum (
  'percentage',
  'fixed'
);
