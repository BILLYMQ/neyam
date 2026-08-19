-- NEYAM — Phase 6.5 : correction — notes d'entretien privées
-- ============================================================
-- RLS est du contrôle au niveau LIGNE, pas colonne : une policy SELECT sur
-- job_interviews visible au candidat exposerait aussi notes_private à
-- quiconque interroge directement l'API REST avec select=notes_private,
-- même si l'UI ne l'affiche jamais. Seule une table séparée avec sa propre
-- policy (entreprise/admin uniquement) garantit "jamais au candidat" (§35).
-- Aucune ligne existante (0 entretiens créés) : migration sans perte.

alter table public.job_interviews drop column notes_private;

create table public.job_interview_notes (
  interview_id uuid primary key references public.job_interviews (id) on delete cascade,
  notes text not null default '',
  updated_by uuid references public.profiles (id) on delete set null,
  updated_at timestamptz not null default now()
);

create or replace function public.complete_interview(p_interview_id uuid, p_notes_private text default null)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_company_id uuid;
begin
  select jp.company_id into v_company_id
  from public.job_interviews ji
  join public.job_applications ja on ja.id = ji.application_id
  join public.job_posts jp on jp.id = ja.job_post_id
  where ji.id = p_interview_id;

  if v_company_id is null or not public.is_company_member(v_company_id, array['owner', 'recruiter', 'manager']::public.company_member_role[]) then
    raise exception 'Action non autorisée.';
  end if;

  update public.job_interviews set status = 'completed' where id = p_interview_id;

  if p_notes_private is not null then
    insert into public.job_interview_notes (interview_id, notes, updated_by)
    values (p_interview_id, p_notes_private, auth.uid())
    on conflict (interview_id) do update set notes = excluded.notes, updated_by = excluded.updated_by, updated_at = now();
  end if;
end;
$$;

revoke all on function public.complete_interview(uuid, text) from public, anon, authenticated;
grant execute on function public.complete_interview(uuid, text) to authenticated;

-- add_interview_note() — ajouter/mettre à jour une note sans clôturer -------
create or replace function public.add_interview_note(p_interview_id uuid, p_notes text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_company_id uuid;
begin
  select jp.company_id into v_company_id
  from public.job_interviews ji
  join public.job_applications ja on ja.id = ji.application_id
  join public.job_posts jp on jp.id = ja.job_post_id
  where ji.id = p_interview_id;

  if v_company_id is null or not public.is_company_member(v_company_id, array['owner', 'recruiter', 'manager']::public.company_member_role[]) then
    raise exception 'Action non autorisée.';
  end if;

  insert into public.job_interview_notes (interview_id, notes, updated_by)
  values (p_interview_id, p_notes, auth.uid())
  on conflict (interview_id) do update set notes = excluded.notes, updated_by = excluded.updated_by, updated_at = now();
end;
$$;

revoke all on function public.add_interview_note(uuid, text) from public, anon, authenticated;
grant execute on function public.add_interview_note(uuid, text) to authenticated;
