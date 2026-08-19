-- NEYAM — Phase 6.5 : recherche de profil par e-mail (invitation entreprise)
-- ============================================================
-- add_company_member() prend un profile_id, mais l'UI ne connaît que
-- l'e-mail de la personne à inviter. Pas de policy RLS générale permettant
-- de parcourir profiles par e-mail (vie privée) : on expose donc une
-- fonction SECURITY DEFINER minimale, réservée aux authentifiés, qui ne
-- renvoie que id/first_name/last_name (jamais téléphone, adresse, etc.) et
-- uniquement pour un compte actif.

create or replace function public.find_profile_id_by_email(p_email text)
returns table (id uuid, first_name text, last_name text)
language sql
security definer
set search_path = public
stable
as $$
  select p.id, p.first_name, p.last_name
  from public.profiles p
  where lower(p.email) = lower(trim(p_email)) and p.account_status = 'active'
  limit 1;
$$;

revoke all on function public.find_profile_id_by_email(text) from public, anon;
grant execute on function public.find_profile_id_by_email(text) to authenticated;
