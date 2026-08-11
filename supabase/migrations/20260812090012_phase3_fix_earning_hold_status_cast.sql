-- NEYA — Phase 3 : correctif — cast enum manquant dans set_earning_hold()
-- ============================================================
-- Même classe de bug que 20260812090011 : `case when p_hold then 'held'
-- else 'available' end` est un `text`, pas un `earning_status`, sur un
-- UPDATE direct de colonne enum. Cast explicite ajouté.

create or replace function public.set_earning_hold(p_mission_id uuid, p_hold boolean, p_reason text default null)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_earning public.worker_earnings;
begin
  if not public.is_admin() then
    raise exception 'Action réservée aux administrateurs.';
  end if;

  select * into v_earning from public.worker_earnings where mission_id = p_mission_id;
  if v_earning.id is null then
    raise exception 'Aucun revenu trouvé pour cette mission.';
  end if;
  if v_earning.status = 'paid' then
    raise exception 'Ce revenu a déjà été versé, il ne peut plus être modifié.';
  end if;
  if v_earning.status = 'cancelled' then
    raise exception 'Ce revenu est annulé.';
  end if;

  update public.worker_earnings
  set status = (case when p_hold then 'held' else 'available' end)::public.earning_status
  where id = v_earning.id;

  perform public.log_mission_event(p_mission_id, case when p_hold then 'earning_held' else 'earning_released' end,
    jsonb_build_object('reason', p_reason));
  perform public.log_audit('financial_adjustment', 'worker_earning', v_earning.id,
    jsonb_build_object('action', case when p_hold then 'hold' else 'release' end, 'reason', p_reason));
end;
$$;

revoke all on function public.set_earning_hold(uuid, boolean, text) from public, anon, authenticated;
grant execute on function public.set_earning_hold(uuid, boolean, text) to authenticated;
