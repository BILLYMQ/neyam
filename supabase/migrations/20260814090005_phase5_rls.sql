-- NEYAM — Phase 5 : RLS (localisation, messagerie, favoris, recherches, paramètres)
-- ============================================================
-- is_admin() et current_worker_id() sont accordées à anon ET authenticated
-- (voir 20260810180001 / 20260811100001) : aucune restriction `to authenticated`
-- n'est requise pour éviter le bug de classe "42501 permission denied for
-- function" rencontré en Phase 4 (celui-ci ne concerne que des fonctions
-- accordées uniquement à authenticated). On restreint quand même `to
-- authenticated` par prudence/lisibilité, puisque anon n'a de toute façon
-- rien à faire sur ces tables.

alter table public.worker_location_shares enable row level security;
alter table public.conversations enable row level security;
alter table public.conversation_participants enable row level security;
alter table public.conversation_messages enable row level security;
alter table public.message_attachments enable row level security;
alter table public.client_favorite_workers enable row level security;
alter table public.saved_searches enable row level security;
alter table public.login_history enable row level security;
alter table public.user_settings enable row level security;
alter table public.platform_settings enable row level security;

-- worker_location_shares : admin, worker propriétaire, ou client de la mission ------------------
create policy worker_location_shares_select on public.worker_location_shares
  for select to authenticated
  using (
    public.is_admin()
    or worker_id = public.current_worker_id()
    or exists (
      select 1 from public.missions m
      join public.service_requests sr on sr.id = m.request_id
      where m.id = worker_location_shares.mission_id and sr.client_id = auth.uid()
    )
  );

-- conversations : admin ou participant --------------------------------------------------------
create policy conversations_select on public.conversations
  for select to authenticated
  using (
    public.is_admin()
    or exists (
      select 1 from public.conversation_participants cp
      where cp.conversation_id = conversations.id and cp.profile_id = auth.uid()
    )
  );

-- conversation_participants : jamais de référence à `conversations` (anti-récursion) ----------
create policy conversation_participants_select on public.conversation_participants
  for select to authenticated
  using (
    public.is_admin()
    or profile_id = auth.uid()
    or conversation_id in (
      select cp2.conversation_id from public.conversation_participants cp2
      where cp2.profile_id = auth.uid()
    )
  );

-- conversation_messages : admin ou participant de la conversation -----------------------------
create policy conversation_messages_select on public.conversation_messages
  for select to authenticated
  using (
    public.is_admin()
    or exists (
      select 1 from public.conversation_participants cp
      where cp.conversation_id = conversation_messages.conversation_id and cp.profile_id = auth.uid()
    )
  );

-- message_attachments : admin ou participant de la conversation du message --------------------
create policy message_attachments_select on public.message_attachments
  for select to authenticated
  using (
    public.is_admin()
    or exists (
      select 1
      from public.conversation_messages m
      join public.conversation_participants cp on cp.conversation_id = m.conversation_id
      where m.id = message_attachments.message_id and cp.profile_id = auth.uid()
    )
  );

-- client_favorite_workers : lecture propre (écriture via toggle_favorite_worker()) ------------
create policy client_favorite_workers_select on public.client_favorite_workers
  for select to authenticated
  using (public.is_admin() or client_id = auth.uid());

-- saved_searches : CRUD complet sur ses propres recherches -------------------------------------
create policy saved_searches_select on public.saved_searches
  for select to authenticated
  using (public.is_admin() or profile_id = auth.uid());

create policy saved_searches_insert on public.saved_searches
  for insert to authenticated
  with check (profile_id = auth.uid());

create policy saved_searches_update on public.saved_searches
  for update to authenticated
  using (profile_id = auth.uid())
  with check (profile_id = auth.uid());

create policy saved_searches_delete on public.saved_searches
  for delete to authenticated
  using (profile_id = auth.uid() or public.is_admin());

-- login_history : chaque utilisateur écrit et lit son propre historique -----------------------
create policy login_history_select on public.login_history
  for select to authenticated
  using (public.is_admin() or profile_id = auth.uid());

create policy login_history_insert on public.login_history
  for insert to authenticated
  with check (profile_id = auth.uid());

-- user_settings : chaque utilisateur gère ses propres préférences -----------------------------
create policy user_settings_select on public.user_settings
  for select to authenticated
  using (public.is_admin() or profile_id = auth.uid());

create policy user_settings_insert on public.user_settings
  for insert to authenticated
  with check (profile_id = auth.uid());

create policy user_settings_update on public.user_settings
  for update to authenticated
  using (profile_id = auth.uid())
  with check (profile_id = auth.uid());

-- platform_settings : réservé à l'administration -----------------------------------------------
create policy platform_settings_select on public.platform_settings
  for select to authenticated
  using (public.is_admin());

create policy platform_settings_insert on public.platform_settings
  for insert to authenticated
  with check (public.is_admin());

create policy platform_settings_update on public.platform_settings
  for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy platform_settings_delete on public.platform_settings
  for delete to authenticated
  using (public.is_admin());
