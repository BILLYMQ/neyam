-- NEYA — Phase 1 : Row Level Security
-- ============================================================

alter table public.profiles enable row level security;
alter table public.workers enable row level security;
alter table public.worker_skills enable row level security;
alter table public.skills enable row level security;
alter table public.service_categories enable row level security;
alter table public.worker_documents enable row level security;
alter table public.audit_logs enable row level security;

-- profiles ----------------------------------------------------
-- Insertion gérée exclusivement par le trigger handle_new_user()
-- (SECURITY DEFINER) : aucune policy INSERT n'est nécessaire ni
-- souhaitable ici.
create policy "profiles_select_own_or_admin"
  on public.profiles for select
  using (id = auth.uid() or public.is_admin());

create policy "profiles_update_own_or_admin"
  on public.profiles for update
  using (id = auth.uid() or public.is_admin())
  with check (id = auth.uid() or public.is_admin());

-- workers ----------------------------------------------------
-- Insertion gérée exclusivement par handle_new_user().
create policy "workers_select_own_or_admin"
  on public.workers for select
  using (profile_id = auth.uid() or public.is_admin());

create policy "workers_update_own_or_admin"
  on public.workers for update
  using (profile_id = auth.uid() or public.is_admin())
  with check (profile_id = auth.uid() or public.is_admin());

-- worker_skills ----------------------------------------------------
create policy "worker_skills_select_own_or_admin"
  on public.worker_skills for select
  using (
    public.is_admin()
    or exists (
      select 1 from public.workers w
      where w.id = worker_skills.worker_id and w.profile_id = auth.uid()
    )
  );

create policy "worker_skills_insert_own"
  on public.worker_skills for insert
  with check (
    exists (
      select 1 from public.workers w
      where w.id = worker_skills.worker_id and w.profile_id = auth.uid()
    )
  );

create policy "worker_skills_update_own_or_admin"
  on public.worker_skills for update
  using (
    public.is_admin()
    or exists (
      select 1 from public.workers w
      where w.id = worker_skills.worker_id and w.profile_id = auth.uid()
    )
  );

create policy "worker_skills_delete_own_or_admin"
  on public.worker_skills for delete
  using (
    public.is_admin()
    or exists (
      select 1 from public.workers w
      where w.id = worker_skills.worker_id and w.profile_id = auth.uid()
    )
  );

-- skills ----------------------------------------------------
-- Lecture publique (y compris visiteurs anonymes) des compétences actives,
-- nécessaire pour les formulaires d'inscription et de recherche.
create policy "skills_select_active_or_admin"
  on public.skills for select
  using (is_active or public.is_admin());

create policy "skills_admin_write"
  on public.skills for all
  using (public.is_admin())
  with check (public.is_admin());

-- service_categories ----------------------------------------------------
create policy "service_categories_select_active_or_admin"
  on public.service_categories for select
  using (is_active or public.is_admin());

create policy "service_categories_admin_write"
  on public.service_categories for all
  using (public.is_admin())
  with check (public.is_admin());

-- worker_documents ----------------------------------------------------
-- Table de métadonnées uniquement : les fichiers eux-mêmes sont protégés
-- séparément par les policies du bucket Storage (voir migration suivante).
create policy "worker_documents_select_own_or_admin"
  on public.worker_documents for select
  using (
    public.is_admin()
    or exists (
      select 1 from public.workers w
      where w.id = worker_documents.worker_id and w.profile_id = auth.uid()
    )
  );

create policy "worker_documents_insert_own"
  on public.worker_documents for insert
  with check (
    exists (
      select 1 from public.workers w
      where w.id = worker_documents.worker_id and w.profile_id = auth.uid()
    )
  );

-- Un worker peut retirer un document tant qu'il n'a pas encore été
-- vérifié ; une fois vérifié/refusé, seul un admin peut agir dessus.
create policy "worker_documents_delete_own_pending"
  on public.worker_documents for delete
  using (
    status = 'pending'
    and exists (
      select 1 from public.workers w
      where w.id = worker_documents.worker_id and w.profile_id = auth.uid()
    )
  );

create policy "worker_documents_admin_update"
  on public.worker_documents for update
  using (public.is_admin())
  with check (public.is_admin());

-- audit_logs ----------------------------------------------------
create policy "audit_logs_select_admin"
  on public.audit_logs for select
  using (public.is_admin());

create policy "audit_logs_insert_admin"
  on public.audit_logs for insert
  with check (public.is_admin());
