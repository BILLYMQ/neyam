-- CORRECTIF FONCTIONNEL — trouvé lors de la validation live Phase 2
-- ============================================================
-- search_workers() traitait le quartier (district) comme un FILTRE STRICT
-- dans la CTE `base`, au même titre que la ville. Pour la recherche
-- cliente explicite c'est acceptable, mais pour le matching automatique
-- déclenché depuis une demande (p_request_id), le quartier est
-- auto-dérivé de la demande et de nombreux workers n'ont pas renseigné ce
-- champ optionnel — un seul quartier manquant côté worker faisait
-- disparaître TOUS les candidats, y compris ceux parfaitement compatibles
-- par ailleurs (catégorie, ville, disponibilité...). Reproduit et
-- confirmé en conditions réelles : un worker vérifié, en Douala, avec la
-- compétence exacte, obtenait 0 résultat dès que la demande précisait un
-- quartier.
--
-- Le quartier reste un facteur de score (bonus +10 déjà présent dans la
-- CTE `scored`) mais n'est plus un filtre éliminatoire — cohérent avec
-- l'exigence du brief : « Le système doit fonctionner même sans
-- coordonnées GPS », qui implique un comportement tolérant aux données
-- de localisation partielles en général.

create or replace function public.search_workers(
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
    where p.account_status = 'active'
      and (not v_verified_only or w.verification_status = 'verified')
      and (v_city is null or coalesce(wl.city, p.city) ilike v_city)
      -- Le quartier n'est volontairement PAS un filtre éliminatoire ici :
      -- voir le commentaire d'en-tête de cette migration.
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
      (case
        when v_lat is not null and v_lng is not null and base.latitude is not null and base.longitude is not null
        then 6371 * acos(least(1, greatest(-1,
          cos(radians(v_lat)) * cos(radians(base.latitude)) * cos(radians(base.longitude) - radians(v_lng))
          + sin(radians(v_lat)) * sin(radians(base.latitude))
        )))
        else null
      end)::numeric as distance_km,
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
    final.presence_status, final.primary_skill_name, final.distance_km, final.score, final.created_at,
    count(*) over () as total_count
  from final
  order by
    case when p_sort = 'distance' then final.distance_km end asc nulls last,
    case when p_sort = 'experience' then final.years_experience end desc nulls last,
    case when p_sort = 'anciennete' then final.created_at end asc nulls last,
    final.score desc,
    final.created_at asc
  limit p_limit offset p_offset;
end;
$$;

revoke execute on function public.search_workers(
  uuid, uuid, uuid, text, text, numeric, numeric, boolean, boolean, text, int, int
) from public, anon;
grant execute on function public.search_workers(
  uuid, uuid, uuid, text, text, numeric, numeric, boolean, boolean, text, int, int
) to authenticated;
