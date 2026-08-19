-- NEYAM — Phase 6.6 : traçabilité de l'accès admin aux conversations emploi (§35)
-- ============================================================
-- is_admin() donne déjà un accès RLS total (nécessaire pour la modération/
-- les litiges) ; ce qui manquait est la traçabilité explicite exigée par le
-- cahier des charges. Le motif est obligatoire et journalisé avant l'accès.

create or replace function public.log_admin_job_conversation_access(p_conversation_id uuid, p_reason text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'Action réservée aux administrateurs.';
  end if;
  if coalesce(trim(p_reason), '') = '' then
    raise exception 'Un motif est requis pour consulter cette conversation.';
  end if;

  perform public.log_audit(
    'admin_job_conversation_accessed', 'job_conversation', p_conversation_id,
    jsonb_build_object('reason', p_reason)
  );
end;
$$;

revoke all on function public.log_admin_job_conversation_access(uuid, text) from public, anon, authenticated;
grant execute on function public.log_admin_job_conversation_access(uuid, text) to authenticated;
