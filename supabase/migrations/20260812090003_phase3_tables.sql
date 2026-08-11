-- NEYA — Phase 3 : tables financières et de confiance
-- ============================================================
-- Tous les montants sont des `integer` (FCFA — pas de sous-unité, donc pas
-- de flottant, arithmétique exacte garantie par PostgreSQL).

-- Extension additive de `missions` (Phase 2) ----------------------------
alter table public.missions
  add column pricing_type public.pricing_type,
  add column quoted_amount integer,
  add column final_amount integer,
  add column currency text not null default 'XAF',
  add column worker_amount integer,
  add column neya_fee integer,
  add column payment_status public.mission_payment_status not null default 'unpaid',
  add constraint missions_quoted_amount_check check (quoted_amount is null or quoted_amount >= 0),
  add constraint missions_final_amount_check check (final_amount is null or final_amount >= 0),
  add constraint missions_worker_amount_check check (worker_amount is null or worker_amount >= 0),
  add constraint missions_neya_fee_check check (neya_fee is null or neya_fee >= 0);

-- commission_rules ----------------------------------------------------
-- Commission administrable sans redéploiement. `percentage_bps` est en
-- points de base (1500 = 15,00 %) pour rester en entier. Une règle liée à
-- une catégorie prime sur la règle globale (category_id null).
create table public.commission_rules (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  commission_type public.commission_type not null default 'percentage',
  percentage_bps integer,
  fixed_amount integer,
  category_id uuid references public.service_categories (id) on delete set null,
  is_active boolean not null default true,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint commission_rules_percentage_check check (
    (commission_type = 'percentage' and percentage_bps between 0 and 10000 and fixed_amount is null)
    or (commission_type = 'fixed' and fixed_amount >= 0 and percentage_bps is null)
  )
);

create index commission_rules_category_id_idx on public.commission_rules (category_id);
create unique index commission_rules_one_active_global_idx
  on public.commission_rules (commission_type)
  where is_active and category_id is null;

-- quotes ----------------------------------------------------
create table public.quotes (
  id uuid primary key default gen_random_uuid(),
  quote_number text not null unique,
  service_request_id uuid not null references public.service_requests (id) on delete cascade,
  client_id uuid not null references public.profiles (id) on delete cascade,
  amount integer not null check (amount >= 0),
  currency text not null default 'XAF',
  description text,
  status public.quote_status not null default 'draft',
  valid_until date,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  accepted_at timestamptz,
  rejected_at timestamptz
);

create index quotes_service_request_id_idx on public.quotes (service_request_id);
create index quotes_client_id_idx on public.quotes (client_id);
create index quotes_status_idx on public.quotes (status);

-- payments ----------------------------------------------------
create table public.payments (
  id uuid primary key default gen_random_uuid(),
  payment_number text not null unique,
  mission_id uuid not null references public.missions (id) on delete cascade,
  client_id uuid not null references public.profiles (id) on delete cascade,
  amount integer not null check (amount > 0),
  currency text not null default 'XAF',
  method public.payment_method not null,
  provider text,
  external_reference text,
  status public.payment_status not null default 'pending',
  paid_at timestamptz,
  recorded_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index payments_mission_id_idx on public.payments (mission_id);
create index payments_client_id_idx on public.payments (client_id);
create index payments_status_idx on public.payments (status);
-- Un seul paiement confirmé par mission : garde-fou anti double-paiement
-- au niveau base de données (voir aussi record_payment()).
create unique index payments_one_paid_per_mission_idx
  on public.payments (mission_id)
  where status = 'paid';

-- worker_payouts ----------------------------------------------------
create table public.worker_payouts (
  id uuid primary key default gen_random_uuid(),
  payout_number text not null unique,
  worker_id uuid not null references public.workers (id) on delete cascade,
  amount integer not null check (amount >= 0),
  currency text not null default 'XAF',
  method public.payment_method not null,
  destination_masked text,
  status public.payout_status not null default 'pending',
  external_reference text,
  processed_by uuid references public.profiles (id) on delete set null,
  processed_at timestamptz,
  created_at timestamptz not null default now()
);

create index worker_payouts_worker_id_idx on public.worker_payouts (worker_id);
create index worker_payouts_status_idx on public.worker_payouts (status);

-- worker_earnings ----------------------------------------------------
create table public.worker_earnings (
  id uuid primary key default gen_random_uuid(),
  worker_id uuid not null references public.workers (id) on delete cascade,
  mission_id uuid not null references public.missions (id) on delete cascade,
  payment_id uuid references public.payments (id) on delete set null,
  gross_amount integer not null check (gross_amount >= 0),
  neya_fee integer not null check (neya_fee >= 0),
  net_amount integer not null check (net_amount >= 0),
  currency text not null default 'XAF',
  status public.earning_status not null default 'pending',
  available_at timestamptz,
  paid_at timestamptz,
  payout_id uuid references public.worker_payouts (id) on delete set null,
  created_at timestamptz not null default now(),
  constraint worker_earnings_split_check check (gross_amount = neya_fee + net_amount),
  constraint worker_earnings_mission_unique unique (mission_id)
);

create index worker_earnings_worker_id_idx on public.worker_earnings (worker_id);
create index worker_earnings_status_idx on public.worker_earnings (status);
create index worker_earnings_payout_id_idx on public.worker_earnings (payout_id);

-- invoices ----------------------------------------------------
create table public.invoices (
  id uuid primary key default gen_random_uuid(),
  invoice_number text not null unique,
  client_id uuid not null references public.profiles (id) on delete cascade,
  mission_id uuid not null references public.missions (id) on delete cascade,
  subtotal integer not null check (subtotal >= 0),
  total integer not null check (total >= 0),
  currency text not null default 'XAF',
  status public.invoice_status not null default 'draft',
  issued_at timestamptz,
  due_at timestamptz,
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  constraint invoices_mission_unique unique (mission_id)
);

create index invoices_client_id_idx on public.invoices (client_id);

-- reviews ----------------------------------------------------
create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  mission_id uuid not null references public.missions (id) on delete cascade,
  reviewer_profile_id uuid not null references public.profiles (id) on delete cascade,
  reviewed_profile_id uuid not null references public.profiles (id) on delete cascade,
  rating smallint not null check (rating between 1 and 5),
  comment text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint reviews_one_per_direction_per_mission unique (mission_id, reviewer_profile_id, reviewed_profile_id),
  constraint reviews_not_self check (reviewer_profile_id <> reviewed_profile_id)
);

create index reviews_reviewed_profile_id_idx on public.reviews (reviewed_profile_id);
create index reviews_mission_id_idx on public.reviews (mission_id);

-- disputes ----------------------------------------------------
create table public.disputes (
  id uuid primary key default gen_random_uuid(),
  mission_id uuid not null references public.missions (id) on delete cascade,
  opened_by uuid not null references public.profiles (id) on delete cascade,
  against_profile_id uuid not null references public.profiles (id) on delete cascade,
  category public.dispute_category not null,
  description text not null,
  status public.dispute_status not null default 'open',
  priority public.dispute_priority not null default 'normal',
  resolution text,
  resolved_by uuid references public.profiles (id) on delete set null,
  opened_at timestamptz not null default now(),
  resolved_at timestamptz
);

create index disputes_mission_id_idx on public.disputes (mission_id);
create index disputes_opened_by_idx on public.disputes (opened_by);
create index disputes_against_profile_id_idx on public.disputes (against_profile_id);
create index disputes_status_idx on public.disputes (status);

-- dispute_evidence ----------------------------------------------------
create table public.dispute_evidence (
  id uuid primary key default gen_random_uuid(),
  dispute_id uuid not null references public.disputes (id) on delete cascade,
  uploaded_by uuid not null references public.profiles (id) on delete cascade,
  storage_path text not null,
  evidence_type public.evidence_type not null default 'other',
  created_at timestamptz not null default now()
);

create index dispute_evidence_dispute_id_idx on public.dispute_evidence (dispute_id);

create trigger before_commission_rules_update
  before update on public.commission_rules
  for each row execute function public.set_updated_at();

create trigger before_payments_update
  before update on public.payments
  for each row execute function public.set_updated_at();

create trigger before_reviews_update
  before update on public.reviews
  for each row execute function public.set_updated_at();
