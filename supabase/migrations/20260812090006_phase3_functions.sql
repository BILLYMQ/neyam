-- NEYA — Phase 3 : fonctions serveur (tarification, devis, paiements,
-- revenus, versements, avis, litiges)
-- ============================================================
-- Même architecture que la Phase 2 : toute écriture sensible passe par une
-- fonction SECURITY DEFINER dédiée (jamais d'UPDATE direct autorisé côté
-- client/worker via RLS). Chaque fonction reçoit un `revoke all ... from
-- public, anon, authenticated` explicite avant tout grant ciblé — leçon
-- des Phases 1 et 2 : un simple `revoke ... from public` ne suffit pas
-- toujours, certains grants sont accordés directement aux rôles par
-- Supabase (ALTER DEFAULT PRIVILEGES) indépendamment du pseudo-rôle
-- PUBLIC.

-- calculate_commission() ---------------------------------------------------
create or replace function public.calculate_commission(p_amount integer, p_category_id uuid default null)
returns table(neya_fee integer, worker_amount integer)
language plpgsql
security definer
set search_path = public
stable
as $$
declare
  v_rule public.commission_rules;
  v_fee integer;
begin
  if p_amount is null or p_amount < 0 then
    raise exception 'Montant invalide pour le calcul de la commission.';
  end if;

  if p_category_id is not null then
    select * into v_rule from public.commission_rules
    where is_active and category_id = p_category_id
    order by created_at desc limit 1;
  end if;

  if v_rule.id is null then
    select * into v_rule from public.commission_rules
    where is_active and category_id is null
    order by created_at desc limit 1;
  end if;

  if v_rule.id is null then
    raise exception 'Aucune règle de commission active. Contactez un administrateur.';
  end if;

  if v_rule.commission_type = 'percentage' then
    v_fee := round(p_amount * v_rule.percentage_bps / 10000.0)::integer;
  else
    v_fee := least(v_rule.fixed_amount, p_amount);
  end if;

  v_fee := greatest(0, least(v_fee, p_amount));

  return query select v_fee, p_amount - v_fee;
end;
$$;

revoke all on function public.calculate_commission(integer, uuid) from public, anon, authenticated;

-- worker_rating_stats() ---------------------------------------------------
-- Score bayésien : évite qu'un professionnel neuf avec un seul avis 5/5
-- ne dépasse un professionnel établi avec 100 avis à 4,9. Prior neutre
-- m=4.0, poids C=10 (équivalent à 10 avis « virtuels » à 4.0).
create or replace function public.worker_rating_stats(p_worker_id uuid)
returns table(avg_rating numeric, review_count integer, bayesian_score numeric)
language sql
security definer
set search_path = public
stable
as $$
  select
    coalesce(avg(r.rating), 0)::numeric(3,2),
    count(r.id)::integer,
    ((10 * 4.0 + coalesce(sum(r.rating), 0)) / (10 + count(r.id)))::numeric(3,2)
  from public.workers w
  left join public.reviews r on r.reviewed_profile_id = w.profile_id
  where w.id = p_worker_id;
$$;

revoke all on function public.worker_rating_stats(uuid) from public, anon, authenticated;

-- get_worker_public_profile() ---------------------------------------------------
-- Expose uniquement les champs autorisés pour un profil public (jamais
-- CNI/passeport/documents/téléphone/email — voir section 15 du brief).
create or replace function public.get_worker_public_profile(p_worker_id uuid)
returns table(
  worker_id uuid,
  first_name text,
  professional_title text,
  bio text,
  years_experience integer,
  city text,
  district text,
  verification_status public.worker_verification_status,
  can_travel boolean,
  missions_completed integer,
  avg_rating numeric,
  review_count integer
)
language plpgsql
security definer
set search_path = public
stable
as $$
begin
  return query
  select
    w.id,
    p.first_name,
    w.professional_title,
    w.bio,
    w.years_experience,
    coalesce(wl.city, p.city),
    coalesce(wl.district, p.district),
    w.verification_status,
    w.can_travel,
    (select count(*)::integer from public.missions m where m.worker_id = w.id and m.status = 'completed'),
    rs.avg_rating,
    rs.review_count
  from public.workers w
  join public.profiles p on p.id = w.profile_id
  left join public.worker_locations wl on wl.worker_id = w.id
  cross join lateral public.worker_rating_stats(w.id) rs
  where w.id = p_worker_id
    and w.verification_status = 'verified'
    and p.account_status = 'active';
end;
$$;

revoke all on function public.get_worker_public_profile(uuid) from public, anon, authenticated;
grant execute on function public.get_worker_public_profile(uuid) to authenticated;

-- create_quote() — admin uniquement ---------------------------------------------------
create or replace function public.create_quote(
  p_request_id uuid,
  p_amount integer,
  p_description text default null,
  p_valid_until date default null
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_request public.service_requests;
  v_quote_id uuid;
  v_quote_number text;
  v_mission_id uuid;
begin
  if not public.is_admin() then
    raise exception 'Action réservée aux administrateurs.';
  end if;

  select * into v_request from public.service_requests where id = p_request_id;
  if v_request.id is null then
    raise exception 'Demande introuvable.';
  end if;
  if p_amount is null or p_amount <= 0 then
    raise exception 'Le montant du devis doit être positif.';
  end if;

  v_quote_number := public.next_quote_number();

  insert into public.quotes (quote_number, service_request_id, client_id, amount, description, status, valid_until, created_by)
  values (v_quote_number, p_request_id, v_request.client_id, p_amount, p_description, 'sent', p_valid_until, auth.uid())
  returning id into v_quote_id;

  select id into v_mission_id from public.missions
  where request_id = p_request_id and status not in ('completed', 'cancelled')
  order by created_at desc limit 1;

  if v_mission_id is not null then
    perform public.log_mission_event(v_mission_id, 'quote_sent', jsonb_build_object('quote_id', v_quote_id, 'amount', p_amount));
  end if;

  perform public.notify(v_request.client_id, 'quote_available', 'Nouveau devis disponible', v_quote_number, 'quote', v_quote_id);
  perform public.log_audit('quote_created', 'quote', v_quote_id, jsonb_build_object('request_id', p_request_id, 'amount', p_amount));

  return v_quote_id;
end;
$$;

revoke all on function public.create_quote(uuid, integer, text, date) from public, anon, authenticated;
grant execute on function public.create_quote(uuid, integer, text, date) to authenticated;

-- respond_to_quote() — client propriétaire uniquement ---------------------------------------------------
create or replace function public.respond_to_quote(p_quote_id uuid, p_accept boolean)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_quote public.quotes;
  v_mission_id uuid;
begin
  select * into v_quote from public.quotes where id = p_quote_id;
  if v_quote.id is null then
    raise exception 'Devis introuvable.';
  end if;
  if v_quote.client_id is distinct from auth.uid() then
    raise exception 'Action non autorisée.';
  end if;
  if v_quote.status <> 'sent' then
    raise exception 'Ce devis ne peut plus être accepté ou refusé.';
  end if;
  if v_quote.valid_until is not null and v_quote.valid_until < current_date then
    update public.quotes set status = 'expired' where id = p_quote_id;
    raise exception 'Ce devis a expiré.';
  end if;

  update public.quotes
  set status = case when p_accept then 'accepted' else 'rejected' end,
      accepted_at = case when p_accept then now() else accepted_at end,
      rejected_at = case when not p_accept then now() else rejected_at end
  where id = p_quote_id;

  select id into v_mission_id from public.missions
  where request_id = v_quote.service_request_id and status not in ('completed', 'cancelled')
  order by created_at desc limit 1;

  if p_accept then
    if v_mission_id is not null then
      update public.missions set pricing_type = 'quote', quoted_amount = v_quote.amount where id = v_mission_id;
      perform public.log_mission_event(v_mission_id, 'quote_accepted', jsonb_build_object('quote_id', p_quote_id));
    end if;
    perform public.log_audit('quote_accepted', 'quote', p_quote_id, '{}'::jsonb);
  else
    if v_mission_id is not null then
      perform public.log_mission_event(v_mission_id, 'quote_rejected', jsonb_build_object('quote_id', p_quote_id));
    end if;
    perform public.log_audit('quote_rejected', 'quote', p_quote_id, '{}'::jsonb);
  end if;
end;
$$;

revoke all on function public.respond_to_quote(uuid, boolean) from public, anon, authenticated;
grant execute on function public.respond_to_quote(uuid, boolean) to authenticated;

-- record_payment() — admin uniquement ---------------------------------------------------
-- Cœur du moteur financier : jamais appelable par le client ou le worker.
-- Idempotent par mission (index unique payments_one_paid_per_mission_idx
-- + contrainte worker_earnings_mission_unique) : un double appel
-- concurrent échoue proprement sur la seconde tentative.
create or replace function public.record_payment(
  p_mission_id uuid,
  p_method public.payment_method,
  p_amount integer,
  p_external_reference text default null,
  p_paid_at timestamptz default now(),
  p_comment text default null
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_mission public.missions;
  v_category_id uuid;
  v_client_id uuid;
  v_worker_profile_id uuid;
  v_payment_id uuid;
  v_payment_number text;
  v_invoice_number text;
  v_neya_fee integer;
  v_worker_amount integer;
begin
  if not public.is_admin() then
    raise exception 'Action réservée aux administrateurs.';
  end if;

  select * into v_mission from public.missions where id = p_mission_id;
  if v_mission.id is null then
    raise exception 'Mission introuvable.';
  end if;
  if v_mission.status <> 'completed' then
    raise exception 'Seule une mission terminée peut être payée.';
  end if;
  if p_amount is null or p_amount <= 0 then
    raise exception 'Le montant doit être positif.';
  end if;
  if exists (select 1 from public.payments where mission_id = p_mission_id and status = 'paid') then
    raise exception 'Un paiement a déjà été enregistré pour cette mission.';
  end if;

  select category_id, client_id into v_category_id, v_client_id
  from public.service_requests where id = v_mission.request_id;

  select profile_id into v_worker_profile_id from public.workers where id = v_mission.worker_id;

  select cc.neya_fee, cc.worker_amount into v_neya_fee, v_worker_amount
  from public.calculate_commission(p_amount, v_category_id) cc;

  v_payment_number := public.next_payment_number();

  begin
    insert into public.payments (payment_number, mission_id, client_id, amount, method, external_reference, status, paid_at, recorded_by)
    values (v_payment_number, p_mission_id, v_client_id, p_amount, p_method, p_external_reference, 'paid', p_paid_at, auth.uid())
    returning id into v_payment_id;
  exception when unique_violation then
    raise exception 'Un paiement a déjà été enregistré pour cette mission.';
  end;

  update public.missions
  set final_amount = p_amount,
      neya_fee = v_neya_fee,
      worker_amount = v_worker_amount,
      payment_status = 'paid',
      pricing_type = coalesce(pricing_type, 'fixed')
  where id = p_mission_id;

  insert into public.worker_earnings (worker_id, mission_id, payment_id, gross_amount, neya_fee, net_amount, status, available_at)
  values (v_mission.worker_id, p_mission_id, v_payment_id, p_amount, v_neya_fee, v_worker_amount, 'available', now());

  v_invoice_number := public.next_invoice_number();
  insert into public.invoices (invoice_number, client_id, mission_id, subtotal, total, status, issued_at, paid_at)
  values (v_invoice_number, v_client_id, p_mission_id, p_amount, p_amount, 'paid', now(), now());

  perform public.log_mission_event(p_mission_id, 'payment_recorded', jsonb_build_object('amount', p_amount, 'method', p_method));
  perform public.log_mission_event(p_mission_id, 'payment_confirmed', jsonb_build_object('payment_id', v_payment_id));

  perform public.notify(v_client_id, 'payment_confirmed', 'Paiement confirmé', 'Votre paiement a bien été enregistré.', 'payment', v_payment_id);
  perform public.notify(v_client_id, 'mission_paid', 'Mission payée', null, 'mission', p_mission_id);
  perform public.notify(v_worker_profile_id, 'earning_available', 'Revenu disponible', 'Un nouveau revenu est disponible.', 'mission', p_mission_id);

  perform public.log_audit('payment_recorded', 'payment', v_payment_id,
    jsonb_build_object('mission_id', p_mission_id, 'amount', p_amount, 'method', p_method,
      'reference', p_external_reference, 'comment', p_comment));

  return v_payment_id;
end;
$$;

revoke all on function public.record_payment(uuid, public.payment_method, integer, text, timestamptz, text) from public, anon, authenticated;
grant execute on function public.record_payment(uuid, public.payment_method, integer, text, timestamptz, text) to authenticated;

-- record_payout() — admin uniquement ---------------------------------------------------
-- Réclame atomiquement TOUS les revenus `available` du professionnel via
-- un UPDATE...WHERE status='available' : les verrous ligne de PostgreSQL
-- garantissent qu'un second appel concurrent ne peut réclamer les mêmes
-- lignes (double versement impossible).
create or replace function public.record_payout(
  p_worker_id uuid,
  p_method public.payment_method,
  p_destination_masked text default null,
  p_external_reference text default null,
  p_comment text default null
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_payout_id uuid;
  v_payout_number text;
  v_total integer;
  v_worker_profile_id uuid;
  v_mission_id uuid;
  v_mission_ids uuid[];
begin
  if not public.is_admin() then
    raise exception 'Action réservée aux administrateurs.';
  end if;

  select profile_id into v_worker_profile_id from public.workers where id = p_worker_id;
  if v_worker_profile_id is null then
    raise exception 'Travailleur introuvable.';
  end if;

  v_payout_number := public.next_payout_number();

  insert into public.worker_payouts (payout_number, worker_id, amount, method, destination_masked, status, external_reference, processed_by, processed_at)
  values (v_payout_number, p_worker_id, 0, p_method, p_destination_masked, 'paid', p_external_reference, auth.uid(), now())
  returning id into v_payout_id;

  with claimed as (
    update public.worker_earnings
    set status = 'paid', paid_at = now(), payout_id = v_payout_id
    where worker_id = p_worker_id and status = 'available'
    returning net_amount, mission_id
  )
  select coalesce(sum(net_amount), 0), coalesce(array_agg(mission_id), array[]::uuid[])
  into v_total, v_mission_ids
  from claimed;

  if v_total = 0 then
    raise exception 'Aucun revenu disponible pour ce professionnel.';
  end if;

  update public.worker_payouts set amount = v_total where id = v_payout_id;

  foreach v_mission_id in array v_mission_ids loop
    perform public.log_mission_event(v_mission_id, 'payout_processed', jsonb_build_object('payout_id', v_payout_id));
  end loop;

  perform public.notify(v_worker_profile_id, 'payout_completed', 'Versement effectué', v_payout_number, 'worker_payout', v_payout_id);
  perform public.log_audit('payout_processed', 'worker_payout', v_payout_id,
    jsonb_build_object('worker_id', p_worker_id, 'amount', v_total, 'method', p_method, 'comment', p_comment));

  return v_payout_id;
end;
$$;

revoke all on function public.record_payout(uuid, public.payment_method, text, text, text) from public, anon, authenticated;
grant execute on function public.record_payout(uuid, public.payment_method, text, text, text) to authenticated;

-- set_earning_hold() — admin uniquement ---------------------------------------------------
create or replace function public.set_earning_hold(p_mission_id uuid, p_hold boolean, p_reason text default null)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_earning public.worker_earnings;
begin
  if not public.is_admin() then
    raise exception 'Action réservée aux administrateurs.';
  end if;

  select * into v_earning from public.worker_earnings where mission_id = p_mission_id;
  if v_earning.id is null then
    raise exception 'Aucun revenu trouvé pour cette mission.';
  end if;
  if v_earning.status = 'paid' then
    raise exception 'Ce revenu a déjà été versé, il ne peut plus être modifié.';
  end if;
  if v_earning.status = 'cancelled' then
    raise exception 'Ce revenu est annulé.';
  end if;

  update public.worker_earnings
  set status = case when p_hold then 'held' else 'available' end
  where id = v_earning.id;

  perform public.log_mission_event(p_mission_id, case when p_hold then 'earning_held' else 'earning_released' end,
    jsonb_build_object('reason', p_reason));
  perform public.log_audit('financial_adjustment', 'worker_earning', v_earning.id,
    jsonb_build_object('action', case when p_hold then 'hold' else 'release' end, 'reason', p_reason));
end;
$$;

revoke all on function public.set_earning_hold(uuid, boolean, text) from public, anon, authenticated;
grant execute on function public.set_earning_hold(uuid, boolean, text) to authenticated;

-- submit_review() — participant de la mission uniquement ---------------------------------------------------
create or replace function public.submit_review(
  p_mission_id uuid,
  p_reviewed_profile_id uuid,
  p_rating smallint,
  p_comment text default null
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_mission public.missions;
  v_worker_profile_id uuid;
  v_client_id uuid;
  v_review_id uuid;
begin
  select * into v_mission from public.missions where id = p_mission_id;
  if v_mission.id is null then
    raise exception 'Mission introuvable.';
  end if;
  if v_mission.status <> 'completed' then
    raise exception 'Seule une mission terminée peut être évaluée.';
  end if;
  if p_rating < 1 or p_rating > 5 then
    raise exception 'La note doit être comprise entre 1 et 5.';
  end if;

  select profile_id into v_worker_profile_id from public.workers where id = v_mission.worker_id;
  select client_id into v_client_id from public.service_requests where id = v_mission.request_id;

  if auth.uid() = v_worker_profile_id then
    if p_reviewed_profile_id is distinct from v_client_id then
      raise exception 'Vous ne pouvez évaluer que le client de cette mission.';
    end if;
  elsif auth.uid() = v_client_id then
    if p_reviewed_profile_id is distinct from v_worker_profile_id then
      raise exception 'Vous ne pouvez évaluer que le professionnel de cette mission.';
    end if;
  else
    raise exception 'Vous ne faites pas partie de cette mission.';
  end if;

  insert into public.reviews (mission_id, reviewer_profile_id, reviewed_profile_id, rating, comment)
  values (p_mission_id, auth.uid(), p_reviewed_profile_id, p_rating, p_comment)
  returning id into v_review_id;

  perform public.log_mission_event(p_mission_id, 'review_submitted', jsonb_build_object('rating', p_rating));
  perform public.notify(p_reviewed_profile_id, 'new_review', 'Nouvel avis reçu', p_comment, 'review', v_review_id);
  perform public.log_audit('review_created', 'review', v_review_id,
    jsonb_build_object('mission_id', p_mission_id, 'rating', p_rating));

  return v_review_id;
exception
  when unique_violation then
    raise exception 'Vous avez déjà évalué cette personne pour cette mission.';
end;
$$;

revoke all on function public.submit_review(uuid, uuid, smallint, text) from public, anon, authenticated;
grant execute on function public.submit_review(uuid, uuid, smallint, text) to authenticated;

-- open_dispute() — participant de la mission uniquement ---------------------------------------------------
create or replace function public.open_dispute(
  p_mission_id uuid,
  p_against_profile_id uuid,
  p_category public.dispute_category,
  p_description text,
  p_priority public.dispute_priority default 'normal'
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_mission public.missions;
  v_worker_profile_id uuid;
  v_client_id uuid;
  v_dispute_id uuid;
begin
  select * into v_mission from public.missions where id = p_mission_id;
  if v_mission.id is null then
    raise exception 'Mission introuvable.';
  end if;

  select profile_id into v_worker_profile_id from public.workers where id = v_mission.worker_id;
  select client_id into v_client_id from public.service_requests where id = v_mission.request_id;

  if auth.uid() is distinct from v_worker_profile_id and auth.uid() is distinct from v_client_id then
    raise exception 'Vous ne faites pas partie de cette mission.';
  end if;
  if p_against_profile_id is distinct from v_worker_profile_id and p_against_profile_id is distinct from v_client_id then
    raise exception 'Destinataire du litige invalide.';
  end if;
  if p_against_profile_id = auth.uid() then
    raise exception 'Vous ne pouvez pas ouvrir un litige contre vous-même.';
  end if;
  if coalesce(trim(p_description), '') = '' then
    raise exception 'Une description est requise.';
  end if;

  insert into public.disputes (mission_id, opened_by, against_profile_id, category, description, priority)
  values (p_mission_id, auth.uid(), p_against_profile_id, p_category, p_description, p_priority)
  returning id into v_dispute_id;

  perform public.log_mission_event(p_mission_id, 'dispute_opened', jsonb_build_object('category', p_category));
  perform public.notify(p_against_profile_id, 'dispute_opened', 'Un litige a été ouvert vous concernant', p_description, 'dispute', v_dispute_id);

  insert into public.notifications (profile_id, type, title, body, related_entity_type, related_entity_id)
  select id, 'dispute_opened', 'Nouveau litige à examiner', p_description, 'dispute', v_dispute_id
  from public.profiles where role = 'admin';

  perform public.log_audit('dispute_opened', 'dispute', v_dispute_id,
    jsonb_build_object('mission_id', p_mission_id, 'category', p_category));

  return v_dispute_id;
end;
$$;

revoke all on function public.open_dispute(uuid, uuid, public.dispute_category, text, public.dispute_priority) from public, anon, authenticated;
grant execute on function public.open_dispute(uuid, uuid, public.dispute_category, text, public.dispute_priority) to authenticated;

-- add_dispute_evidence() — participants du litige et admin ---------------------------------------------------
create or replace function public.add_dispute_evidence(
  p_dispute_id uuid,
  p_storage_path text,
  p_evidence_type public.evidence_type default 'other'
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_dispute public.disputes;
  v_evidence_id uuid;
begin
  select * into v_dispute from public.disputes where id = p_dispute_id;
  if v_dispute.id is null then
    raise exception 'Litige introuvable.';
  end if;
  if not (
    public.is_admin()
    or auth.uid() = v_dispute.opened_by
    or auth.uid() = v_dispute.against_profile_id
  ) then
    raise exception 'Action non autorisée.';
  end if;

  insert into public.dispute_evidence (dispute_id, uploaded_by, storage_path, evidence_type)
  values (p_dispute_id, auth.uid(), p_storage_path, p_evidence_type)
  returning id into v_evidence_id;

  perform public.log_audit('dispute_evidence_added', 'dispute', p_dispute_id,
    jsonb_build_object('evidence_type', p_evidence_type));

  return v_evidence_id;
end;
$$;

revoke all on function public.add_dispute_evidence(uuid, text, public.evidence_type) from public, anon, authenticated;
grant execute on function public.add_dispute_evidence(uuid, text, public.evidence_type) to authenticated;

-- resolve_dispute() — admin uniquement ---------------------------------------------------
create or replace function public.resolve_dispute(
  p_dispute_id uuid,
  p_status public.dispute_status,
  p_resolution text default null,
  p_release_earning boolean default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_dispute public.disputes;
begin
  if not public.is_admin() then
    raise exception 'Action réservée aux administrateurs.';
  end if;

  select * into v_dispute from public.disputes where id = p_dispute_id;
  if v_dispute.id is null then
    raise exception 'Litige introuvable.';
  end if;
  if v_dispute.status in ('resolved', 'rejected', 'cancelled') then
    raise exception 'Ce litige est déjà clôturé.';
  end if;

  update public.disputes
  set status = p_status,
      resolution = coalesce(p_resolution, resolution),
      resolved_by = case when p_status in ('resolved', 'rejected', 'cancelled') then auth.uid() else resolved_by end,
      resolved_at = case when p_status in ('resolved', 'rejected', 'cancelled') then now() else resolved_at end
  where id = p_dispute_id;

  if p_status in ('resolved', 'rejected', 'cancelled') then
    perform public.log_mission_event(v_dispute.mission_id, 'dispute_resolved',
      jsonb_build_object('status', p_status, 'resolution', p_resolution));
    perform public.notify(v_dispute.opened_by, 'dispute_resolved', 'Litige résolu', p_resolution, 'dispute', p_dispute_id);
    perform public.notify(v_dispute.against_profile_id, 'dispute_resolved', 'Litige résolu', p_resolution, 'dispute', p_dispute_id);
  end if;

  if p_release_earning is not null then
    perform public.set_earning_hold(v_dispute.mission_id, not p_release_earning,
      'Résolution du litige ' || p_dispute_id::text);
  end if;

  perform public.log_audit('dispute_resolved', 'dispute', p_dispute_id, jsonb_build_object('status', p_status));
end;
$$;

revoke all on function public.resolve_dispute(uuid, public.dispute_status, text, boolean) from public, anon, authenticated;
grant execute on function public.resolve_dispute(uuid, public.dispute_status, text, boolean) to authenticated;
