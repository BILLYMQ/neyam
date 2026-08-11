-- NEYA — Phase 1 : messages du formulaire /contact
-- ============================================================
-- Table minimale indispensable pour que /contact soit réellement
-- fonctionnelle dès la Phase 1 (pas de messagerie ni d'envoi d'email
-- encore implémenté — voir README, prochaines phases).

create table public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  subject text not null,
  message text not null,
  handled boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.contact_messages enable row level security;

-- Tout visiteur (connecté ou non) peut soumettre le formulaire de contact.
create policy "contact_messages_insert_anyone"
  on public.contact_messages for insert
  to anon, authenticated
  with check (true);

create policy "contact_messages_select_admin"
  on public.contact_messages for select
  using (public.is_admin());

create policy "contact_messages_update_admin"
  on public.contact_messages for update
  using (public.is_admin())
  with check (public.is_admin());
