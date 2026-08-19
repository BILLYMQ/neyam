-- NEYAM — Phase 6.5 : numérotation des candidatures
-- ============================================================
create sequence public.application_number_seq;

create or replace function public.next_application_number()
returns text
language sql
security definer
set search_path = public
as $$
  select 'APP-' || to_char(now(), 'YYYY') || '-' || lpad(nextval('public.application_number_seq')::text, 6, '0');
$$;

revoke all on function public.next_application_number() from public, anon, authenticated;
