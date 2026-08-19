-- NEYAM — Phase 6.6 : fonctions documents candidat
-- ============================================================
-- L'upload lui-même (Storage + insertion candidate_documents) reste un
-- INSERT RLS direct (candidate_documents_insert, Phase 6.5, inchangée :
-- applicant_id = auth.uid()) — cohérent avec worker-documents. Les fonctions
-- ci-dessous couvrent les opérations qui doivent rester atomiques/contrôlées.

-- set_primary_cv() — un seul CV principal actif par candidat (garanti aussi
-- par l'index unique partiel ; cette fonction gère la bascule proprement).
create or replace function public.set_primary_cv(p_document_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_type public.candidate_document_type;
begin
  select document_type into v_type from public.candidate_documents
  where id = p_document_id and applicant_id = auth.uid();

  if v_type is null then
    raise exception 'Document introuvable.';
  end if;
  if v_type <> 'cv' then
    raise exception 'Seul un CV peut être défini comme document principal.';
  end if;

  update public.candidate_documents set is_primary = false
  where applicant_id = auth.uid() and document_type = 'cv' and is_primary;

  update public.candidate_documents set is_primary = true
  where id = p_document_id;
end;
$$;

revoke all on function public.set_primary_cv(uuid) from public, anon, authenticated;
grant execute on function public.set_primary_cv(uuid) to authenticated;

-- rename_candidate_document() — libellé libre (§4 : "CV mécanicien", etc.).
create or replace function public.rename_candidate_document(p_document_id uuid, p_label text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.candidate_documents set label = nullif(trim(p_label), '')
  where id = p_document_id and applicant_id = auth.uid();

  if not found then
    raise exception 'Document introuvable.';
  end if;
end;
$$;

revoke all on function public.rename_candidate_document(uuid, text) from public, anon, authenticated;
grant execute on function public.rename_candidate_document(uuid, text) to authenticated;

-- delete_candidate_document() — jamais si rattaché à une candidature déjà
-- soumise (§5 : ne jamais perdre la cohérence d'un dossier envoyé). Un
-- rattachement encore en brouillon est silencieusement retiré (le candidat
-- change encore librement de CV pendant qu'il rédige).
create or replace function public.delete_candidate_document(p_document_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_path text;
begin
  select storage_path into v_path from public.candidate_documents
  where id = p_document_id and applicant_id = auth.uid();

  if v_path is null then
    raise exception 'Document introuvable.';
  end if;

  if exists (
    select 1 from public.job_application_documents jad
    join public.job_applications ja on ja.id = jad.application_id
    where jad.document_id = p_document_id and ja.status <> 'draft'
  ) then
    raise exception 'Ce document est utilisé dans une candidature déjà envoyée. Retirez-le d''abord de cette candidature.';
  end if;

  delete from public.job_application_documents where document_id = p_document_id;
  delete from public.candidate_documents where id = p_document_id;
end;
$$;

revoke all on function public.delete_candidate_document(uuid) from public, anon, authenticated;
grant execute on function public.delete_candidate_document(uuid) to authenticated;

-- attach_document_to_application() — candidat, sur sa propre candidature.
create or replace function public.attach_document_to_application(
  p_application_id uuid,
  p_document_id uuid,
  p_role text default 'cv'
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_file_name text;
  v_id uuid;
begin
  if p_role not in ('cv', 'cover_letter', 'other') then
    raise exception 'Type de document invalide.';
  end if;

  if not exists (
    select 1 from public.job_applications where id = p_application_id and applicant_id = auth.uid()
  ) then
    raise exception 'Candidature introuvable.';
  end if;

  if not exists (select 1 from public.candidate_documents where id = p_document_id and applicant_id = auth.uid()) then
    raise exception 'Document introuvable.';
  end if;
  select file_name into v_file_name from public.candidate_documents where id = p_document_id;

  -- Un seul document par rôle 'cv' / 'cover_letter' par candidature (le
  -- candidat remplace, il n'accumule pas plusieurs CV sur la même candidature).
  if p_role in ('cv', 'cover_letter') then
    delete from public.job_application_documents
    where application_id = p_application_id and role = p_role;
  end if;

  insert into public.job_application_documents (application_id, document_id, role, snapshot_file_name)
  values (p_application_id, p_document_id, p_role, v_file_name)
  on conflict (application_id, document_id) do update set role = excluded.role
  returning id into v_id;

  return v_id;
end;
$$;

revoke all on function public.attach_document_to_application(uuid, uuid, text) from public, anon, authenticated;
grant execute on function public.attach_document_to_application(uuid, uuid, text) to authenticated;

create or replace function public.detach_document_from_application(p_application_id uuid, p_document_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  delete from public.job_application_documents
  where application_id = p_application_id
    and document_id = p_document_id
    and exists (
      select 1 from public.job_applications where id = p_application_id and applicant_id = auth.uid()
    );
end;
$$;

revoke all on function public.detach_document_from_application(uuid, uuid) from public, anon, authenticated;
grant execute on function public.detach_document_from_application(uuid, uuid) to authenticated;

-- report_candidate_document() — tout utilisateur authentifié (§36).
create or replace function public.report_candidate_document(
  p_document_id uuid,
  p_reason text,
  p_details text default null
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_report_id uuid;
begin
  if not exists (select 1 from public.candidate_documents where id = p_document_id) then
    raise exception 'Document introuvable.';
  end if;

  insert into public.candidate_document_reports (document_id, reported_by, reason, details)
  values (p_document_id, auth.uid(), p_reason, p_details)
  returning id into v_report_id;

  return v_report_id;
end;
$$;

revoke all on function public.report_candidate_document(uuid, text, text) from public, anon, authenticated;
grant execute on function public.report_candidate_document(uuid, text, text) to authenticated;

-- resolve_candidate_document_report() — admin uniquement.
create or replace function public.resolve_candidate_document_report(
  p_report_id uuid,
  p_status public.candidate_document_report_status,
  p_resolution_notes text default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'Action réservée aux administrateurs.';
  end if;

  update public.candidate_document_reports
  set status = p_status, resolved_by = auth.uid(), resolution_notes = p_resolution_notes, resolved_at = now()
  where id = p_report_id;

  if not found then
    raise exception 'Signalement introuvable.';
  end if;
end;
$$;

revoke all on function public.resolve_candidate_document_report(uuid, public.candidate_document_report_status, text) from public, anon, authenticated;
grant execute on function public.resolve_candidate_document_report(uuid, public.candidate_document_report_status, text) to authenticated;
