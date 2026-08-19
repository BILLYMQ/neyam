-- NEYAM — Phase 6.6 : messagerie emploi
-- ============================================================
-- Architecture PARALLÈLE à la messagerie mission (conversations/
-- conversation_messages, Phase 5), pas une généralisation : conversations.
-- mission_id est `not null unique`, la transformer en colonne polymorphe
-- toucherait une table déjà en production. Zéro risque : nouvelles tables
-- dédiées, même schéma / mêmes noms de fonctions RPC (préfixées job_).
-- Une conversation est toujours liée à une entité emploi précise (§10) —
-- jamais un chat libre.

create table public.job_conversations (
  id uuid primary key default gen_random_uuid(),
  related_type public.job_conversation_related_type not null,
  related_id uuid not null,
  created_at timestamptz not null default now(),
  unique (related_type, related_id)
);

create table public.job_conversation_participants (
  conversation_id uuid not null references public.job_conversations (id) on delete cascade,
  profile_id uuid not null references public.profiles (id) on delete cascade,
  last_read_at timestamptz,
  primary key (conversation_id, profile_id)
);

create table public.job_messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.job_conversations (id) on delete cascade,
  sender_profile_id uuid not null references public.profiles (id) on delete cascade,
  body text not null check (char_length(trim(body)) > 0),
  created_at timestamptz not null default now()
);

create index job_messages_conversation_id_idx on public.job_messages (conversation_id, created_at);

create table public.job_message_attachments (
  id uuid primary key default gen_random_uuid(),
  message_id uuid not null references public.job_messages (id) on delete cascade,
  storage_path text not null,
  file_name text,
  created_at timestamptz not null default now()
);

create index job_message_attachments_message_id_idx on public.job_message_attachments (message_id);

-- Helper anti-récursion, appris en Phase 5 (conversation_participants) :
-- une policy sur job_conversation_participants qui s'auto-référence en
-- sous-requête brute déclenche "infinite recursion detected in policy".
-- On l'écrit ici directement, avant même d'avoir vu l'erreur.
create or replace function public.is_job_conversation_participant(p_conversation_id uuid, p_profile_id uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.job_conversation_participants jcp
    where jcp.conversation_id = p_conversation_id and jcp.profile_id = p_profile_id
  );
$$;

revoke all on function public.is_job_conversation_participant(uuid, uuid) from public;
grant execute on function public.is_job_conversation_participant(uuid, uuid) to anon, authenticated;

alter table public.job_conversations enable row level security;
alter table public.job_conversation_participants enable row level security;
alter table public.job_messages enable row level security;
alter table public.job_message_attachments enable row level security;

create policy job_conversations_select on public.job_conversations
  for select to authenticated
  using (public.is_admin() or public.is_job_conversation_participant(id, auth.uid()));

create policy job_conversation_participants_select on public.job_conversation_participants
  for select to authenticated
  using (
    public.is_admin()
    or profile_id = auth.uid()
    or public.is_job_conversation_participant(conversation_id, auth.uid())
  );

create policy job_messages_select on public.job_messages
  for select to authenticated
  using (public.is_admin() or public.is_job_conversation_participant(conversation_id, auth.uid()));

create policy job_message_attachments_select on public.job_message_attachments
  for select to authenticated
  using (
    public.is_admin()
    or exists (
      select 1 from public.job_messages jm
      where jm.id = job_message_attachments.message_id
        and public.is_job_conversation_participant(jm.conversation_id, auth.uid())
    )
  );
