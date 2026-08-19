-- NEYAM — Phase 6.6 : correction — profil candidat invisible aux entreprises
-- ============================================================
-- Découvert en préparant le dossier candidat (§27) : aucune policy RLS sur
-- `profiles` ne permettait à une entreprise de lire le profil d'un candidat
-- ayant postulé/été invité — seules self/admin/collègue-entreprise/
-- mission-partagée étaient couvertes (Phases 1, 5, 6.5). Les pages
-- entreprise existantes qui font `applicant:profiles(*)` (candidatures,
-- entretiens) recevaient donc silencieusement `null` pour ce candidat côté
-- RLS PostgREST (un embed bloqué ne lève pas d'erreur, il disparaît) —
-- corrigé ici avant que la page dossier candidat n'en dépende explicitement.

create or replace function public.is_job_candidate_linked_to_my_company(p_profile_id uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select
    exists (
      select 1 from public.job_applications ja
      join public.job_posts jp on jp.id = ja.job_post_id
      where ja.applicant_id = p_profile_id and public.is_company_member(jp.company_id)
    )
    or exists (
      select 1 from public.job_invitations ji
      join public.job_posts jp on jp.id = ji.job_post_id
      join public.workers w on w.id = ji.worker_id
      where w.profile_id = p_profile_id and public.is_company_member(jp.company_id)
    )
    or exists (
      select 1 from public.staffing_candidates sc
      join public.staffing_requests sr on sr.id = sc.staffing_request_id
      join public.workers w on w.id = sc.worker_id
      where w.profile_id = p_profile_id and public.is_company_member(sr.company_id)
    );
$$;

revoke all on function public.is_job_candidate_linked_to_my_company(uuid) from public;
grant execute on function public.is_job_candidate_linked_to_my_company(uuid) to anon, authenticated;

create policy "profiles_select_via_job_candidacy"
  on public.profiles for select
  using (public.is_job_candidate_linked_to_my_company(profiles.id));
