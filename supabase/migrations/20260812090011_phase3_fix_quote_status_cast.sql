-- NEYA — Phase 3 : correctif — cast enum manquant dans respond_to_quote()
-- ============================================================
-- Bug détecté en test live : `case when p_accept then 'accepted' else
-- 'rejected' end` est évalué en `text` par PL/pgSQL et n'est jamais
-- auto-casté vers `quote_status` lors d'un UPDATE, contrairement à un
-- littéral simple. Erreur observée :
--   42804: column "status" is of type quote_status but expression is of
--   type text
-- Même classe de bug que les Phases 1/2 (CASE non casté explicitement).
-- Correctif : cast explicite ::public.quote_status.

create or replace function public.respond_to_quote(p_quote_id uuid, p_accept boolean)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_quote public.quotes;
  v_mission_id uuid;
begin
  select * into v_quote from public.quotes where id = p_quote_id;
  if v_quote.id is null then
    raise exception 'Devis introuvable.';
  end if;
  if v_quote.client_id is distinct from auth.uid() then
    raise exception 'Action non autorisée.';
  end if;
  if v_quote.status <> 'sent' then
    raise exception 'Ce devis ne peut plus être accepté ou refusé.';
  end if;
  if v_quote.valid_until is not null and v_quote.valid_until < current_date then
    update public.quotes set status = 'expired' where id = p_quote_id;
    raise exception 'Ce devis a expiré.';
  end if;

  update public.quotes
  set status = (case when p_accept then 'accepted' else 'rejected' end)::public.quote_status,
      accepted_at = case when p_accept then now() else accepted_at end,
      rejected_at = case when not p_accept then now() else rejected_at end
  where id = p_quote_id;

  select id into v_mission_id from public.missions
  where request_id = v_quote.service_request_id and status not in ('completed', 'cancelled')
  order by created_at desc limit 1;

  if p_accept then
    if v_mission_id is not null then
      update public.missions set pricing_type = 'quote', quoted_amount = v_quote.amount where id = v_mission_id;
      perform public.log_mission_event(v_mission_id, 'quote_accepted', jsonb_build_object('quote_id', p_quote_id));
    end if;
    perform public.log_audit('quote_accepted', 'quote', p_quote_id, '{}'::jsonb);
  else
    if v_mission_id is not null then
      perform public.log_mission_event(v_mission_id, 'quote_rejected', jsonb_build_object('quote_id', p_quote_id));
    end if;
    perform public.log_audit('quote_rejected', 'quote', p_quote_id, '{}'::jsonb);
  end if;
end;
$$;

revoke all on function public.respond_to_quote(uuid, boolean) from public, anon, authenticated;
grant execute on function public.respond_to_quote(uuid, boolean) to authenticated;
