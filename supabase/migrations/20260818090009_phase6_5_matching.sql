-- NEYAM — Phase 6.5 : moteur de matching emploi
-- ============================================================
-- Moteur distinct du matching mission (search_workers) : critères et
-- pondérations différents (contrat, salaire, disponibilité à l'emploi).
-- Score toujours explicable : chaque critère est renvoyé comme colonne
-- booléenne/numérique séparée (jamais une boîte noire), même convention que
-- has_active_badge/has_matching_certification dans search_workers().

create or replace function public.search_job_candidates(
  p_category_id uuid default null,
  p_skill_id uuid default null,
  p_city text default null,
  p_min_experience integer default null,
  p_certified_only boolean default false,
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
  presence_status public.worker_presence_status,
  primary_skill_name text,
  avg_rating numeric,
  review_count integer,
  has_active_badge boolean,
  has_matching_certification boolean,
  matches_skill boolean,
  matches_city boolean,
  meets_experience boolean,
  actively_looking boolean,
  score numeric,
  total_count bigint
)
language plpgsql
security definer
set search_path = public
stable
as $$
begin
  if not (
    public.is_admin()
    or exists (select 1 from public.company_members cm where cm.profile_id = auth.uid() and cm.status = 'active')
  ) then
    raise exception 'Action réservée aux entreprises et administrateurs.';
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
      coalesce(wp.status, 'unavailable'::public.worker_presence_status) as presence_status,
      jp.actively_looking,
      rs.avg_rating,
      rs.review_count,
      exists (select 1 from public.worker_badges b where b.worker_id = w.id and b.status = 'active') as has_active_badge,
      exists (
        select 1 from public.worker_certifications wc
        join public.certifications c on c.id = wc.certification_id
        join public.skills s4 on s4.id = c.skill_id
        where wc.worker_id = w.id and wc.status = 'active'
          and (
            (p_skill_id is not null and s4.id = p_skill_id)
            or (p_category_id is not null and s4.category_id = p_category_id)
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
          and (p_category_id is null or ws.skill_id in (select id from public.skills where category_id = p_category_id))
      ) as matches_skill,
      (p_city is null or coalesce(wl.city, p.city) ilike p_city) as matches_city,
      (p_min_experience is null or coalesce(w.years_experience, 0) >= p_min_experience) as meets_experience
    from public.workers w
    join public.profiles p on p.id = w.profile_id
    join public.job_preferences jp on jp.worker_id = w.id
    left join public.worker_presence wp on wp.worker_id = w.id
    left join public.worker_locations wl on wl.worker_id = w.id
    cross join lateral public.worker_rating_stats(w.id) rs
    where p.account_status = 'active'
      and w.verification_status = 'verified'
      and jp.profile_visible_to_recruiters = true
      and (p_city is null or coalesce(wl.city, p.city) ilike p_city)
      and (
        p_skill_id is null
        or exists (select 1 from public.worker_skills ws where ws.worker_id = w.id and ws.skill_id = p_skill_id)
      )
      and (
        p_category_id is null
        or exists (
          select 1 from public.worker_skills ws
          join public.skills s3 on s3.id = ws.skill_id
          where ws.worker_id = w.id and s3.category_id = p_category_id
        )
      )
      and (p_min_experience is null or coalesce(w.years_experience, 0) >= p_min_experience)
      and (not p_certified_only or exists (
        select 1 from public.worker_certifications wc where wc.worker_id = w.id and wc.status = 'active'
      ))
      and (not p_available_only or coalesce(wp.status, 'unavailable') in ('available_now', 'available_today'))
  ),
  scored as (
    select
      base.*,
      (
        (case when base.matches_skill then 30 else 0 end)
        + (case when base.matches_city then 20 else 0 end)
        + (case when base.actively_looking then 15 else 0 end)
        + (case base.presence_status when 'available_now' then 10 when 'available_today' then 5 else 0 end)
        + least(coalesce(base.years_experience, 0), 10)
        + (coalesce(base.avg_rating, 4.0) * 4)
        + (case when base.has_active_badge then 5 else 0 end)
        + (case when base.has_matching_certification then 5 else 0 end)
      )::numeric as score
    from base
  )
  select
    scored.worker_id, scored.profile_id, scored.first_name, scored.last_name, scored.professional_title,
    scored.city, scored.district, scored.years_experience, scored.presence_status, scored.primary_skill_name,
    scored.avg_rating, scored.review_count, scored.has_active_badge, scored.has_matching_certification,
    scored.matches_skill, scored.matches_city, scored.meets_experience, scored.actively_looking,
    scored.score, count(*) over () as total_count
  from scored
  order by
    case when p_sort = 'experience' then scored.years_experience end desc nulls last,
    case when p_sort = 'note' then scored.avg_rating end desc nulls last,
    scored.score desc
  limit p_limit offset p_offset;
end;
$$;

revoke all on function public.search_job_candidates(
  uuid, uuid, text, integer, boolean, boolean, text, int, int
) from public, anon, authenticated;
grant execute on function public.search_job_candidates(
  uuid, uuid, text, integer, boolean, boolean, text, int, int
) to authenticated;

-- match_jobs_for_worker() — recommandations d'offres pour un candidat -----
create or replace function public.match_jobs_for_worker(
  p_worker_id uuid default null,
  p_limit int default 20,
  p_offset int default 0
)
returns table (
  job_post_id uuid,
  title text,
  company_name text,
  city text,
  employment_type public.employment_type,
  salary_min integer,
  salary_max integer,
  matches_skill boolean,
  matches_city boolean,
  score numeric,
  total_count bigint
)
language plpgsql
security definer
set search_path = public
stable
as $$
declare
  v_worker_id uuid := coalesce(p_worker_id, public.current_worker_id());
begin
  if v_worker_id is null then
    raise exception 'Profil travailleur introuvable.';
  end if;
  -- coalesce(..., true) : si l'appelant n'a pas de profil worker
  -- (current_worker_id() = NULL), la comparaison vaut NULL et non FALSE —
  -- sans ce filet, `if NULL then` est traité comme FALSE par PL/pgSQL et
  -- l'exception ne serait jamais levée (contournement d'autorisation, même
  -- classe de bug corrigée en Phase 5 sur get_mission_location()).
  if not public.is_admin() and coalesce(v_worker_id <> public.current_worker_id(), true) then
    raise exception 'Action non autorisée.';
  end if;

  return query
  with worker_ctx as (
    select coalesce(wl.city, p.city) as city
    from public.workers w
    join public.profiles p on p.id = w.profile_id
    left join public.worker_locations wl on wl.worker_id = w.id
    where w.id = v_worker_id
  ),
  base as (
    select
      jpo.id as job_post_id,
      jpo.title,
      c.name as company_name,
      jpo.city,
      jpo.employment_type,
      jpo.salary_min,
      jpo.salary_max,
      exists (
        select 1 from public.job_post_skills jps
        join public.worker_skills ws on ws.skill_id = jps.skill_id
        where jps.job_post_id = jpo.id and ws.worker_id = v_worker_id
      ) as matches_skill,
      (jpo.city is not null and jpo.city ilike (select city from worker_ctx)) as matches_city
    from public.job_posts jpo
    join public.companies c on c.id = jpo.company_id
    where jpo.status = 'published'
      and (jpo.application_deadline is null or jpo.application_deadline >= current_date)
  ),
  scored as (
    select base.*,
      (
        (case when base.matches_skill then 40 else 0 end)
        + (case when base.matches_city then 25 else 0 end)
      )::numeric as score
    from base
  )
  select scored.*, count(*) over () as total_count
  from scored
  order by scored.score desc, scored.job_post_id
  limit p_limit offset p_offset;
end;
$$;

revoke all on function public.match_jobs_for_worker(uuid, int, int) from public, anon, authenticated;
grant execute on function public.match_jobs_for_worker(uuid, int, int) to authenticated;
