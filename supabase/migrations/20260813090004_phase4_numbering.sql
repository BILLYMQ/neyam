-- NEYA — Phase 4 : numérotation et tokens de vérification
-- ============================================================
-- Numérotation : séquences PostgreSQL (jamais COUNT(*) + 1), comme en
-- Phase 3. Tokens : générés avec pgcrypto (`extensions.gen_random_bytes`),
-- imprévisibles, sans donnée personnelle, jamais l'ID SQL de la ligne.

create sequence public.certificate_number_seq;
create sequence public.badge_number_seq;
create sequence public.uniform_order_number_seq;

create or replace function public.next_certificate_number()
returns text
language sql
security definer
set search_path = public
as $$
  select 'CERT-NEYA-' || to_char(now(), 'YYYY') || '-' || lpad(nextval('public.certificate_number_seq')::text, 6, '0');
$$;

create or replace function public.next_badge_number()
returns text
language sql
security definer
set search_path = public
as $$
  select 'NEYA-' || to_char(now(), 'YYYY') || '-' || lpad(nextval('public.badge_number_seq')::text, 6, '0');
$$;

create or replace function public.next_uniform_order_number()
returns text
language sql
security definer
set search_path = public
as $$
  select 'UNI-' || to_char(now(), 'YYYY') || '-' || lpad(nextval('public.uniform_order_number_seq')::text, 6, '0');
$$;

-- generate_verification_token() ---------------------------------------------------
-- 32 octets aléatoires cryptographiquement sûrs, encodés en hexadécimal
-- (64 caractères) : non prédictible, ne contient aucune donnée personnelle.
create or replace function public.generate_verification_token()
returns text
language sql
security definer
set search_path = public
as $$
  select encode(extensions.gen_random_bytes(32), 'hex');
$$;

-- Uniquement des helpers internes, appelés depuis les fonctions
-- transactionnelles ci-après — jamais exposés directement.
revoke execute on function public.next_certificate_number() from public, anon, authenticated;
revoke execute on function public.next_badge_number() from public, anon, authenticated;
revoke execute on function public.next_uniform_order_number() from public, anon, authenticated;
revoke execute on function public.generate_verification_token() from public, anon, authenticated;
