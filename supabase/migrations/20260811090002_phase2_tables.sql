-- NEYA — Phase 2 : tables (disponibilités, localisation, demandes, missions)
-- ============================================================

-- availability_slots ----------------------------------------------------
-- Créneaux hebdomadaires récurrents. Heures stockées en heure locale
-- (Cameroun, UTC+1 toute l'année, pas de changement d'heure) — pas de
-- fuseau horaire nécessaire pour la Phase 2.
create table public.availability_slots (
  id uuid primary key default gen_random_uuid(),
  worker_id uuid not null references public.workers (id) on delete cascade,
  weekday smallint not null,
  start_time time not null,
  end_time time not null,
  status public.availability_status not null default 'available',
  is_recurring boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint availability_slots_weekday_check check (weekday between 0 and 6),
  constraint availability_slots_time_range_check check (end_time > start_time)
);

create index availability_slots_worker_id_idx on public.availability_slots (worker_id);
create index availability_slots_weekday_idx on public.availability_slots (weekday);

-- worker_presence ----------------------------------------------------
-- Statut instantané, une seule ligne par worker.
create table public.worker_presence (
  worker_id uuid primary key references public.workers (id) on delete cascade,
  status public.worker_presence_status not null default 'unavailable',
  updated_at timestamptz not null default now()
);

-- worker_locations ----------------------------------------------------
create table public.worker_locations (
  id uuid primary key default gen_random_uuid(),
  worker_id uuid not null unique references public.workers (id) on delete cascade,
  city text,
  district text,
  latitude numeric(9, 6),
  longitude numeric(9, 6),
  travel_radius_km integer,
  accepts_travel boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint worker_locations_radius_check check (
    travel_radius_km is null or travel_radius_km between 0 and 500
  ),
  constraint worker_locations_lat_check check (latitude is null or latitude between -90 and 90),
  constraint worker_locations_lng_check check (longitude is null or longitude between -180 and 180)
);

-- service_requests ----------------------------------------------------
create table public.service_requests (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.profiles (id) on delete cascade,
  category_id uuid references public.service_categories (id) on delete set null,
  title text not null,
  description text,
  address text,
  city text,
  district text,
  latitude numeric(9, 6),
  longitude numeric(9, 6),
  preferred_date date,
  preferred_time time,
  urgency public.request_urgency not null default 'normal',
  estimated_budget numeric(12, 2),
  status public.service_request_status not null default 'draft',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint service_requests_lat_check check (latitude is null or latitude between -90 and 90),
  constraint service_requests_lng_check check (longitude is null or longitude between -180 and 180),
  constraint service_requests_budget_check check (estimated_budget is null or estimated_budget >= 0)
);

comment on table public.service_requests is 'Demandes de service soumises par les clients.';

create index service_requests_client_id_idx on public.service_requests (client_id);
create index service_requests_category_id_idx on public.service_requests (category_id);
create index service_requests_status_idx on public.service_requests (status);
create index service_requests_city_idx on public.service_requests (city);

-- service_request_images ----------------------------------------------------
create table public.service_request_images (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.service_requests (id) on delete cascade,
  storage_path text not null,
  uploaded_at timestamptz not null default now()
);

create index service_request_images_request_id_idx on public.service_request_images (request_id);

-- missions ----------------------------------------------------
create table public.missions (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.service_requests (id) on delete cascade,
  worker_id uuid references public.workers (id) on delete set null,
  assigned_by uuid references public.profiles (id) on delete set null,
  status public.mission_status not null default 'assigned',
  assigned_at timestamptz not null default now(),
  accepted_at timestamptz,
  started_at timestamptz,
  completed_at timestamptz,
  cancelled_at timestamptz,
  completion_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.missions is 'Mission en cours pour une demande de service — reflète l''affectation active.';

create index missions_request_id_idx on public.missions (request_id);
create index missions_worker_id_idx on public.missions (worker_id);
create index missions_status_idx on public.missions (status);

-- mission_assignments ----------------------------------------------------
-- Historique append-only de toutes les propositions faites pour une
-- mission, y compris les refus — jamais écrasé.
create table public.mission_assignments (
  id uuid primary key default gen_random_uuid(),
  mission_id uuid not null references public.missions (id) on delete cascade,
  worker_id uuid not null references public.workers (id) on delete cascade,
  assigned_at timestamptz not null default now(),
  response public.assignment_response not null default 'pending',
  responded_at timestamptz,
  reason text
);

create index mission_assignments_mission_id_idx on public.mission_assignments (mission_id);
create index mission_assignments_worker_id_idx on public.mission_assignments (worker_id);

-- mission_events ----------------------------------------------------
-- Chronologie visible par l'admin, le client de la demande et le worker
-- affecté (contrairement à audit_logs, réservée à l'administration).
create table public.mission_events (
  id uuid primary key default gen_random_uuid(),
  mission_id uuid not null references public.missions (id) on delete cascade,
  event_type text not null,
  actor_profile_id uuid references public.profiles (id) on delete set null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index mission_events_mission_id_idx on public.mission_events (mission_id, created_at);

-- notifications ----------------------------------------------------
-- In-app uniquement (pas d'email, pas de push) — voir README Phase 2.
create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles (id) on delete cascade,
  type public.notification_type not null,
  title text not null,
  body text,
  related_entity_type text,
  related_entity_id uuid,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create index notifications_profile_id_idx on public.notifications (profile_id, created_at desc);
create index notifications_unread_idx on public.notifications (profile_id) where read_at is null;
