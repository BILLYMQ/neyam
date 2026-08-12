-- NEYAM — Phase 5 : fonctions serveur (localisation, messagerie, favoris)
-- ============================================================
-- Même architecture que les Phases 2-4 : toute écriture sensible passe par
-- une fonction SECURITY DEFINER dédiée, `revoke all ... from public, anon,
-- authenticated` explicite avant tout grant ciblé.

-- start_location_share() — worker propriétaire de la mission uniquement ---------------------------------------------------
create or replace function public.start_location_share(p_mission_id uuid, p_lat numeric, p_lng numeric)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_worker_id uuid;
  v_mission public.missions;
  v_id uuid;
begin
  v_worker_id := public.current_worker_id();
  if v_worker_id is null then
    raise exception 'Profil travailleur introuvable.';
  end if;

  select * into v_mission from public.missions where id = p_mission_id;
  if v_mission.id is null or v_mission.worker_id <> v_worker_id then
    raise exception 'Mission introuvable.';
  end if;
  if v_mission.status not in ('accepted', 'on_the_way', 'arrived', 'working') then
    raise exception 'Le partage de position n''est disponible que pendant une mission active.';
  end if;

  insert into public.worker_location_shares (worker_id, mission_id, latitude, longitude)
  values (v_worker_id, p_mission_id, p_lat, p_lng)
  on conflict (mission_id) where status = 'active'
  do update set latitude = excluded.latitude, longitude = excluded.longitude,
    updated_at = now(), expires_at = now() + interval '30 minutes'
  returning id into v_id;

  return v_id;
end;
$$;

revoke all on function public.start_location_share(uuid, numeric, numeric) from public, anon, authenticated;
grant execute on function public.start_location_share(uuid, numeric, numeric) to authenticated;

-- update_location_share() — worker propriétaire uniquement ---------------------------------------------------
create or replace function public.update_location_share(p_mission_id uuid, p_lat numeric, p_lng numeric)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_worker_id uuid;
begin
  v_worker_id := public.current_worker_id();
  if v_worker_id is null then
    raise exception 'Profil travailleur introuvable.';
  end if;

  update public.worker_location_shares
  set latitude = p_lat, longitude = p_lng, updated_at = now(), expires_at = now() + interval '30 minutes'
  where mission_id = p_mission_id and worker_id = v_worker_id and status = 'active';

  if not found then
    raise exception 'Aucun partage de position actif pour cette mission.';
  end if;
end;
$$;

revoke all on function public.update_location_share(uuid, numeric, numeric) from public, anon, authenticated;
grant execute on function public.update_location_share(uuid, numeric, numeric) to authenticated;

-- stop_location_share() — worker propriétaire uniquement ---------------------------------------------------
create or replace function public.stop_location_share(p_mission_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_worker_id uuid;
begin
  v_worker_id := public.current_worker_id();
  if v_worker_id is null then
    raise exception 'Profil travailleur introuvable.';
  end if;

  update public.worker_location_shares
  set status = 'stopped'
  where mission_id = p_mission_id and worker_id = v_worker_id and status = 'active';
end;
$$;

revoke all on function public.stop_location_share(uuid) from public, anon, authenticated;
grant execute on function public.stop_location_share(uuid) to authenticated;

-- get_mission_location() — admin, worker propriétaire ou client de la mission ---------------------------------------------------
-- Ne renvoie jamais une position arrêtée ou expirée : "Le client voit
-- uniquement la progression de la mission" (jamais un historique de trajet).
create or replace function public.get_mission_location(p_mission_id uuid)
returns table(latitude numeric, longitude numeric, updated_at timestamptz)
language plpgsql
security definer
set search_path = public
stable
as $$
declare
  v_mission public.missions;
  v_client_id uuid;
begin
  select * into v_mission from public.missions where id = p_mission_id;
  if v_mission.id is null then
    raise exception 'Mission introuvable.';
  end if;

  select client_id into v_client_id from public.service_requests where id = v_mission.request_id;

  if not (
    public.is_admin()
    or v_mission.worker_id = public.current_worker_id()
    or v_client_id = auth.uid()
  ) then
    raise exception 'Action non autorisée.';
  end if;

  return query
  select s.latitude, s.longitude, s.updated_at
  from public.worker_location_shares s
  where s.mission_id = p_mission_id and s.status = 'active' and s.expires_at > now();
end;
$$;

revoke all on function public.get_mission_location(uuid) from public, anon, authenticated;
grant execute on function public.get_mission_location(uuid) to authenticated;

-- expire_old_location_shares() — admin/maintenance ---------------------------------------------------
-- Aucun scheduler actif : à appeler manuellement par un admin ou, plus
-- tard, via pg_cron (même limitation documentée que les expirations
-- Phase 4 — voir refresh_expired_certifications()).
create or replace function public.expire_old_location_shares()
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_count integer;
begin
  if not public.is_admin() then
    raise exception 'Action réservée aux administrateurs.';
  end if;

  update public.worker_location_shares
  set status = 'expired'
  where status = 'active' and expires_at < now();

  get diagnostics v_count = row_count;
  return v_count;
end;
$$;

revoke all on function public.expire_old_location_shares() from public, anon, authenticated;
grant execute on function public.expire_old_location_shares() to authenticated;

-- get_or_create_conversation() — worker/client de la mission, ou admin ---------------------------------------------------
create or replace function public.get_or_create_conversation(p_mission_id uuid)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_mission public.missions;
  v_worker_profile_id uuid;
  v_client_id uuid;
  v_conversation_id uuid;
begin
  select * into v_mission from public.missions where id = p_mission_id;
  if v_mission.id is null then
    raise exception 'Mission introuvable.';
  end if;

  select profile_id into v_worker_profile_id from public.workers where id = v_mission.worker_id;
  select client_id into v_client_id from public.service_requests where id = v_mission.request_id;

  if not (
    public.is_admin()
    or auth.uid() = v_worker_profile_id
    or auth.uid() = v_client_id
  ) then
    raise exception 'Action non autorisée.';
  end if;

  select id into v_conversation_id from public.conversations where mission_id = p_mission_id;

  if v_conversation_id is null then
    insert into public.conversations (mission_id) values (p_mission_id) returning id into v_conversation_id;
    insert into public.conversation_participants (conversation_id, profile_id)
    values (v_conversation_id, v_worker_profile_id), (v_conversation_id, v_client_id)
    on conflict do nothing;
  end if;

  insert into public.conversation_participants (conversation_id, profile_id)
  values (v_conversation_id, auth.uid())
  on conflict do nothing;

  return v_conversation_id;
end;
$$;

revoke all on function public.get_or_create_conversation(uuid) from public, anon, authenticated;
grant execute on function public.get_or_create_conversation(uuid) to authenticated;

-- send_message() — participant de la conversation (ou admin) uniquement ---------------------------------------------------
create or replace function public.send_message(p_conversation_id uuid, p_body text)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_is_participant boolean;
  v_message_id uuid;
  v_recipient record;
begin
  select exists (
    select 1 from public.conversation_participants cp
    where cp.conversation_id = p_conversation_id and cp.profile_id = auth.uid()
  ) into v_is_participant;

  if not (v_is_participant or public.is_admin()) then
    raise exception 'Action non autorisée.';
  end if;

  if coalesce(trim(p_body), '') = '' then
    raise exception 'Le message ne peut pas être vide.';
  end if;

  if not v_is_participant then
    insert into public.conversation_participants (conversation_id, profile_id)
    values (p_conversation_id, auth.uid())
    on conflict do nothing;
  end if;

  insert into public.conversation_messages (conversation_id, sender_profile_id, body)
  values (p_conversation_id, auth.uid(), p_body)
  returning id into v_message_id;

  for v_recipient in
    select profile_id from public.conversation_participants
    where conversation_id = p_conversation_id and profile_id <> auth.uid()
  loop
    perform public.notify(v_recipient.profile_id, 'message_received', 'Nouveau message',
      left(p_body, 140), 'conversation', p_conversation_id);
  end loop;

  return v_message_id;
end;
$$;

revoke all on function public.send_message(uuid, text) from public, anon, authenticated;
grant execute on function public.send_message(uuid, text) to authenticated;

-- mark_conversation_read() — participant uniquement ---------------------------------------------------
create or replace function public.mark_conversation_read(p_conversation_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.conversation_participants
  set last_read_at = now()
  where conversation_id = p_conversation_id and profile_id = auth.uid();

  if not found and public.is_admin() then
    insert into public.conversation_participants (conversation_id, profile_id, last_read_at)
    values (p_conversation_id, auth.uid(), now())
    on conflict (conversation_id, profile_id) do update set last_read_at = now();
  end if;
end;
$$;

revoke all on function public.mark_conversation_read(uuid) from public, anon, authenticated;
grant execute on function public.mark_conversation_read(uuid) to authenticated;

-- add_message_attachment() — auteur du message uniquement ---------------------------------------------------
create or replace function public.add_message_attachment(p_message_id uuid, p_storage_path text, p_file_name text default null)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_message public.conversation_messages;
  v_id uuid;
begin
  select * into v_message from public.conversation_messages where id = p_message_id;
  if v_message.id is null then
    raise exception 'Message introuvable.';
  end if;
  if v_message.sender_profile_id <> auth.uid() and not public.is_admin() then
    raise exception 'Action non autorisée.';
  end if;

  insert into public.message_attachments (message_id, storage_path, file_name)
  values (p_message_id, p_storage_path, p_file_name)
  returning id into v_id;

  return v_id;
end;
$$;

revoke all on function public.add_message_attachment(uuid, text, text) from public, anon, authenticated;
grant execute on function public.add_message_attachment(uuid, text, text) to authenticated;

-- toggle_favorite_worker() — client uniquement ---------------------------------------------------
create or replace function public.toggle_favorite_worker(p_worker_id uuid, p_favorite boolean)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_favorite then
    insert into public.client_favorite_workers (client_id, worker_id)
    values (auth.uid(), p_worker_id)
    on conflict do nothing;
  else
    delete from public.client_favorite_workers
    where client_id = auth.uid() and worker_id = p_worker_id;
  end if;
end;
$$;

revoke all on function public.toggle_favorite_worker(uuid, boolean) from public, anon, authenticated;
grant execute on function public.toggle_favorite_worker(uuid, boolean) to authenticated;
