-- NEYAM — Phase 6.5 : édition des champs d'une offre (hors statut)
-- ============================================================
-- Cohérent avec le reste du projet : les fonctions SECURITY DEFINER sont
-- l'unique voie de mutation, y compris pour les champs non sensibles —
-- aucune policy RLS d'UPDATE directe n'est créée sur job_posts.

create or replace function public.update_job_post_details(
  p_job_post_id uuid,
  p_title text default null,
  p_description text default null,
  p_responsibilities text default null,
  p_category_id uuid default null,
  p_city text default null,
  p_district text default null,
  p_latitude numeric default null,
  p_longitude numeric default null,
  p_salary_min integer default null,
  p_salary_max integer default null,
  p_salary_period public.salary_period default null,
  p_positions_available integer default null,
  p_experience_years_min integer default null,
  p_education_level text default null,
  p_application_deadline date default null,
  p_expected_start_date date default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_company_id uuid;
  v_status public.job_post_status;
begin
  select company_id, status into v_company_id, v_status from public.job_posts where id = p_job_post_id;
  if v_company_id is null then
    raise exception 'Offre introuvable.';
  end if;
  if not public.is_company_member(v_company_id, array['owner', 'recruiter', 'manager']::public.company_member_role[]) then
    raise exception 'Action non autorisée.';
  end if;
  if v_status not in ('draft', 'pending_review', 'rejected', 'paused') then
    raise exception 'Cette offre ne peut plus être modifiée directement.';
  end if;

  update public.job_posts set
    title = coalesce(p_title, title),
    description = coalesce(p_description, description),
    responsibilities = coalesce(p_responsibilities, responsibilities),
    category_id = coalesce(p_category_id, category_id),
    city = coalesce(p_city, city),
    district = coalesce(p_district, district),
    latitude = coalesce(p_latitude, latitude),
    longitude = coalesce(p_longitude, longitude),
    salary_min = coalesce(p_salary_min, salary_min),
    salary_max = coalesce(p_salary_max, salary_max),
    salary_period = coalesce(p_salary_period, salary_period),
    positions_available = coalesce(p_positions_available, positions_available),
    experience_years_min = coalesce(p_experience_years_min, experience_years_min),
    education_level = coalesce(p_education_level, education_level),
    application_deadline = coalesce(p_application_deadline, application_deadline),
    expected_start_date = coalesce(p_expected_start_date, expected_start_date)
  where id = p_job_post_id;
end;
$$;

revoke all on function public.update_job_post_details(
  uuid, text, text, text, uuid, text, text, numeric, numeric, integer, integer,
  public.salary_period, integer, integer, text, date, date
) from public, anon, authenticated;
grant execute on function public.update_job_post_details(
  uuid, text, text, text, uuid, text, text, numeric, numeric, integer, integer,
  public.salary_period, integer, integer, text, date, date
) to authenticated;
