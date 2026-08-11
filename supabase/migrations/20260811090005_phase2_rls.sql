-- NEYA — Phase 2 : Row Level Security
-- ============================================================

alter table public.availability_slots enable row level security;
alter table public.worker_presence enable row level security;
alter table public.worker_locations enable row level security;
alter table public.service_requests enable row level security;
alter table public.service_request_images enable row level security;
alter table public.missions enable row level security;
alter table public.mission_assignments enable row level security;
alter table public.mission_events enable row level security;
alter table public.notifications enable row level security;

-- availability_slots ----------------------------------------------------
create policy "availability_slots_select_own_or_admin"
  on public.availability_slots for select
  using (
    public.is_admin()
    or exists (select 1 from public.workers w where w.id = availability_slots.worker_id and w.profile_id = auth.uid())
  );

create policy "availability_slots_insert_own"
  on public.availability_slots for insert
  with check (
    exists (select 1 from public.workers w where w.id = availability_slots.worker_id and w.profile_id = auth.uid())
  );

create policy "availability_slots_update_own_or_admin"
  on public.availability_slots for update
  using (
    public.is_admin()
    or exists (select 1 from public.workers w where w.id = availability_slots.worker_id and w.profile_id = auth.uid())
  );

create policy "availability_slots_delete_own_or_admin"
  on public.availability_slots for delete
  using (
    public.is_admin()
    or exists (select 1 from public.workers w where w.id = availability_slots.worker_id and w.profile_id = auth.uid())
  );

-- worker_presence ----------------------------------------------------
create policy "worker_presence_select_own_or_admin"
  on public.worker_presence for select
  using (
    public.is_admin()
    or exists (select 1 from public.workers w where w.id = worker_presence.worker_id and w.profile_id = auth.uid())
  );

create policy "worker_presence_insert_own"
  on public.worker_presence for insert
  with check (
    exists (select 1 from public.workers w where w.id = worker_presence.worker_id and w.profile_id = auth.uid())
  );

create policy "worker_presence_update_own_or_admin"
  on public.worker_presence for update
  using (
    public.is_admin()
    or exists (select 1 from public.workers w where w.id = worker_presence.worker_id and w.profile_id = auth.uid())
  );

-- worker_locations ----------------------------------------------------
create policy "worker_locations_select_own_or_admin"
  on public.worker_locations for select
  using (
    public.is_admin()
    or exists (select 1 from public.workers w where w.id = worker_locations.worker_id and w.profile_id = auth.uid())
  );

create policy "worker_locations_insert_own"
  on public.worker_locations for insert
  with check (
    exists (select 1 from public.workers w where w.id = worker_locations.worker_id and w.profile_id = auth.uid())
  );

create policy "worker_locations_update_own_or_admin"
  on public.worker_locations for update
  using (
    public.is_admin()
    or exists (select 1 from public.workers w where w.id = worker_locations.worker_id and w.profile_id = auth.uid())
  );

-- service_requests ----------------------------------------------------
-- Le statut n'est modifiable en écriture directe que par un admin (voir
-- guard_service_request_update) ; les transitions normales passent par
-- submit_service_request()/cancel_service_request() (SECURITY DEFINER).
create policy "service_requests_select_own_or_involved_or_admin"
  on public.service_requests for select
  using (
    client_id = auth.uid()
    or public.is_admin()
    or exists (
      select 1 from public.missions m
      join public.workers w on w.id = m.worker_id
      where m.request_id = service_requests.id and w.profile_id = auth.uid()
    )
  );

create policy "service_requests_insert_own"
  on public.service_requests for insert
  with check (client_id = auth.uid());

create policy "service_requests_update_own_or_admin"
  on public.service_requests for update
  using (client_id = auth.uid() or public.is_admin())
  with check (client_id = auth.uid() or public.is_admin());

-- service_request_images ----------------------------------------------------
create policy "service_request_images_select_involved_or_admin"
  on public.service_request_images for select
  using (
    public.is_admin()
    or exists (
      select 1 from public.service_requests sr
      where sr.id = service_request_images.request_id and sr.client_id = auth.uid()
    )
    or exists (
      select 1 from public.missions m
      join public.workers w on w.id = m.worker_id
      where m.request_id = service_request_images.request_id and w.profile_id = auth.uid()
    )
  );

create policy "service_request_images_insert_own"
  on public.service_request_images for insert
  with check (
    exists (
      select 1 from public.service_requests sr
      where sr.id = service_request_images.request_id and sr.client_id = auth.uid()
    )
  );

create policy "service_request_images_delete_own_or_admin"
  on public.service_request_images for delete
  using (
    public.is_admin()
    or exists (
      select 1 from public.service_requests sr
      where sr.id = service_request_images.request_id
        and sr.client_id = auth.uid()
        and sr.status in ('draft', 'submitted')
    )
  );

-- missions ----------------------------------------------------
-- Toutes les transitions de statut passent par les fonctions dédiées
-- (assign_worker_to_request, respond_to_mission, update_mission_progress,
-- cancel_mission) ; l'UPDATE direct reste ouvert à l'admin pour corriger
-- une mission si nécessaire (garde-fou guard_mission_update ci-dessus).
create policy "missions_select_involved_or_admin"
  on public.missions for select
  using (
    public.is_admin()
    or exists (select 1 from public.workers w where w.id = missions.worker_id and w.profile_id = auth.uid())
    or exists (
      select 1 from public.service_requests sr
      where sr.id = missions.request_id and sr.client_id = auth.uid()
    )
  );

create policy "missions_update_admin"
  on public.missions for update
  using (public.is_admin())
  with check (public.is_admin());

-- mission_assignments ----------------------------------------------------
create policy "mission_assignments_select_own_or_admin"
  on public.mission_assignments for select
  using (
    public.is_admin()
    or exists (select 1 from public.workers w where w.id = mission_assignments.worker_id and w.profile_id = auth.uid())
  );

-- mission_events ----------------------------------------------------
create policy "mission_events_select_involved_or_admin"
  on public.mission_events for select
  using (
    public.is_admin()
    or exists (
      select 1 from public.missions m
      join public.workers w on w.id = m.worker_id
      where m.id = mission_events.mission_id and w.profile_id = auth.uid()
    )
    or exists (
      select 1 from public.missions m
      join public.service_requests sr on sr.id = m.request_id
      where m.id = mission_events.mission_id and sr.client_id = auth.uid()
    )
  );

create policy "mission_events_insert_admin"
  on public.mission_events for insert
  with check (public.is_admin());

-- notifications ----------------------------------------------------
create policy "notifications_select_own_or_admin"
  on public.notifications for select
  using (profile_id = auth.uid() or public.is_admin());

create policy "notifications_update_own_read_state"
  on public.notifications for update
  using (profile_id = auth.uid())
  with check (profile_id = auth.uid());
