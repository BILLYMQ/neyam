-- NEYAM — Phase 6.6 : fonctions messagerie emploi
-- ============================================================
-- Même architecture que send_message/get_or_create_conversation (Phase 5),
-- avec en plus la résolution du "candidat" et de l'"entreprise" concernés
-- selon le type d'entité liée (§10/§11), et un anti-spam explicite (§13).

-- resolve_job_conversation_parties() — interne, jamais exposée.
create or replace function public._resolve_job_conversation_parties(
  p_related_type public.job_conversation_related_type,
  p_related_id uuid,
  out v_candidate_profile_id uuid,
  out v_company_id uuid
)
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_related_type = 'job_application' then
    select ja.applicant_id, jp.company_id into v_candidate_profile_id, v_company_id
    from public.job_applications ja join public.job_posts jp on jp.id = ja.job_post_id
    where ja.id = p_related_id;
  elsif p_related_type = 'job_invitation' then
    select w.profile_id, jp.company_id into v_candidate_profile_id, v_company_id
    from public.job_invitations ji
    join public.workers w on w.id = ji.worker_id
    join public.job_posts jp on jp.id = ji.job_post_id
    where ji.id = p_related_id;
  elsif p_related_type = 'job_interview' then
    select ja.applicant_id, jp.company_id into v_candidate_profile_id, v_company_id
    from public.job_interviews jint
    join public.job_applications ja on ja.id = jint.application_id
    join public.job_posts jp on jp.id = ja.job_post_id
    where jint.id = p_related_id;
  elsif p_related_type = 'job_offer' then
    select ja.applicant_id, jo.company_id into v_candidate_profile_id, v_company_id
    from public.job_offers jo
    join public.job_applications ja on ja.id = jo.application_id
    where jo.id = p_related_id;
  elsif p_related_type = 'staffing_request' then
    -- related_id pointe ici vers une ligne staffing_candidates précise (un
    -- seul professionnel par conversation, jamais toute la liste de
    -- candidats mélangée dans un même fil).
    select w.profile_id, sr.company_id into v_candidate_profile_id, v_company_id
    from public.staffing_candidates sc
    join public.workers w on w.id = sc.worker_id
    join public.staffing_requests sr on sr.id = sc.staffing_request_id
    where sc.id = p_related_id;
  end if;
end;
$$;

revoke all on function public._resolve_job_conversation_parties(public.job_conversation_related_type, uuid) from public, anon, authenticated;

-- get_or_create_job_conversation() ------------------------------------------
create or replace function public.get_or_create_job_conversation(
  p_related_type public.job_conversation_related_type,
  p_related_id uuid
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_cand_id uuid;
  v_comp_id uuid;
  v_conversation_id uuid;
  v_recent_count integer;
begin
  select v_candidate_profile_id, v_company_id
  into v_cand_id, v_comp_id
  from public._resolve_job_conversation_parties(p_related_type, p_related_id);

  if v_comp_id is null or v_cand_id is null then
    raise exception 'Élément introuvable.';
  end if;

  if not (
    public.is_admin()
    or coalesce(auth.uid() = v_cand_id, false)
    or public.is_company_member(v_comp_id, array['owner', 'recruiter', 'manager']::public.company_member_role[])
  ) then
    raise exception 'Action non autorisée.';
  end if;

  select id into v_conversation_id from public.job_conversations
  where related_type = p_related_type and related_id = p_related_id;

  if v_conversation_id is null then
    -- Anti-spam (§13) : une entreprise ne peut pas ouvrir un nombre
    -- déraisonnable de nouvelles conversations en peu de temps.
    if public.is_company_member(v_comp_id) then
      select count(*) into v_recent_count from public.audit_logs
      where action = 'job_conversation_started'
        and entity_type = 'company'
        and entity_id = v_comp_id
        and created_at > now() - interval '1 hour';
      if v_recent_count >= 30 then
        raise exception 'Trop de nouvelles conversations ouvertes récemment. Réessayez plus tard.';
      end if;
    end if;

    insert into public.job_conversations (related_type, related_id)
    values (p_related_type, p_related_id)
    returning id into v_conversation_id;

    insert into public.job_conversation_participants (conversation_id, profile_id)
    values (v_conversation_id, v_cand_id)
    on conflict do nothing;

    insert into public.job_conversation_participants (conversation_id, profile_id)
    select v_conversation_id, cm.profile_id
    from public.company_members cm
    where cm.company_id = v_comp_id and cm.status = 'active' and cm.role in ('owner', 'recruiter', 'manager')
    on conflict do nothing;

    perform public.log_audit('job_conversation_started', 'company', v_comp_id, jsonb_build_object('related_type', p_related_type, 'related_id', p_related_id));
  end if;

  insert into public.job_conversation_participants (conversation_id, profile_id)
  values (v_conversation_id, auth.uid())
  on conflict do nothing;

  return v_conversation_id;
end;
$$;

revoke all on function public.get_or_create_job_conversation(public.job_conversation_related_type, uuid) from public, anon, authenticated;
grant execute on function public.get_or_create_job_conversation(public.job_conversation_related_type, uuid) to authenticated;

-- send_job_message() ---------------------------------------------------------
create or replace function public.send_job_message(p_conversation_id uuid, p_body text)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_is_participant boolean;
  v_message_id uuid;
  v_recipient record;
  v_sender_is_candidate boolean;
begin
  v_is_participant := public.is_job_conversation_participant(p_conversation_id, auth.uid());

  if not (v_is_participant or public.is_admin()) then
    raise exception 'Action non autorisée.';
  end if;

  if coalesce(trim(p_body), '') = '' then
    raise exception 'Le message ne peut pas être vide.';
  end if;

  if not v_is_participant then
    insert into public.job_conversation_participants (conversation_id, profile_id)
    values (p_conversation_id, auth.uid())
    on conflict do nothing;
  end if;

  insert into public.job_messages (conversation_id, sender_profile_id, body)
  values (p_conversation_id, auth.uid(), p_body)
  returning id into v_message_id;

  -- Distingue la notification "recruteur a écrit" / "candidat a écrit" (§15)
  -- selon que l'expéditeur appartient ou non à l'entreprise concernée.
  select exists (
    select 1 from public.job_conversations jc
    join public._resolve_job_conversation_parties(jc.related_type, jc.related_id) parties on true
    where jc.id = p_conversation_id and parties.v_candidate_profile_id = auth.uid()
  ) into v_sender_is_candidate;

  for v_recipient in
    select profile_id from public.job_conversation_participants
    where conversation_id = p_conversation_id and profile_id <> auth.uid()
  loop
    perform public.notify(
      v_recipient.profile_id,
      case when v_sender_is_candidate then 'recruiter_message_received' else 'candidate_message_received' end::notification_type,
      'Nouveau message',
      left(p_body, 140),
      'job_conversation',
      p_conversation_id
    );
  end loop;

  return v_message_id;
end;
$$;

revoke all on function public.send_job_message(uuid, text) from public, anon, authenticated;
grant execute on function public.send_job_message(uuid, text) to authenticated;

-- mark_job_conversation_read() -----------------------------------------------
create or replace function public.mark_job_conversation_read(p_conversation_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.job_conversation_participants
  set last_read_at = now()
  where conversation_id = p_conversation_id and profile_id = auth.uid();

  if not found and public.is_admin() then
    insert into public.job_conversation_participants (conversation_id, profile_id, last_read_at)
    values (p_conversation_id, auth.uid(), now())
    on conflict (conversation_id, profile_id) do update set last_read_at = now();
  end if;
end;
$$;

revoke all on function public.mark_job_conversation_read(uuid) from public, anon, authenticated;
grant execute on function public.mark_job_conversation_read(uuid) to authenticated;

-- add_job_message_attachment() -----------------------------------------------
create or replace function public.add_job_message_attachment(p_message_id uuid, p_storage_path text, p_file_name text default null)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_sender uuid;
  v_id uuid;
begin
  select sender_profile_id into v_sender from public.job_messages where id = p_message_id;
  if v_sender is null then
    raise exception 'Message introuvable.';
  end if;
  if v_sender <> auth.uid() and not public.is_admin() then
    raise exception 'Action non autorisée.';
  end if;

  insert into public.job_message_attachments (message_id, storage_path, file_name)
  values (p_message_id, p_storage_path, p_file_name)
  returning id into v_id;

  return v_id;
end;
$$;

revoke all on function public.add_job_message_attachment(uuid, text, text) from public, anon, authenticated;
grant execute on function public.add_job_message_attachment(uuid, text, text) to authenticated;
