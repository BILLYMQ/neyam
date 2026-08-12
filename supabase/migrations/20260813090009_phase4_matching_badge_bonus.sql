-- NEYA — Phase 4 : bonus badge/certification dans le matching + profil public
-- ============================================================
-- Bonus modéré (jamais d'exclusion automatique) : un badge actif ou une
-- certification pertinente pour la catégorie/compétence recherchée ajoute
-- quelques points au score, sans jamais dominer les critères existants
-- (pertinence des compétences, disponibilité, distance, note). Un
-- professionnel non certifié reste visible et classable normalement.
-- Changement de colonnes de retour : DROP + CREATE pour les deux fonctions.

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
  review_count integer,
  has_active_badge boolean,
  badge_number text,
  certifications text[]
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
    rs.review_count,
    exists (select 1 from public.worker_badges b where b.worker_id = w.id and b.status = 'active'),
    (select b.badge_number from public.worker_badges b where b.worker_id = w.id and b.status = 'active'),
    (
      select coalesce(array_agg(c.title order by wc.issued_at desc), array[]::text[])
      from public.worker_certifications wc
      join public.certifications c on c.id = wc.certification_id
      where wc.worker_id = w.id and wc.status = 'active'
    )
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

drop function if exists public.search_workers(
  uuid, uuid, uuid, text, text, numeric, numeric, boolean, boolean, text, int, int
);

create function public.search_workers(
  p_request_id uuid default null,
  p_category_id uuid default null,
  p_skill_id uuid default null,
  p_city text default null,
  p_district text default null,
  p_lat numeric default null,
  p_lng numeric default null,
  p_verified_only boolean default true,
  p_available_only boolean default false,
  p_sort text default 'pertinence',
  p_limit int default 20,
  p_offset int default 0
)
returns table (
  worker_id uuid,
  profile_id uuid,
  first_name text,
  last_name text,
  professional_title text,
  city text,
  district text,
  years_experience integer,
  verification_status public.worker_verification_status,
  presence_status public.worker_presence_status,
  primary_skill_name text,
  distance_km numeric,
  avg_rating numeric,
  review_count integer,
  has_active_badge boolean,
  has_matching_certification boolean,
  score numeric,
  created_at timestamptz,
  total_count bigint
)
language plpgsql
security definer
set search_path = public
stable
as $$
declare
  v_category_id uuid := p_category_id;
  v_city text := p_city;
  v_district text := p_district;
  v_lat numeric := p_lat;
  v_lng numeric := p_lng;
  v_verified_only boolean := p_verified_only;
begin
  if not public.is_admin() then
    v_verified_only := true;
  end if;

  if p_request_id is not null then
    select
      coalesce(v_category_id, sr.category_id),
      coalesce(v_city, sr.city),
      coalesce(v_district, sr.district),
      coalesce(v_lat, sr.latitude),
      coalesce(v_lng, sr.longitude)
    into v_category_id, v_city, v_district, v_lat, v_lng
    from public.service_requests sr
    where sr.id = p_request_id;
  end if;

  return query
  with base as (
    select
      w.id as worker_id,
      w.profile_id,
      p.first_name,
      p.last_name,
      w.professional_title,
      coalesce(wl.city, p.city) as city,
      coalesce(wl.district, p.district) as district,
      w.years_experience,
      w.verification_status,
      coalesce(wp.status, 'unavailable'::public.worker_presence_status) as presence_status,
      w.created_at,
      wl.latitude,
      wl.longitude,
      wl.travel_radius_km,
      rs.avg_rating,
      rs.review_count,
      rs.bayesian_score,
      exists (
        select 1 from public.worker_badges b where b.worker_id = w.id and b.status = 'active'
      ) as has_active_badge,
      exists (
        select 1 from public.worker_certifications wc
        join public.certifications c on c.id = wc.certification_id
        join public.skills s4 on s4.id = c.skill_id
        where wc.worker_id = w.id and wc.status = 'active'
          and (
            (p_skill_id is not null and s4.id = p_skill_id)
            or (v_category_id is not null and s4.category_id = v_category_id)
          )
      ) as has_matching_certification,
      (
        select s.name from public.worker_skills ws
        join public.skills s on s.id = ws.skill_id
        where ws.worker_id = w.id and ws.is_primary
        limit 1
      ) as primary_skill_name,
      exists (
        select 1 from public.worker_skills ws
        where ws.worker_id = w.id
          and (p_skill_id is null or ws.skill_id = p_skill_id)
          and (
            v_category_id is null
            or ws.skill_id in (select id from public.skills where category_id = v_category_id)
          )
      ) as skill_match,
      exists (
        select 1 from public.worker_skills ws
        join public.skills s2 on s2.id = ws.skill_id
        where ws.worker_id = w.id and ws.is_primary
          and (v_category_id is null or s2.category_id = v_category_id)
      ) as primary_skill_match
    from public.workers w
    join public.profiles p on p.id = w.profile_id
    left join public.worker_presence wp on wp.worker_id = w.id
    left join public.worker_locations wl on wl.worker_id = w.id
    cross join lateral public.worker_rating_stats(w.id) rs
    where p.account_status = 'active'
      and (not v_verified_only or w.verification_status = 'verified')
      and (v_city is null or coalesce(wl.city, p.city) ilike v_city)
      and (
        p_skill_id is null
        or exists (select 1 from public.worker_skills ws where ws.worker_id = w.id and ws.skill_id = p_skill_id)
      )
      and (
        v_category_id is null
        or exists (
          select 1 from public.worker_skills ws
          join public.skills s3 on s3.id = ws.skill_id
          where ws.worker_id = w.id and s3.category_id = v_category_id
        )
      )
      and (
        not p_available_only
        or coalesce(wp.status, 'unavailable') in ('available_now', 'available_today')
      )
  ),
  scored as (
    select
      base.*,
      case
        when v_lat is not null and v_lng is not null and base.latitude is not null and base.longitude is not null
        then (6371 * acos(least(1, greatest(-1,
          cos(radians(v_lat)) * cos(radians(base.latitude)) * cos(radians(base.longitude) - radians(v_lng))
          + sin(radians(v_lat)) * sin(radians(base.latitude))
        ))))::numeric
        else null
      end as distance_km,
      (
        (case when base.primary_skill_match then 30 when base.skill_match then 15 else 0 end)
        + (case when v_city is not null and base.city ilike v_city then 20 else 0 end)
        + (case when v_district is not null and base.district ilike v_district then 10 else 0 end)
        + (case base.presence_status
            when 'available_now' then 20
            when 'available_today' then 10
            when 'scheduled_only' then 3
            else 0
          end)
        + least(coalesce(base.years_experience, 0), 10)
        + (case when base.verification_status = 'verified' then 10 else 0 end)
        -- Note bayésienne : neutre (4.0) pour un profil sans avis, ne
        -- domine jamais les autres critères (poids modéré x4).
        + (coalesce(base.bayesian_score, 4.0) * 4)
        -- Bonus modéré badge/certification (Phase 4) : jamais exclusif,
        -- ne domine jamais la pertinence des compétences ou la disponibilité.
        + (case when base.has_active_badge then 5 else 0 end)
        + (case when base.has_matching_certification then 5 else 0 end)
      )::numeric as base_score
    from base
  ),
  final as (
    select
      scored.*,
      (scored.base_score + (case when scored.distance_km is not null then greatest(0, 20 - scored.distance_km) else 0 end))::numeric as score
    from scored
    where scored.distance_km is null or scored.travel_radius_km is null or scored.distance_km <= scored.travel_radius_km
  )
  select
    final.worker_id, final.profile_id, final.first_name, final.last_name, final.professional_title,
    final.city, final.district, final.years_experience, final.verification_status,
    final.presence_status, final.primary_skill_name, final.distance_km,
    final.avg_rating, final.review_count,
    final.has_active_badge, final.has_matching_certification,
    final.score, final.created_at,
    count(*) over () as total_count
  from final
  order by
    case when p_sort = 'distance' then final.distance_km end asc nulls last,
    case when p_sort = 'experience' then final.years_experience end desc nulls last,
    case when p_sort = 'anciennete' then final.created_at end asc nulls last,
    case when p_sort = 'note' then final.bayesian_score end desc nulls last,
    final.score desc,
    final.created_at asc
  limit p_limit offset p_offset;
end;
$$;

revoke all on function public.search_workers(
  uuid, uuid, uuid, text, text, numeric, numeric, boolean, boolean, text, int, int
) from public, anon, authenticated;
grant execute on function public.search_workers(
  uuid, uuid, uuid, text, text, numeric, numeric, boolean, boolean, text, int, int
) to authenticated;
