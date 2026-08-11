-- NEYA — Phase 2 : visibilité croisée client ↔ professionnel affecté
-- ============================================================
-- Policies additives (n'altèrent aucune policy Phase 1 existante) : une
-- fois une mission créée pour une demande, le client doit pouvoir voir le
-- nom du professionnel qui lui a été affecté, et le professionnel doit
-- pouvoir voir le nom du client. Sans cela, les policies profiles/workers
-- de la Phase 1 (strictement "own or admin") empêcheraient tout affichage
-- côté client comme côté worker.

create policy "profiles_select_via_shared_mission"
  on public.profiles for select
  using (
    exists (
      select 1 from public.missions m
      join public.workers w on w.id = m.worker_id
      join public.service_requests sr on sr.id = m.request_id
      where (w.profile_id = profiles.id and sr.client_id = auth.uid())
         or (sr.client_id = profiles.id and w.profile_id = auth.uid())
    )
  );

create policy "workers_select_via_client_mission"
  on public.workers for select
  using (
    exists (
      select 1 from public.missions m
      join public.service_requests sr on sr.id = m.request_id
      where m.worker_id = workers.id and sr.client_id = auth.uid()
    )
  );
