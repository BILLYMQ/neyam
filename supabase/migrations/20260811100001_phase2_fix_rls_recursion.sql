-- CORRECTIF BUG CRITIQUE — récursion RLS infinie (trouvé en validation live)
-- ============================================================
-- La migration 20260811090009 (visibilité croisée client ↔ worker) a
-- introduit une policy sur `workers` qui référence `missions`, alors que
-- `missions_select_involved_or_admin` (20260811090005) référence déjà
-- `workers` et `service_requests`, et que `service_requests_select_...`
-- référence déjà `missions`. Résultat, confirmé en conditions réelles :
--
--   ERROR: 42P17: infinite recursion detected in policy for relation
--   "workers" (et "missions")
--
-- PostgreSQL évalue une clause USING contenant une sous-requête vers une
-- autre table RLS en appliquant D'ABORD les policies de cette autre
-- table — si celles-ci renvoient à la table de départ, la boucle est
-- infinie. La seule solution fiable : les vérifications croisées entre
-- workers / missions / service_requests doivent passer par des fonctions
-- SECURITY DEFINER (qui contournent RLS en interne, comme is_admin()
-- depuis la Phase 1) et non par des sous-requêtes RLS-évaluées en ligne.

create or replace function public.current_worker_id()
returns uuid
language sql
security definer
set search_path = public
stable
as $$
  select id from public.workers where profile_id = auth.uid();
$$;

create or replace function public.request_has_my_mission(p_request_id uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.missions m
    where m.request_id = p_request_id and m.worker_id = public.current_worker_id()
  );
$$;

create or replace function public.is_request_owned_by_me(p_request_id uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.service_requests sr
    where sr.id = p_request_id and sr.client_id = auth.uid()
  );
$$;

create or replace function public.is_worker_linked_to_my_requests(p_worker_id uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.missions m
    join public.service_requests sr on sr.id = m.request_id
    where m.worker_id = p_worker_id and sr.client_id = auth.uid()
  );
$$;

create or replace function public.is_worker_profile_linked_to_my_requests(p_profile_id uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.missions m
    join public.workers w on w.id = m.worker_id
    join public.service_requests sr on sr.id = m.request_id
    where w.profile_id = p_profile_id and sr.client_id = auth.uid()
  );
$$;

create or replace function public.is_client_linked_to_my_missions(p_profile_id uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.missions m
    join public.service_requests sr on sr.id = m.request_id
    where sr.client_id = p_profile_id and m.worker_id = public.current_worker_id()
  );
$$;

revoke execute on function public.current_worker_id() from public;
revoke execute on function public.request_has_my_mission(uuid) from public;
revoke execute on function public.is_request_owned_by_me(uuid) from public;
revoke execute on function public.is_worker_linked_to_my_requests(uuid) from public;
revoke execute on function public.is_worker_profile_linked_to_my_requests(uuid) from public;
revoke execute on function public.is_client_linked_to_my_missions(uuid) from public;
grant execute on function public.current_worker_id() to anon, authenticated;
grant execute on function public.request_has_my_mission(uuid) to anon, authenticated;
grant execute on function public.is_request_owned_by_me(uuid) to anon, authenticated;
grant execute on function public.is_worker_linked_to_my_requests(uuid) to anon, authenticated;
grant execute on function public.is_worker_profile_linked_to_my_requests(uuid) to anon, authenticated;
grant execute on function public.is_client_linked_to_my_missions(uuid) to anon, authenticated;

-- Reconstruction des policies concernées, désormais 100% basées sur des
-- fonctions pour toute référence croisée entre workers / missions /
-- service_requests — plus aucune sous-requête RLS-évaluée en ligne entre
-- ces trois tables, donc plus aucun cycle possible.

drop policy if exists "missions_select_involved_or_admin" on public.missions;
create policy "missions_select_involved_or_admin"
  on public.missions for select
  using (
    public.is_admin()
    or missions.worker_id = public.current_worker_id()
    or public.is_request_owned_by_me(missions.request_id)
  );

drop policy if exists "service_requests_select_own_or_involved_or_admin" on public.service_requests;
create policy "service_requests_select_own_or_involved_or_admin"
  on public.service_requests for select
  using (
    client_id = auth.uid()
    or public.is_admin()
    or public.request_has_my_mission(service_requests.id)
  );

drop policy if exists "service_request_images_select_involved_or_admin" on public.service_request_images;
create policy "service_request_images_select_involved_or_admin"
  on public.service_request_images for select
  using (
    public.is_admin()
    or exists (
      select 1 from public.service_requests sr
      where sr.id = service_request_images.request_id and sr.client_id = auth.uid()
    )
    or public.request_has_my_mission(service_request_images.request_id)
  );

drop policy if exists "workers_select_via_client_mission" on public.workers;
create policy "workers_select_via_client_mission"
  on public.workers for select
  using (public.is_worker_linked_to_my_requests(workers.id));

drop policy if exists "profiles_select_via_shared_mission" on public.profiles;
create policy "profiles_select_via_shared_mission"
  on public.profiles for select
  using (
    public.is_worker_profile_linked_to_my_requests(profiles.id)
    or public.is_client_linked_to_my_missions(profiles.id)
  );
