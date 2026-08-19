-- NEYAM — Phase 6.5 : visibilité des profils entre membres d'une même entreprise
-- ============================================================
-- Sans cette policy, la page /entreprise/parametres ne peut pas afficher le
-- nom/e-mail des collègues (seuls self/admin/mission-partagée étaient
-- couverts jusqu'ici, cf. profiles_select_own_or_admin et
-- profiles_select_via_shared_mission). Un helper SECURITY DEFINER évite la
-- récursion (même pattern que is_company_member/is_conversation_participant).

create or replace function public.shares_company_with(p_profile_id uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1
    from public.company_members me
    join public.company_members other
      on other.company_id = me.company_id
    where me.profile_id = auth.uid()
      and me.status = 'active'
      and other.profile_id = p_profile_id
      and other.status = 'active'
  );
$$;

revoke all on function public.shares_company_with(uuid) from public, anon;
grant execute on function public.shares_company_with(uuid) to authenticated;

create policy "profiles_select_via_company_membership"
  on public.profiles for select
  using (public.shares_company_with(profiles.id));
