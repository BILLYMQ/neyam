-- NEYA — Phase 3 : numérotation lisible et sûre en concurrence
-- ============================================================
-- Basée sur des séquences PostgreSQL (jamais COUNT(*) + 1, qui n'est pas
-- sûr en cas d'écritures concurrentes). nextval() est atomique.

create sequence public.quote_number_seq;
create sequence public.payment_number_seq;
create sequence public.invoice_number_seq;
create sequence public.payout_number_seq;

create or replace function public.next_quote_number()
returns text
language sql
security definer
set search_path = public
as $$
  select 'DEV-' || to_char(now(), 'YYYY') || '-' || lpad(nextval('public.quote_number_seq')::text, 6, '0');
$$;

create or replace function public.next_payment_number()
returns text
language sql
security definer
set search_path = public
as $$
  select 'PAY-' || to_char(now(), 'YYYY') || '-' || lpad(nextval('public.payment_number_seq')::text, 6, '0');
$$;

create or replace function public.next_invoice_number()
returns text
language sql
security definer
set search_path = public
as $$
  select 'INV-' || to_char(now(), 'YYYY') || '-' || lpad(nextval('public.invoice_number_seq')::text, 6, '0');
$$;

create or replace function public.next_payout_number()
returns text
language sql
security definer
set search_path = public
as $$
  select 'PYT-' || to_char(now(), 'YYYY') || '-' || lpad(nextval('public.payout_number_seq')::text, 6, '0');
$$;

-- Uniquement des helpers internes, appelés depuis les fonctions
-- transactionnelles ci-après — jamais exposés directement.
revoke execute on function public.next_quote_number() from public, anon, authenticated;
revoke execute on function public.next_payment_number() from public, anon, authenticated;
revoke execute on function public.next_invoice_number() from public, anon, authenticated;
revoke execute on function public.next_payout_number() from public, anon, authenticated;
