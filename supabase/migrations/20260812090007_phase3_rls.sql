-- NEYA — Phase 3 : Row Level Security
-- ============================================================
-- Principe : les utilisateurs standard n'ont JAMAIS de policy INSERT/UPDATE
-- directe sur les tables financières — toute écriture sensible passe par
-- les fonctions SECURITY DEFINER de la migration précédente. Seul l'admin
-- dispose d'un accès direct complet (cohérence + flexibilité, comme en
-- Phase 1/2).

alter table public.commission_rules enable row level security;
alter table public.quotes enable row level security;
alter table public.payments enable row level security;
alter table public.worker_payouts enable row level security;
alter table public.worker_earnings enable row level security;
alter table public.invoices enable row level security;
alter table public.reviews enable row level security;
alter table public.disputes enable row level security;
alter table public.dispute_evidence enable row level security;

-- commission_rules ----------------------------------------------------
-- Jamais exposée directement au client — les montants sont toujours
-- calculés côté serveur (calculate_commission()).
create policy "commission_rules_admin_all"
  on public.commission_rules for all
  using (public.is_admin())
  with check (public.is_admin());

-- quotes ----------------------------------------------------
create policy "quotes_select_own_or_admin"
  on public.quotes for select
  using (client_id = auth.uid() or public.is_admin());

create policy "quotes_admin_write"
  on public.quotes for all
  using (public.is_admin())
  with check (public.is_admin());

-- payments ----------------------------------------------------
create policy "payments_select_involved_or_admin"
  on public.payments for select
  using (
    client_id = auth.uid()
    or public.is_admin()
    or exists (
      select 1 from public.missions m
      where m.id = payments.mission_id and m.worker_id = public.current_worker_id()
    )
  );

create policy "payments_admin_write"
  on public.payments for all
  using (public.is_admin())
  with check (public.is_admin());

-- worker_payouts ----------------------------------------------------
create policy "worker_payouts_select_own_or_admin"
  on public.worker_payouts for select
  using (
    public.is_admin()
    or exists (select 1 from public.workers w where w.id = worker_payouts.worker_id and w.profile_id = auth.uid())
  );

create policy "worker_payouts_admin_write"
  on public.worker_payouts for all
  using (public.is_admin())
  with check (public.is_admin());

-- worker_earnings ----------------------------------------------------
-- Le worker consulte ses revenus mais ne peut jamais les modifier lui-même.
create policy "worker_earnings_select_own_or_admin"
  on public.worker_earnings for select
  using (
    public.is_admin()
    or exists (select 1 from public.workers w where w.id = worker_earnings.worker_id and w.profile_id = auth.uid())
  );

create policy "worker_earnings_admin_write"
  on public.worker_earnings for all
  using (public.is_admin())
  with check (public.is_admin());

-- invoices ----------------------------------------------------
create policy "invoices_select_own_or_admin"
  on public.invoices for select
  using (client_id = auth.uid() or public.is_admin());

create policy "invoices_admin_write"
  on public.invoices for all
  using (public.is_admin())
  with check (public.is_admin());

-- reviews ----------------------------------------------------
-- Les avis sont un signal de confiance public (affichés sur le profil
-- professionnel) : lecture ouverte à tout utilisateur connecté.
-- L'écriture passe exclusivement par submit_review().
create policy "reviews_select_authenticated"
  on public.reviews for select
  to authenticated
  using (true);

create policy "reviews_admin_write"
  on public.reviews for all
  using (public.is_admin())
  with check (public.is_admin());

-- disputes ----------------------------------------------------
create policy "disputes_select_involved_or_admin"
  on public.disputes for select
  using (
    opened_by = auth.uid()
    or against_profile_id = auth.uid()
    or public.is_admin()
  );

create policy "disputes_admin_write"
  on public.disputes for all
  using (public.is_admin())
  with check (public.is_admin());

-- dispute_evidence ----------------------------------------------------
create policy "dispute_evidence_select_involved_or_admin"
  on public.dispute_evidence for select
  using (
    public.is_admin()
    or uploaded_by = auth.uid()
    or exists (
      select 1 from public.disputes d
      where d.id = dispute_evidence.dispute_id
        and (d.opened_by = auth.uid() or d.against_profile_id = auth.uid())
    )
  );

create policy "dispute_evidence_admin_write"
  on public.dispute_evidence for all
  using (public.is_admin())
  with check (public.is_admin());

-- worker_skills — extension Phase 3 ----------------------------------------------------
-- Nécessaire pour la page profil public professionnel (section 15) :
-- policy additive, n'altère pas la policy Phase 1 "own or admin".
create policy "worker_skills_select_public_verified"
  on public.worker_skills for select
  using (
    exists (
      select 1 from public.workers w
      join public.profiles p on p.id = w.profile_id
      where w.id = worker_skills.worker_id
        and w.verification_status = 'verified'
        and p.account_status = 'active'
    )
  );
