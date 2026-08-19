-- NEYAM — Phase 6.6 : alertes, recherches sauvegardées, talent lists,
-- invitations d'équipe, raisons de refus, CV public opt-in
-- ============================================================

-- job_alert_deliveries — trace de livraison, empêche les doublons (§18).
create table public.job_alert_deliveries (
  id uuid primary key default gen_random_uuid(),
  alert_id uuid not null references public.job_alerts (id) on delete cascade,
  job_post_id uuid not null references public.job_posts (id) on delete cascade,
  worker_id uuid not null references public.workers (id) on delete cascade,
  delivered_at timestamptz not null default now(),
  channel public.job_alert_delivery_channel not null default 'notification',
  status public.job_alert_delivery_status not null default 'sent',
  unique (alert_id, job_post_id)
);

create index job_alert_deliveries_worker_id_idx on public.job_alert_deliveries (worker_id);

-- candidate_saved_searches — recherches candidats enregistrées par une entreprise.
create table public.candidate_saved_searches (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies (id) on delete cascade,
  created_by uuid not null references public.profiles (id) on delete cascade,
  name text not null,
  filters jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index candidate_saved_searches_company_id_idx on public.candidate_saved_searches (company_id);

-- talent_lists / talent_list_members — listes de candidats regroupés par une entreprise.
create table public.talent_lists (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies (id) on delete cascade,
  created_by uuid not null references public.profiles (id) on delete cascade,
  name text not null,
  created_at timestamptz not null default now()
);

create table public.talent_list_members (
  list_id uuid not null references public.talent_lists (id) on delete cascade,
  worker_id uuid not null references public.workers (id) on delete cascade,
  added_by uuid not null references public.profiles (id) on delete cascade,
  added_at timestamptz not null default now(),
  primary key (list_id, worker_id)
);

-- company_member_invitations — token non prédictible, pas d'envoi d'e-mail
-- réel (aucun service externe configuré) : le lien sécurisé est affiché à
-- l'inviteur, qui le transmet lui-même (§22).
create table public.company_member_invitations (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies (id) on delete cascade,
  email text not null,
  role public.company_member_role not null default 'recruiter',
  token text not null unique default encode(gen_random_bytes(32), 'hex'),
  invited_by uuid not null references public.profiles (id) on delete cascade,
  status public.company_invitation_status not null default 'pending',
  created_at timestamptz not null default now(),
  responded_at timestamptz,
  expires_at timestamptz not null default now() + interval '14 days'
);

create index company_member_invitations_company_id_idx on public.company_member_invitations (company_id);

-- job_application_decisions — raison de refus interne, jamais exposée au
-- candidat (même discipline que job_interview_notes en Phase 6.5 : RLS de
-- ligne ne masque pas une colonne, donc table séparée, jamais lisible par
-- le candidat).
create table public.job_application_decisions (
  application_id uuid primary key references public.job_applications (id) on delete cascade,
  reason_internal public.job_rejection_reason,
  message_candidate text,
  decided_by uuid references public.profiles (id) on delete set null,
  decided_at timestamptz not null default now()
);

-- worker_cv_public_links — désactivé par défaut, jamais public sans action
-- explicite du candidat (§33).
create table public.worker_cv_public_links (
  worker_id uuid primary key references public.workers (id) on delete cascade,
  token text not null unique default encode(gen_random_bytes(24), 'hex'),
  enabled boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger before_candidate_saved_searches_update
  before update on public.candidate_saved_searches
  for each row execute function public.set_updated_at();

create trigger before_worker_cv_public_links_update
  before update on public.worker_cv_public_links
  for each row execute function public.set_updated_at();

-- RLS ------------------------------------------------------------------

alter table public.job_alert_deliveries enable row level security;
alter table public.candidate_saved_searches enable row level security;
alter table public.talent_lists enable row level security;
alter table public.talent_list_members enable row level security;
alter table public.company_member_invitations enable row level security;
alter table public.job_application_decisions enable row level security;
alter table public.worker_cv_public_links enable row level security;

create policy job_alert_deliveries_select on public.job_alert_deliveries
  for select to authenticated
  using (
    public.is_admin()
    or exists (
      select 1 from public.job_alerts ja where ja.id = job_alert_deliveries.alert_id and ja.profile_id = auth.uid()
    )
  );

create policy candidate_saved_searches_select on public.candidate_saved_searches
  for select to authenticated using (public.is_admin() or public.is_company_member(company_id));
create policy candidate_saved_searches_insert on public.candidate_saved_searches
  for insert to authenticated with check (created_by = auth.uid() and public.is_company_member(company_id));
create policy candidate_saved_searches_update on public.candidate_saved_searches
  for update to authenticated
  using (
    public.is_company_member(company_id, array['owner', 'manager']::public.company_member_role[])
    or created_by = auth.uid()
  );
create policy candidate_saved_searches_delete on public.candidate_saved_searches
  for delete to authenticated
  using (
    public.is_company_member(company_id, array['owner', 'manager']::public.company_member_role[])
    or created_by = auth.uid()
  );

create policy talent_lists_select on public.talent_lists
  for select to authenticated using (public.is_admin() or public.is_company_member(company_id));
create policy talent_lists_insert on public.talent_lists
  for insert to authenticated
  with check (
    created_by = auth.uid()
    and public.is_company_member(company_id, array['owner', 'recruiter', 'manager']::public.company_member_role[])
  );
create policy talent_lists_delete on public.talent_lists
  for delete to authenticated
  using (public.is_company_member(company_id, array['owner', 'manager']::public.company_member_role[]));

create policy talent_list_members_select on public.talent_list_members
  for select to authenticated
  using (
    public.is_admin()
    or exists (select 1 from public.talent_lists tl where tl.id = talent_list_members.list_id and public.is_company_member(tl.company_id))
  );
create policy talent_list_members_delete on public.talent_list_members
  for delete to authenticated
  using (
    exists (
      select 1 from public.talent_lists tl
      where tl.id = talent_list_members.list_id
        and public.is_company_member(tl.company_id, array['owner', 'recruiter', 'manager']::public.company_member_role[])
    )
  );

create policy company_member_invitations_select on public.company_member_invitations
  for select to authenticated
  using (
    public.is_admin()
    or public.is_company_member(company_id, array['owner', 'manager']::public.company_member_role[])
  );

-- job_application_decisions : entreprise/admin uniquement, jamais le candidat.
create policy job_application_decisions_select on public.job_application_decisions
  for select to authenticated
  using (
    public.is_admin()
    or exists (
      select 1 from public.job_applications ja
      join public.job_posts jp on jp.id = ja.job_post_id
      where ja.id = job_application_decisions.application_id and public.is_company_member(jp.company_id)
    )
  );

create policy worker_cv_public_links_select on public.worker_cv_public_links
  for select to authenticated
  using (worker_id = public.current_worker_id() or public.is_admin());
