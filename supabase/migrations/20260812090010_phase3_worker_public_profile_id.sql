-- NEYA — Phase 3 : ajout de profile_id au profil public professionnel
-- ============================================================
-- Nécessaire pour que la page profil public puisse retrouver les avis
-- (reviews.reviewed_profile_id) sans donner d'accès direct à la table
-- `workers` (RLS restreinte aux missions communes). `profile_id` n'est pas
-- une donnée sensible : elle est déjà lisible par tout utilisateur
-- authentifié via `reviews` (policy `reviews_select_authenticated`, lecture
-- ouverte à `true`). Changement de colonnes de retour : DROP + CREATE.

drop function if exists public.get_worker_public_profile(uuid);

create function public.get_worker_public_profile(p_worker_id uuid)
returns table(
  worker_id uuid,
  profile_id uuid,
  first_name text,
  professional_title text,
  bio text,
  years_experience integer,
  city text,
  district text,
  verification_status public.worker_verification_status,
  can_travel boolean,
  missions_completed integer,
  avg_rating numeric,
  review_count integer
)
language plpgsql
security definer
set search_path = public
stable
as $$
begin
  return query
  select
    w.id,
    w.profile_id,
    p.first_name,
    w.professional_title,
    w.bio,
    w.years_experience,
    coalesce(wl.city, p.city),
    coalesce(wl.district, p.district),
    w.verification_status,
    w.can_travel,
    (select count(*)::integer from public.missions m where m.worker_id = w.id and m.status = 'completed'),
    rs.avg_rating,
    rs.review_count
  from public.workers w
  join public.profiles p on p.id = w.profile_id
  left join public.worker_locations wl on wl.worker_id = w.id
  cross join lateral public.worker_rating_stats(w.id) rs
  where w.id = p_worker_id
    and w.verification_status = 'verified'
    and p.account_status = 'active';
end;
$$;

revoke all on function public.get_worker_public_profile(uuid) from public, anon, authenticated;
grant execute on function public.get_worker_public_profile(uuid) to authenticated;
