-- NEYAM — Phase 5 : messagerie, localisation, favoris, recherches, paramètres
-- ============================================================

-- worker_location_shares ----------------------------------------------------
-- Partage de position optionnel pendant une mission active. Une seule ligne
-- « active » par mission (garde-fou index unique partiel) ; la position
-- n'est jamais conservée indéfiniment : `expires_at` court (30 minutes,
-- reconduit à chaque mise à jour) et `expire_old_location_shares()`
-- (fonction Phase 5, admin/maintenance) purge les partages expirés.
create table public.worker_location_shares (
  id uuid primary key default gen_random_uuid(),
  worker_id uuid not null references public.workers (id) on delete cascade,
  mission_id uuid not null references public.missions (id) on delete cascade,
  latitude numeric not null,
  longitude numeric not null,
  status public.location_share_status not null default 'active',
  started_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '30 minutes'
);

create index worker_location_shares_mission_id_idx on public.worker_location_shares (mission_id);
create unique index worker_location_shares_one_active_idx
  on public.worker_location_shares (mission_id)
  where status = 'active';

-- conversations ----------------------------------------------------
-- Une conversation par mission : worker et client ne peuvent échanger qu'à
-- propos d'une mission commune. L'admin peut toujours intervenir (accès
-- total via RLS `is_admin()`), notamment en cas de litige.
create table public.conversations (
  id uuid primary key default gen_random_uuid(),
  mission_id uuid not null unique references public.missions (id) on delete cascade,
  created_at timestamptz not null default now()
);

create table public.conversation_participants (
  conversation_id uuid not null references public.conversations (id) on delete cascade,
  profile_id uuid not null references public.profiles (id) on delete cascade,
  last_read_at timestamptz,
  primary key (conversation_id, profile_id)
);

create table public.conversation_messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations (id) on delete cascade,
  sender_profile_id uuid not null references public.profiles (id) on delete cascade,
  body text not null check (char_length(trim(body)) > 0),
  created_at timestamptz not null default now()
);

create index conversation_messages_conversation_id_idx on public.conversation_messages (conversation_id, created_at);

create table public.message_attachments (
  id uuid primary key default gen_random_uuid(),
  message_id uuid not null references public.conversation_messages (id) on delete cascade,
  storage_path text not null,
  file_name text,
  created_at timestamptz not null default now()
);

create index message_attachments_message_id_idx on public.message_attachments (message_id);

-- client_favorite_workers ----------------------------------------------------
create table public.client_favorite_workers (
  client_id uuid not null references public.profiles (id) on delete cascade,
  worker_id uuid not null references public.workers (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (client_id, worker_id)
);

-- saved_searches ----------------------------------------------------
create table public.saved_searches (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles (id) on delete cascade,
  name text not null,
  query jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index saved_searches_profile_id_idx on public.saved_searches (profile_id);

-- login_history ----------------------------------------------------
create table public.login_history (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles (id) on delete cascade,
  user_agent text,
  created_at timestamptz not null default now()
);

create index login_history_profile_id_idx on public.login_history (profile_id, created_at desc);

-- user_settings ----------------------------------------------------
create table public.user_settings (
  profile_id uuid primary key references public.profiles (id) on delete cascade,
  language text not null default 'fr',
  notify_email boolean not null default true,
  notify_push boolean not null default true,
  privacy_show_phone boolean not null default false,
  updated_at timestamptz not null default now()
);

-- platform_settings ----------------------------------------------------
-- Configuration générale (clé/valeur), gérée exclusivement par l'admin.
create table public.platform_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now(),
  updated_by uuid references public.profiles (id) on delete set null
);

create trigger before_worker_location_shares_update
  before update on public.worker_location_shares
  for each row execute function public.set_updated_at();

create trigger before_user_settings_update
  before update on public.user_settings
  for each row execute function public.set_updated_at();

create trigger before_platform_settings_update
  before update on public.platform_settings
  for each row execute function public.set_updated_at();
