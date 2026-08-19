-- NEYAM — Phase 6.6 : create_company_member_invitation() renvoie le token
-- ============================================================
-- L'UI doit construire un lien sécurisé partageable (§22) juste après la
-- création ; renvoyer directement le token évite un aller-retour
-- supplémentaire pour le relire.

drop function if exists public.create_company_member_invitation(uuid, text, public.company_member_role);

create or replace function public.create_company_member_invitation(
  p_company_id uuid,
  p_email text,
  p_role public.company_member_role default 'recruiter'
)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_token text;
  v_invitee_profile_id uuid;
  v_id uuid;
begin
  if not public.is_company_member(p_company_id, array['owner', 'manager']::public.company_member_role[]) then
    raise exception 'Action non autorisée.';
  end if;
  if p_role = 'owner' then
    raise exception 'Impossible d''inviter directement en tant que propriétaire.';
  end if;

  insert into public.company_member_invitations (company_id, email, role, invited_by)
  values (p_company_id, lower(trim(p_email)), p_role, auth.uid())
  returning id, token into v_id, v_token;

  select id into v_invitee_profile_id from public.profiles where lower(email) = lower(trim(p_email));
  if v_invitee_profile_id is not null then
    perform public.notify(
      v_invitee_profile_id, 'company_invitation_received'::notification_type,
      'Invitation à rejoindre une entreprise', null, 'company_member_invitation', v_id
    );
  end if;

  perform public.log_audit('company_member_invited', 'company', p_company_id, jsonb_build_object('email', p_email, 'role', p_role));

  return v_token;
end;
$$;

revoke all on function public.create_company_member_invitation(uuid, text, public.company_member_role) from public, anon, authenticated;
grant execute on function public.create_company_member_invitation(uuid, text, public.company_member_role) to authenticated;
