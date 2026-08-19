-- NEYAM — Phase 6.5 : fonctions offres d'emploi
-- ============================================================

-- Nécessaire à la génération de slugs lisibles à partir de titres accentués
-- (« Réparation électrique » → « reparation-electrique-... »).
create extension if not exists unaccent;

-- guard_job_post_status() — machine à états contrôlée côté serveur --------
-- Toute autre colonne reste éditable par les membres autorisés de
-- l'entreprise via UPDATE direct (RLS) tant que l'offre n'est pas publiée ;
-- seule la colonne `status` est soumise à cette machine à états.
create or replace function public.guard_job_post_status()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.status is distinct from old.status then
    if new.status = 'rejected' and not public.is_admin() then
      raise exception 'Seul un administrateur peut rejeter une offre.';
    end if;

    if new.status = 'published' then
      if not exists (
        select 1 from public.companies c
        where c.id = old.company_id and c.verification_status = 'verified'
      ) then
        raise exception 'Seule une entreprise vérifiée peut publier une offre.';
      end if;
      if old.status not in ('draft', 'pending_review', 'paused') then
        raise exception 'Transition de statut non autorisée.';
      end if;
      new.published_at := coalesce(old.published_at, now());
    elsif new.status = 'pending_review' and old.status not in ('draft') then
      raise exception 'Transition de statut non autorisée.';
    elsif new.status = 'paused' and old.status not in ('published') then
      raise exception 'Transition de statut non autorisée.';
    elsif new.status in ('closed', 'filled') then
      if old.status not in ('published', 'paused') then
        raise exception 'Transition de statut non autorisée.';
      end if;
      new.closed_at := coalesce(old.closed_at, now());
    elsif new.status = 'archived' then
      null; -- toujours permis, état terminal
    elsif new.status = 'draft' and old.status not in ('pending_review', 'rejected') then
      raise exception 'Transition de statut non autorisée.';
    end if;
  end if;

  new.updated_at := now();
  return new;
end;
$$;

revoke all on function public.guard_job_post_status() from public, anon, authenticated;

create trigger before_job_posts_status_update
  before update on public.job_posts
  for each row execute function public.guard_job_post_status();

-- create_job_post() ---------------------------------------------------------
create or replace function public.create_job_post(
  p_company_id uuid,
  p_title text,
  p_description text,
  p_employment_type public.employment_type,
  p_workplace_type public.workplace_type default 'onsite',
  p_responsibilities text default null,
  p_category_id uuid default null,
  p_city text default null,
  p_district text default null,
  p_latitude numeric default null,
  p_longitude numeric default null,
  p_salary_min integer default null,
  p_salary_max integer default null,
  p_salary_period public.salary_period default 'monthly',
  p_currency text default 'XAF',
  p_positions_available integer default 1,
  p_experience_years_min integer default null,
  p_education_level text default null,
  p_application_deadline date default null,
  p_expected_start_date date default null
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_job_post_id uuid;
  v_base_slug text;
  v_slug text;
begin
  if not public.is_company_member(p_company_id, array['owner', 'recruiter', 'manager']::public.company_member_role[]) then
    raise exception 'Action non autorisée.';
  end if;

  v_base_slug := trim(both '-' from regexp_replace(lower(unaccent(p_title)), '[^a-z0-9]+', '-', 'g'));
  if v_base_slug = '' then
    v_base_slug := 'offre';
  end if;
  v_slug := v_base_slug || '-' || substr(md5(random()::text), 1, 6);
  while exists (select 1 from public.job_posts where slug = v_slug) loop
    v_slug := v_base_slug || '-' || substr(md5(random()::text), 1, 6);
  end loop;

  insert into public.job_posts (
    company_id, created_by, category_id, title, slug, description, responsibilities,
    employment_type, workplace_type, city, district, latitude, longitude,
    salary_min, salary_max, salary_period, currency, positions_available,
    experience_years_min, education_level, application_deadline, expected_start_date, status
  ) values (
    p_company_id, auth.uid(), p_category_id, p_title, v_slug, p_description, p_responsibilities,
    p_employment_type, p_workplace_type, p_city, p_district, p_latitude, p_longitude,
    p_salary_min, p_salary_max, p_salary_period, p_currency, p_positions_available,
    p_experience_years_min, p_education_level, p_application_deadline, p_expected_start_date, 'draft'
  )
  returning id into v_job_post_id;

  perform public.log_audit('job_created', 'job_post', v_job_post_id, jsonb_build_object('title', p_title));

  return v_job_post_id;
end;
$$;

revoke all on function public.create_job_post(
  uuid, text, text, public.employment_type, public.workplace_type, text, uuid, text, text,
  numeric, numeric, integer, integer, public.salary_period, text, integer, integer, text, date, date
) from public, anon, authenticated;
grant execute on function public.create_job_post(
  uuid, text, text, public.employment_type, public.workplace_type, text, uuid, text, text,
  numeric, numeric, integer, integer, public.salary_period, text, integer, integer, text, date, date
) to authenticated;

-- update_job_post_status() — wrapper explicite, déclenche le guard --------
create or replace function public.update_job_post_status(p_job_post_id uuid, p_status public.job_post_status)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_company_id uuid;
  v_title text;
begin
  select company_id, title into v_company_id, v_title from public.job_posts where id = p_job_post_id;
  if v_company_id is null then
    raise exception 'Offre introuvable.';
  end if;

  if not (
    public.is_admin()
    or public.is_company_member(v_company_id, array['owner', 'recruiter', 'manager']::public.company_member_role[])
  ) then
    raise exception 'Action non autorisée.';
  end if;

  update public.job_posts set status = p_status where id = p_job_post_id;

  perform public.log_audit('job_status_changed', 'job_post', p_job_post_id, jsonb_build_object('status', p_status));

  if p_status = 'published' then
    perform public.notify(cm.profile_id, 'job_published'::notification_type, 'Offre publiée', v_title, 'job_post', p_job_post_id)
    from public.company_members cm
    where cm.company_id = v_company_id and cm.status = 'active';
  end if;
end;
$$;

revoke all on function public.update_job_post_status(uuid, public.job_post_status) from public, anon, authenticated;
grant execute on function public.update_job_post_status(uuid, public.job_post_status) to authenticated;

-- report_job_post() — tout utilisateur authentifié --------------------------
create or replace function public.report_job_post(
  p_job_post_id uuid,
  p_reason public.job_report_reason,
  p_details text default null
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_report_id uuid;
begin
  insert into public.job_reports (job_post_id, reported_by, reason, details)
  values (p_job_post_id, auth.uid(), p_reason, p_details)
  returning id into v_report_id;

  return v_report_id;
end;
$$;

revoke all on function public.report_job_post(uuid, public.job_report_reason, text) from public, anon, authenticated;
grant execute on function public.report_job_post(uuid, public.job_report_reason, text) to authenticated;

-- resolve_job_report() — admin uniquement -----------------------------------
create or replace function public.resolve_job_report(
  p_report_id uuid,
  p_status public.job_report_status,
  p_resolution_notes text default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'Action réservée aux administrateurs.';
  end if;

  update public.job_reports
  set status = p_status, resolved_by = auth.uid(), resolution_notes = p_resolution_notes, resolved_at = now()
  where id = p_report_id;

  if not found then
    raise exception 'Signalement introuvable.';
  end if;

  perform public.log_audit('job_report_resolved', 'job_report', p_report_id, jsonb_build_object('status', p_status));
end;
$$;

revoke all on function public.resolve_job_report(uuid, public.job_report_status, text) from public, anon, authenticated;
grant execute on function public.resolve_job_report(uuid, public.job_report_status, text) to authenticated;
