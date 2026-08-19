-- NEYAM — Phase 6.6 : documents candidat — CV principal, versioning, rattachement
-- ============================================================
-- candidate_documents.application_id (Phase 6.5) n'a jamais été utilisé par
-- aucune UI ni aucune donnée réelle : c'était un modèle "1 document = 1
-- candidature" qui contredit l'exigence Phase 6.6 §5 (un même CV réutilisé
-- sur plusieurs candidatures, référence stable). On le remplace par une
-- table de liaison dédiée, sans perte puisqu'aucune ligne n'existe.

-- La policy candidate_documents_select (Phase 6.5) référence application_id ;
-- il faut la supprimer avant l'ALTER, puis la recréer (voir plus bas) sur la
-- nouvelle table de liaison job_application_documents.
drop policy candidate_documents_select on public.candidate_documents;

alter table public.candidate_documents drop column application_id;
alter table public.candidate_documents add column label text;
alter table public.candidate_documents add column is_primary boolean not null default false;

-- Au plus un CV principal actif par candidat (index partiel, garantie DB).
create unique index candidate_documents_one_primary_cv_idx
  on public.candidate_documents (applicant_id)
  where is_primary and document_type = 'cv';

-- job_application_documents — référence stable et "snapshot" léger : le nom
-- du fichier au moment du rattachement est dupliqué ici, pour que l'affichage
-- d'une candidature déjà soumise reste cohérent même si le candidat renomme
-- ou retire ensuite le document original de sa bibliothèque.
-- document_id est en `on delete restrict`, volontairement : plutôt que de
-- perdre le fichier réel (remplacé par un NULL et un simple nom en mémoire,
-- inutile pour l'entreprise qui doit pouvoir OUVRIR le CV), la suppression
-- d'un document rattaché à une candidature déjà soumise est bloquée par
-- delete_candidate_document() — voir fonctions. Un document encore en
-- brouillon reste librement supprimable (aucun rattachement "actif").
create table public.job_application_documents (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references public.job_applications (id) on delete cascade,
  document_id uuid not null references public.candidate_documents (id) on delete restrict,
  role text not null default 'other' check (role in ('cv', 'cover_letter', 'other')),
  snapshot_file_name text,
  attached_at timestamptz not null default now(),
  unique (application_id, document_id)
);

create index job_application_documents_application_id_idx on public.job_application_documents (application_id);

-- Remplace candidate_documents_select : la bibliothèque d'un candidat reste
-- privée par défaut ; une entreprise ne voit un document que s'il a été
-- explicitement rattaché à une candidature qui la concerne (§6).
create policy candidate_documents_select on public.candidate_documents
  for select to authenticated
  using (
    applicant_id = auth.uid()
    or public.is_admin()
    or exists (
      select 1 from public.job_application_documents jad
      join public.job_applications ja on ja.id = jad.application_id
      join public.job_posts jp on jp.id = ja.job_post_id
      where jad.document_id = candidate_documents.id and public.is_company_member(jp.company_id)
    )
  );

-- candidate_document_reports — signalement simple (§36), pas de détection automatique.
create table public.candidate_document_reports (
  id uuid primary key default gen_random_uuid(),
  document_id uuid not null references public.candidate_documents (id) on delete cascade,
  reported_by uuid not null references public.profiles (id) on delete cascade,
  reason text not null,
  details text,
  status public.candidate_document_report_status not null default 'open',
  resolved_by uuid references public.profiles (id) on delete set null,
  resolution_notes text,
  created_at timestamptz not null default now(),
  resolved_at timestamptz
);

create index candidate_document_reports_document_id_idx on public.candidate_document_reports (document_id);

alter table public.job_application_documents enable row level security;
alter table public.candidate_document_reports enable row level security;

-- job_application_documents : lecture uniquement (rattachement/retrait via RPC).
create policy job_application_documents_select on public.job_application_documents
  for select to authenticated
  using (
    public.is_admin()
    or exists (
      select 1 from public.job_applications ja
      where ja.id = job_application_documents.application_id and ja.applicant_id = auth.uid()
    )
    or exists (
      select 1 from public.job_applications ja
      join public.job_posts jp on jp.id = ja.job_post_id
      where ja.id = job_application_documents.application_id and public.is_company_member(jp.company_id)
    )
  );

-- candidate_document_reports : le signalant voit ses propres signalements
-- (jamais le candidat visé, protection anti-représailles — même logique que
-- job_reports en Phase 6.5) ; admin voit tout. Écriture via RPC uniquement.
create policy candidate_document_reports_select on public.candidate_document_reports
  for select to authenticated
  using (reported_by = auth.uid() or public.is_admin());
