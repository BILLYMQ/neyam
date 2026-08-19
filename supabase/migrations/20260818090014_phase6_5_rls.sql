-- NEYAM — Phase 6.5 : RLS — entreprises, offres, candidatures, placement
-- ============================================================
-- Toutes les écritures sensibles passent par les fonctions SECURITY
-- DEFINER de ce chantier (aucune policy INSERT/UPDATE directe sur
-- companies, job_posts, job_applications, job_interviews, job_offers,
-- staffing_requests, staffing_candidates, job_invitations, media_consents,
-- job_reports) — seules les tables de données simples possédées par
-- l'utilisateur (expériences, éducation, préférences, favoris, alertes,
-- documents candidat) ont des policies d'écriture directes, même
-- discipline que saved_searches/user_settings en Phase 5.

alter table public.companies enable row level security;
alter table public.company_members enable row level security;
alter table public.job_posts enable row level security;
alter table public.job_post_skills enable row level security;
alter table public.job_post_favorites enable row level security;
alter table public.job_applications enable row level security;
alter table public.application_events enable row level security;
alter table public.job_application_questions enable row level security;
alter table public.job_application_answers enable row level security;
alter table public.candidate_documents enable row level security;
alter table public.worker_experiences enable row level security;
alter table public.worker_education enable row level security;
alter table public.job_preferences enable row level security;
alter table public.job_invitations enable row level security;
alter table public.job_interviews enable row level security;
alter table public.job_interview_notes enable row level security;
alter table public.job_offers enable row level security;
alter table public.staffing_requests enable row level security;
alter table public.staffing_candidates enable row level security;
alter table public.media_consents enable row level security;
alter table public.job_reports enable row level security;
alter table public.company_favorite_candidates enable row level security;
alter table public.job_alerts enable row level security;

-- companies : annuaire public des entreprises vérifiées, + accès complet
-- des membres à leur propre entreprise (même non vérifiée), + admin.
create policy companies_select on public.companies
  for select to anon, authenticated
  using (verification_status = 'verified' or public.is_admin() or public.is_company_member(id));

create policy company_members_select on public.company_members
  for select to authenticated
  using (profile_id = auth.uid() or public.is_admin() or public.is_company_member(company_id));

create policy job_posts_select on public.job_posts
  for select to anon, authenticated
  using (status = 'published' or public.is_admin() or public.is_company_member(company_id));

create policy job_post_skills_select on public.job_post_skills
  for select to anon, authenticated
  using (
    exists (
      select 1 from public.job_posts jp
      where jp.id = job_post_skills.job_post_id
        and (jp.status = 'published' or public.is_admin() or public.is_company_member(jp.company_id))
    )
  );

create policy job_post_favorites_select on public.job_post_favorites
  for select to authenticated using (profile_id = auth.uid() or public.is_admin());
create policy job_post_favorites_insert on public.job_post_favorites
  for insert to authenticated with check (profile_id = auth.uid());
create policy job_post_favorites_delete on public.job_post_favorites
  for delete to authenticated using (profile_id = auth.uid());

create policy job_applications_select on public.job_applications
  for select to authenticated
  using (
    applicant_id = auth.uid()
    or public.is_admin()
    or exists (select 1 from public.job_posts jp where jp.id = job_applications.job_post_id and public.is_company_member(jp.company_id))
  );

create policy application_events_select on public.application_events
  for select to authenticated
  using (
    public.is_admin()
    or exists (
      select 1 from public.job_applications ja
      where ja.id = application_events.application_id
        and (
          ja.applicant_id = auth.uid()
          or exists (select 1 from public.job_posts jp where jp.id = ja.job_post_id and public.is_company_member(jp.company_id))
        )
    )
  );

create policy job_application_questions_select on public.job_application_questions
  for select to anon, authenticated
  using (
    exists (
      select 1 from public.job_posts jp
      where jp.id = job_application_questions.job_post_id
        and (jp.status = 'published' or public.is_admin() or public.is_company_member(jp.company_id))
    )
  );

create policy job_application_answers_select on public.job_application_answers
  for select to authenticated
  using (
    public.is_admin()
    or exists (
      select 1 from public.job_applications ja
      where ja.id = job_application_answers.application_id
        and (
          ja.applicant_id = auth.uid()
          or exists (select 1 from public.job_posts jp where jp.id = ja.job_post_id and public.is_company_member(jp.company_id))
        )
    )
  );

-- candidate_documents : jamais la CNI (autre système) ; le candidat gère
-- ses propres documents, l'entreprise voit ceux liés à une candidature reçue.
create policy candidate_documents_select on public.candidate_documents
  for select to authenticated
  using (
    applicant_id = auth.uid()
    or public.is_admin()
    or exists (
      select 1 from public.job_applications ja
      join public.job_posts jp on jp.id = ja.job_post_id
      where ja.id = candidate_documents.application_id and public.is_company_member(jp.company_id)
    )
  );
create policy candidate_documents_insert on public.candidate_documents
  for insert to authenticated with check (applicant_id = auth.uid());
create policy candidate_documents_delete on public.candidate_documents
  for delete to authenticated using (applicant_id = auth.uid());

-- worker_experiences / worker_education : le candidat gère son CV NEYAM ;
-- une entreprise ayant reçu sa candidature peut le consulter (§27).
create policy worker_experiences_select on public.worker_experiences
  for select to authenticated
  using (
    worker_id = public.current_worker_id()
    or public.is_admin()
    or exists (
      select 1 from public.workers w
      join public.job_applications ja on ja.applicant_id = w.profile_id
      join public.job_posts jp on jp.id = ja.job_post_id
      where w.id = worker_experiences.worker_id and public.is_company_member(jp.company_id)
    )
  );
create policy worker_experiences_insert on public.worker_experiences
  for insert to authenticated with check (worker_id = public.current_worker_id());
create policy worker_experiences_update on public.worker_experiences
  for update to authenticated using (worker_id = public.current_worker_id()) with check (worker_id = public.current_worker_id());
create policy worker_experiences_delete on public.worker_experiences
  for delete to authenticated using (worker_id = public.current_worker_id());

create policy worker_education_select on public.worker_education
  for select to authenticated
  using (
    worker_id = public.current_worker_id()
    or public.is_admin()
    or exists (
      select 1 from public.workers w
      join public.job_applications ja on ja.applicant_id = w.profile_id
      join public.job_posts jp on jp.id = ja.job_post_id
      where w.id = worker_education.worker_id and public.is_company_member(jp.company_id)
    )
  );
create policy worker_education_insert on public.worker_education
  for insert to authenticated with check (worker_id = public.current_worker_id());
create policy worker_education_update on public.worker_education
  for update to authenticated using (worker_id = public.current_worker_id()) with check (worker_id = public.current_worker_id());
create policy worker_education_delete on public.worker_education
  for delete to authenticated using (worker_id = public.current_worker_id());

-- job_preferences : privé, jamais visible à une entreprise directement
-- (search_job_candidates() est SECURITY DEFINER et lit profile_visible_to_recruiters
-- en interne, sans exposer la table elle-même).
create policy job_preferences_select on public.job_preferences
  for select to authenticated using (worker_id = public.current_worker_id() or public.is_admin());
create policy job_preferences_insert on public.job_preferences
  for insert to authenticated with check (worker_id = public.current_worker_id());
create policy job_preferences_update on public.job_preferences
  for update to authenticated using (worker_id = public.current_worker_id()) with check (worker_id = public.current_worker_id());

create policy job_invitations_select on public.job_invitations
  for select to authenticated
  using (
    worker_id = public.current_worker_id()
    or public.is_admin()
    or exists (select 1 from public.job_posts jp where jp.id = job_invitations.job_post_id and public.is_company_member(jp.company_id))
  );

create policy job_interviews_select on public.job_interviews
  for select to authenticated
  using (
    public.is_admin()
    or exists (
      select 1 from public.job_applications ja
      where ja.id = job_interviews.application_id
        and (
          ja.applicant_id = auth.uid()
          or exists (select 1 from public.job_posts jp where jp.id = ja.job_post_id and public.is_company_member(jp.company_id))
        )
    )
  );

-- job_interview_notes : entreprise/admin uniquement — jamais le candidat (§35).
create policy job_interview_notes_select on public.job_interview_notes
  for select to authenticated
  using (
    public.is_admin()
    or exists (
      select 1 from public.job_interviews ji
      join public.job_applications ja on ja.id = ji.application_id
      join public.job_posts jp on jp.id = ja.job_post_id
      where ji.id = job_interview_notes.interview_id and public.is_company_member(jp.company_id)
    )
  );

create policy job_offers_select on public.job_offers
  for select to authenticated
  using (
    public.is_admin()
    or public.is_company_member(company_id)
    or exists (select 1 from public.job_applications ja where ja.id = job_offers.application_id and ja.applicant_id = auth.uid())
  );

create policy staffing_requests_select on public.staffing_requests
  for select to authenticated
  using (
    public.is_admin()
    or public.is_company_member(company_id)
    or exists (
      select 1 from public.staffing_candidates sc
      where sc.staffing_request_id = staffing_requests.id and sc.worker_id = public.current_worker_id()
    )
  );

create policy staffing_candidates_select on public.staffing_candidates
  for select to authenticated
  using (
    worker_id = public.current_worker_id()
    or public.is_admin()
    or exists (select 1 from public.staffing_requests sr where sr.id = staffing_candidates.staffing_request_id and public.is_company_member(sr.company_id))
  );

-- media_consents : strictement privé au professionnel + admin.
create policy media_consents_select on public.media_consents
  for select to authenticated using (worker_id = public.current_worker_id() or public.is_admin());

-- job_reports : le signalant voit ses propres signalements, jamais
-- l'entreprise visée (protection contre les représailles) ; admin voit tout.
create policy job_reports_select on public.job_reports
  for select to authenticated using (reported_by = auth.uid() or public.is_admin());

create policy company_favorite_candidates_select on public.company_favorite_candidates
  for select to authenticated using (public.is_company_member(company_id) or public.is_admin());
create policy company_favorite_candidates_insert on public.company_favorite_candidates
  for insert to authenticated with check (public.is_company_member(company_id));
create policy company_favorite_candidates_delete on public.company_favorite_candidates
  for delete to authenticated using (public.is_company_member(company_id));

create policy job_alerts_select on public.job_alerts
  for select to authenticated using (profile_id = auth.uid() or public.is_admin());
create policy job_alerts_insert on public.job_alerts
  for insert to authenticated with check (profile_id = auth.uid());
create policy job_alerts_update on public.job_alerts
  for update to authenticated using (profile_id = auth.uid()) with check (profile_id = auth.uid());
create policy job_alerts_delete on public.job_alerts
  for delete to authenticated using (profile_id = auth.uid());
