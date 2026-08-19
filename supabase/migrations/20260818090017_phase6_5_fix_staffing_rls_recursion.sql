-- NEYAM — Phase 6.5 : correction — récursion RLS mutuelle staffing
-- ============================================================
-- staffing_requests_select référençait staffing_candidates dans une
-- sous-requête SQL brute, et staffing_candidates_select référençait
-- staffing_requests de la même façon : chaque évaluation déclenchait RLS
-- sur l'autre table, qui redéclenchait RLS sur la première — boucle
-- infinie. Confirmé en direct : "infinite recursion detected in policy for
-- relation staffing_requests". Même classe de bug que
-- conversation_participants en Phase 5, mais mutuelle entre deux tables au
-- lieu d'auto-référentielle sur une seule. Correctif identique : passer par
-- des fonctions SECURITY DEFINER qui contournent RLS en interne.

create or replace function public.is_staffing_candidate_of(p_staffing_request_id uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.staffing_candidates sc
    where sc.staffing_request_id = p_staffing_request_id and sc.worker_id = public.current_worker_id()
  );
$$;

revoke all on function public.is_staffing_candidate_of(uuid) from public;
grant execute on function public.is_staffing_candidate_of(uuid) to anon, authenticated;

create or replace function public.staffing_request_company_id(p_staffing_request_id uuid)
returns uuid
language sql
security definer
set search_path = public
stable
as $$
  select company_id from public.staffing_requests where id = p_staffing_request_id;
$$;

revoke all on function public.staffing_request_company_id(uuid) from public;
grant execute on function public.staffing_request_company_id(uuid) to anon, authenticated;

drop policy staffing_requests_select on public.staffing_requests;
create policy staffing_requests_select on public.staffing_requests
  for select to authenticated
  using (
    public.is_admin()
    or public.is_company_member(company_id)
    or public.is_staffing_candidate_of(id)
  );

drop policy staffing_candidates_select on public.staffing_candidates;
create policy staffing_candidates_select on public.staffing_candidates
  for select to authenticated
  using (
    worker_id = public.current_worker_id()
    or public.is_admin()
    or public.is_company_member(public.staffing_request_company_id(staffing_request_id))
  );
