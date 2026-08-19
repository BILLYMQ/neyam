-- NEYAM — Phase 6.6 : alertes emploi — champs manquants + matching (§16-18)
-- ============================================================
-- job_alerts (Phase 6.5) ne couvrait que job_title_keyword/city/
-- employment_type/minimum_salary/frequency — il manquait catégorie,
-- compétence, mode de travail et le bascule actif/inactif exigés ici.

alter table public.job_alerts add column category_id uuid references public.service_categories (id) on delete set null;
alter table public.job_alerts add column skill_id uuid references public.skills (id) on delete set null;
alter table public.job_alerts add column workplace_type public.workplace_type;
alter table public.job_alerts add column is_active boolean not null default true;

-- create_job_alert() ---------------------------------------------------------
create or replace function public.create_job_alert(
  p_job_title_keyword text default null,
  p_category_id uuid default null,
  p_skill_id uuid default null,
  p_city text default null,
  p_employment_type public.employment_type default null,
  p_workplace_type public.workplace_type default null,
  p_minimum_salary integer default null,
  p_frequency text default 'daily'
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_id uuid;
begin
  if p_frequency not in ('instant', 'daily', 'weekly') then
    raise exception 'Fréquence invalide.';
  end if;

  insert into public.job_alerts (
    profile_id, job_title_keyword, category_id, skill_id, city,
    employment_type, workplace_type, minimum_salary, frequency, is_active
  ) values (
    auth.uid(), nullif(trim(p_job_title_keyword), ''), p_category_id, p_skill_id, nullif(trim(p_city), ''),
    p_employment_type, p_workplace_type, p_minimum_salary, p_frequency, true
  )
  returning id into v_id;

  perform public.log_audit('job_alert_created', 'job_alert', v_id, '{}'::jsonb);

  return v_id;
end;
$$;

revoke all on function public.create_job_alert(text, uuid, uuid, text, public.employment_type, public.workplace_type, integer, text) from public, anon, authenticated;
grant execute on function public.create_job_alert(text, uuid, uuid, text, public.employment_type, public.workplace_type, integer, text) to authenticated;

-- update_job_alert_status() — activer/désactiver.
create or replace function public.update_job_alert_status(p_alert_id uuid, p_is_active boolean)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.job_alerts set is_active = p_is_active
  where id = p_alert_id and profile_id = auth.uid();

  if not found then
    raise exception 'Alerte introuvable.';
  end if;
end;
$$;

revoke all on function public.update_job_alert_status(uuid, boolean) from public, anon, authenticated;
grant execute on function public.update_job_alert_status(uuid, boolean) to authenticated;

create or replace function public.delete_job_alert(p_alert_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  delete from public.job_alerts where id = p_alert_id and profile_id = auth.uid();
end;
$$;

revoke all on function public.delete_job_alert(uuid) from public, anon, authenticated;
grant execute on function public.delete_job_alert(uuid) to authenticated;

-- _match_and_notify_job_alert() — factorise la correspondance pour une
-- fréquence donnée (utilisée en 'instant' à la publication, et en
-- 'daily'/'weekly' par send_due_job_alert_digests). Contrainte unique sur
-- job_alert_deliveries(alert_id, job_post_id) + `FOUND` après un INSERT ...
-- ON CONFLICT DO NOTHING : jamais deux notifications pour la même paire
-- alerte/offre (§18).
create or replace function public._match_and_notify_job_alert(p_job_post_id uuid, p_frequency text)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_job public.job_posts;
  v_alert record;
  v_count integer := 0;
begin
  select * into v_job from public.job_posts where id = p_job_post_id;
  if v_job.id is null then
    return 0;
  end if;

  for v_alert in
    select ja.id, ja.profile_id, w.id as worker_id
    from public.job_alerts ja
    join public.workers w on w.profile_id = ja.profile_id
    where ja.is_active
      and ja.frequency = p_frequency
      and (ja.job_title_keyword is null or v_job.title ilike '%' || ja.job_title_keyword || '%')
      and (ja.city is null or v_job.city ilike ja.city)
      and (ja.category_id is null or ja.category_id = v_job.category_id)
      and (ja.employment_type is null or ja.employment_type = v_job.employment_type)
      and (ja.workplace_type is null or ja.workplace_type = v_job.workplace_type)
      and (ja.minimum_salary is null or coalesce(v_job.salary_max, v_job.salary_min, 0) >= ja.minimum_salary)
      and (
        ja.skill_id is null
        or exists (select 1 from public.job_post_skills jps where jps.job_post_id = v_job.id and jps.skill_id = ja.skill_id)
      )
  loop
    insert into public.job_alert_deliveries (alert_id, job_post_id, worker_id, channel, status)
    values (v_alert.id, p_job_post_id, v_alert.worker_id, 'notification', 'sent')
    on conflict (alert_id, job_post_id) do nothing;

    if found then
      v_count := v_count + 1;
      perform public.notify(
        v_alert.profile_id, 'job_alert_match'::notification_type,
        'Nouvelle offre correspondant à votre alerte', v_job.title, 'job_post', p_job_post_id
      );
    end if;
  end loop;

  return v_count;
end;
$$;

revoke all on function public._match_and_notify_job_alert(uuid, text) from public, anon, authenticated;

-- trigger_job_alert_matching() — interne, appelée à la publication d'une
-- offre (§17 : seule la fréquence 'instant' est câblée en temps réel ;
-- 'daily'/'weekly' nécessiteraient un scheduler (pg_cron) non actif sur ce
-- projet — même limitation documentée que
-- refresh_expired_certifications()/expire_old_location_shares() ; utilisable
-- manuellement par un admin via send_due_job_alert_digests() en attendant).
create or replace function public.trigger_job_alert_matching(p_job_post_id uuid)
returns integer
language sql
security definer
set search_path = public
as $$
  select public._match_and_notify_job_alert(p_job_post_id, 'instant');
$$;

revoke all on function public.trigger_job_alert_matching(uuid) from public, anon, authenticated;

-- update_job_post_status() — reprise de Phase 6.5, augmentée de l'appel au
-- matching d'alertes lors du passage à 'published'. Comportement inchangé
-- pour tout le reste.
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

    perform public.trigger_job_alert_matching(p_job_post_id);
  end if;
end;
$$;

revoke all on function public.update_job_post_status(uuid, public.job_post_status) from public, anon, authenticated;
grant execute on function public.update_job_post_status(uuid, public.job_post_status) to authenticated;

-- send_due_job_alert_digests() — admin/maintenance, pour les fréquences
-- daily/weekly en l'absence de scheduler actif (même limitation documentée
-- que les autres fonctions "à appeler manuellement" du projet).
create or replace function public.send_due_job_alert_digests(p_frequency text)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_job record;
  v_count integer := 0;
begin
  if not public.is_admin() then
    raise exception 'Action réservée aux administrateurs.';
  end if;
  if p_frequency not in ('daily', 'weekly') then
    raise exception 'Fréquence invalide.';
  end if;

  for v_job in
    select id from public.job_posts
    where status = 'published'
      and published_at > now() - case when p_frequency = 'daily' then interval '1 day' else interval '7 days' end
  loop
    v_count := v_count + coalesce(public._match_and_notify_job_alert(v_job.id, p_frequency), 0);
  end loop;

  return v_count;
end;
$$;

revoke all on function public.send_due_job_alert_digests(text) from public, anon, authenticated;
grant execute on function public.send_due_job_alert_digests(text) to authenticated;
