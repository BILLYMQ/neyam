-- NEYAM — Phase 6.5 : fonctions entreprise
-- ============================================================

-- is_company_member() — helper anti-récursion (même pattern que
-- is_conversation_participant() en Phase 5) : SECURITY DEFINER contourne
-- RLS en interne, utilisable à la fois dans les policies de
-- company_members elle-même et dans les autres tables liées.
create or replace function public.is_company_member(
  p_company_id uuid,
  p_roles public.company_member_role[] default null
)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.company_members cm
    where cm.company_id = p_company_id
      and cm.profile_id = auth.uid()
      and cm.status = 'active'
      and (p_roles is null or cm.role = any(p_roles))
  );
$$;

revoke all on function public.is_company_member(uuid, public.company_member_role[]) from public;
grant execute on function public.is_company_member(uuid, public.company_member_role[]) to anon, authenticated;

-- create_company() — tout profil authentifié et actif peut préparer une
-- entreprise (statut pending) ; il en devient owner. Un admin doit ensuite
-- la vérifier (verify_company()) avant qu'elle ne bénéficie des
-- fonctionnalités sensibles (publication d'offres).
create or replace function public.create_company(
  p_name text,
  p_slug text,
  p_description text default null,
  p_industry text default null,
  p_registration_number text default null,
  p_city text default null,
  p_district text default null,
  p_address text default null,
  p_phone text default null,
  p_email text default null,
  p_website text default null,
  p_logo_path text default null
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_company_id uuid;
  v_account_status public.account_status;
begin
  select account_status into v_account_status from public.profiles where id = auth.uid();
  if v_account_status is distinct from 'active' then
    raise exception 'Votre compte doit être actif pour créer une entreprise.';
  end if;

  insert into public.companies (
    name, slug, description, industry, registration_number, city, district,
    address, phone, email, website, logo_path, verification_status, created_by
  ) values (
    p_name, p_slug, p_description, p_industry, p_registration_number, p_city, p_district,
    p_address, p_phone, p_email, p_website, p_logo_path, 'pending', auth.uid()
  )
  returning id into v_company_id;

  insert into public.company_members (company_id, profile_id, role, status)
  values (v_company_id, auth.uid(), 'owner', 'active');

  perform public.log_audit('company_created', 'company', v_company_id, jsonb_build_object('name', p_name));

  return v_company_id;
end;
$$;

revoke all on function public.create_company(text, text, text, text, text, text, text, text, text, text, text, text) from public, anon, authenticated;
grant execute on function public.create_company(text, text, text, text, text, text, text, text, text, text, text, text) to authenticated;

-- verify_company() — admin uniquement --------------------------------------
create or replace function public.verify_company(
  p_company_id uuid,
  p_status public.company_verification_status,
  p_note text default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_owner uuid;
begin
  if not public.is_admin() then
    raise exception 'Action réservée aux administrateurs.';
  end if;

  update public.companies set verification_status = p_status where id = p_company_id;
  if not found then
    raise exception 'Entreprise introuvable.';
  end if;

  select cm.profile_id into v_owner from public.company_members cm
  where cm.company_id = p_company_id and cm.role = 'owner' limit 1;

  perform public.log_audit(
    'company_verified', 'company', p_company_id,
    jsonb_build_object('status', p_status, 'note', p_note)
  );

  if v_owner is not null then
    perform public.notify(
      v_owner,
      case when p_status = 'verified' then 'profile_verified'::notification_type else 'profile_verified'::notification_type end,
      case p_status
        when 'verified' then 'Entreprise vérifiée'
        when 'rejected' then 'Entreprise refusée'
        when 'suspended' then 'Entreprise suspendue'
        else 'Statut entreprise mis à jour'
      end,
      p_note,
      'company',
      p_company_id
    );
  end if;
end;
$$;

revoke all on function public.verify_company(uuid, public.company_verification_status, text) from public, anon, authenticated;
grant execute on function public.verify_company(uuid, public.company_verification_status, text) to authenticated;

-- add_company_member() — owner/manager uniquement ---------------------------
create or replace function public.add_company_member(
  p_company_id uuid,
  p_profile_id uuid,
  p_role public.company_member_role default 'recruiter'
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_company_member(p_company_id, array['owner', 'manager']::public.company_member_role[]) then
    raise exception 'Action non autorisée.';
  end if;

  insert into public.company_members (company_id, profile_id, role, status)
  values (p_company_id, p_profile_id, p_role, 'active')
  on conflict (company_id, profile_id) do update set role = excluded.role, status = 'active';
end;
$$;

revoke all on function public.add_company_member(uuid, uuid, public.company_member_role) from public, anon, authenticated;
grant execute on function public.add_company_member(uuid, uuid, public.company_member_role) to authenticated;

-- remove_company_member() — owner/manager uniquement, jamais le dernier owner
create or replace function public.remove_company_member(p_company_id uuid, p_profile_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_owner_count integer;
  v_target_role public.company_member_role;
begin
  if not public.is_company_member(p_company_id, array['owner', 'manager']::public.company_member_role[]) then
    raise exception 'Action non autorisée.';
  end if;

  select role into v_target_role from public.company_members
  where company_id = p_company_id and profile_id = p_profile_id;

  if v_target_role = 'owner' then
    select count(*) into v_owner_count from public.company_members
    where company_id = p_company_id and role = 'owner' and status = 'active';
    if v_owner_count <= 1 then
      raise exception 'Impossible de retirer le dernier propriétaire de l''entreprise.';
    end if;
  end if;

  update public.company_members set status = 'removed'
  where company_id = p_company_id and profile_id = p_profile_id;
end;
$$;

revoke all on function public.remove_company_member(uuid, uuid) from public, anon, authenticated;
grant execute on function public.remove_company_member(uuid, uuid) to authenticated;
