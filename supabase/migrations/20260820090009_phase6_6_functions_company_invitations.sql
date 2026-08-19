-- NEYAM — Phase 6.6 : invitations d'équipe entreprise (§22)
-- ============================================================
-- Le "changement d'entreprise active" (§19-21) ne nécessite aucune fonction
-- SQL : la vérification d'appartenance se fait via la policy RLS existante
-- sur company_members à chaque lecture (voir lib/auth/company.ts), et l'ID
-- "actif" n'est qu'une préférence d'affichage stockée côté serveur
-- (cookie httpOnly), jamais une source d'autorisation.

create or replace function public.create_company_member_invitation(
  p_company_id uuid,
  p_email text,
  p_role public.company_member_role default 'recruiter'
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_id uuid;
  v_invitee_profile_id uuid;
begin
  if not public.is_company_member(p_company_id, array['owner', 'manager']::public.company_member_role[]) then
    raise exception 'Action non autorisée.';
  end if;
  if p_role = 'owner' then
    raise exception 'Impossible d''inviter directement en tant que propriétaire.';
  end if;

  insert into public.company_member_invitations (company_id, email, role, invited_by)
  values (p_company_id, lower(trim(p_email)), p_role, auth.uid())
  returning id into v_id;

  select id into v_invitee_profile_id from public.profiles where lower(email) = lower(trim(p_email));
  if v_invitee_profile_id is not null then
    perform public.notify(
      v_invitee_profile_id, 'company_invitation_received'::notification_type,
      'Invitation à rejoindre une entreprise', null, 'company_member_invitation', v_id
    );
  end if;

  perform public.log_audit('company_member_invited', 'company', p_company_id, jsonb_build_object('email', p_email, 'role', p_role));

  return v_id;
end;
$$;

revoke all on function public.create_company_member_invitation(uuid, text, public.company_member_role) from public, anon, authenticated;
grant execute on function public.create_company_member_invitation(uuid, text, public.company_member_role) to authenticated;

create or replace function public.revoke_company_member_invitation(p_invitation_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_company_id uuid;
begin
  select company_id into v_company_id from public.company_member_invitations where id = p_invitation_id;
  if v_company_id is null then
    raise exception 'Invitation introuvable.';
  end if;
  if not public.is_company_member(v_company_id, array['owner', 'manager']::public.company_member_role[]) then
    raise exception 'Action non autorisée.';
  end if;

  update public.company_member_invitations set status = 'revoked'
  where id = p_invitation_id and status = 'pending';
end;
$$;

revoke all on function public.revoke_company_member_invitation(uuid) from public, anon, authenticated;
grant execute on function public.revoke_company_member_invitation(uuid) to authenticated;

-- respond_to_company_member_invitation() — l'invité, identifié par le token
-- (jamais prédictible) et dont l'e-mail du compte correspond à l'invitation.
create or replace function public.respond_to_company_member_invitation(p_token text, p_accept boolean)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_invitation public.company_member_invitations;
  v_my_email text;
begin
  select * into v_invitation from public.company_member_invitations
  where token = p_token and status = 'pending';

  if v_invitation.id is null then
    raise exception 'Invitation introuvable ou déjà traitée.';
  end if;
  if v_invitation.expires_at < now() then
    update public.company_member_invitations set status = 'expired' where id = v_invitation.id;
    raise exception 'Cette invitation a expiré.';
  end if;

  select email into v_my_email from public.profiles where id = auth.uid();
  if lower(coalesce(v_my_email, '')) <> v_invitation.email then
    raise exception 'Cette invitation ne correspond pas à votre compte.';
  end if;

  if p_accept then
    insert into public.company_members (company_id, profile_id, role, status)
    values (v_invitation.company_id, auth.uid(), v_invitation.role, 'active')
    on conflict (company_id, profile_id) do update set role = excluded.role, status = 'active';

    update public.company_member_invitations set status = 'accepted', responded_at = now() where id = v_invitation.id;
  else
    update public.company_member_invitations set status = 'declined', responded_at = now() where id = v_invitation.id;
  end if;

  return v_invitation.company_id;
end;
$$;

revoke all on function public.respond_to_company_member_invitation(text, boolean) from public, anon, authenticated;
grant execute on function public.respond_to_company_member_invitation(text, boolean) to authenticated;
