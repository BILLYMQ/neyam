-- NEYAM — Phase 5 : rebranding NEYA → NEYAM
-- ============================================================
-- Rebrand complet demandé par l'utilisateur : nom affiché, mais aussi les
-- valeurs métier stockées en base (code de certification, préfixes de
-- numérotation, textes seedés). Aucune donnée réelle n'existe encore en
-- production (seules des données de test, systématiquement nettoyées
-- après chaque scénario live, ont existé jusqu'ici) : cette migration peut
-- donc renommer sans script de rétro-compatibilité.
--
-- Les migrations historiques (Phases 1-4) ne sont volontairement PAS
-- réécrites : elles restent le compte-rendu exact de ce qui a été exécuté
-- à l'époque. Seules les valeurs vivantes en base et les fonctions
-- encore actives sont mises à jour ici, comme pour tout correctif Phase 3/4.

-- Numérotation : nouveaux préfixes pour les certificats et badges émis à
-- partir de maintenant (les séquences elles-mêmes ne sont pas réinitialisées :
-- l'exactitude et l'absence de doublon priment sur la continuité du préfixe).
create or replace function public.next_certificate_number()
returns text
language sql
security definer
set search_path = public
as $$
  select 'CERT-NEYAM-' || to_char(now(), 'YYYY') || '-' || lpad(nextval('public.certificate_number_seq')::text, 6, '0');
$$;

create or replace function public.next_badge_number()
returns text
language sql
security definer
set search_path = public
as $$
  select 'NEYAM-' || to_char(now(), 'YYYY') || '-' || lpad(nextval('public.badge_number_seq')::text, 6, '0');
$$;

revoke execute on function public.next_certificate_number() from public, anon, authenticated;
revoke execute on function public.next_badge_number() from public, anon, authenticated;

-- evaluate_badge_eligibility() : la certification générale de référence
-- change de code (NEYA-GENERAL → NEYAM-GENERAL), cohérent avec la mise à
-- jour de la ligne `certifications` ci-dessous.
create or replace function public.evaluate_badge_eligibility(p_worker_id uuid)
returns table(eligible boolean, reasons text[])
language plpgsql
security definer
set search_path = public
stable
as $$
declare
  v_worker public.workers;
  v_profile public.profiles;
  v_reasons text[] := array[]::text[];
  v_existing_badge public.worker_badges;
  v_general_certified boolean;
begin
  select * into v_worker from public.workers where id = p_worker_id;
  if v_worker.id is null then
    raise exception 'Professionnel introuvable.';
  end if;

  if not (public.is_admin() or v_worker.profile_id = auth.uid()) then
    raise exception 'Action non autorisée.';
  end if;

  select * into v_profile from public.profiles where id = v_worker.profile_id;

  if v_worker.verification_status <> 'verified' then
    v_reasons := array_append(v_reasons, 'worker_not_verified');
  end if;

  if v_profile.account_status <> 'active' then
    v_reasons := array_append(v_reasons, 'account_not_active');
  end if;

  v_general_certified := exists (
    select 1 from public.worker_certifications wc
    join public.certifications c on c.id = wc.certification_id
    where wc.worker_id = p_worker_id and wc.status = 'active' and c.code = 'NEYAM-GENERAL'
  );
  if not v_general_certified then
    v_reasons := array_append(v_reasons, 'general_training_not_certified');
  end if;

  select * into v_existing_badge from public.worker_badges where worker_id = p_worker_id;
  if v_existing_badge.id is not null and v_existing_badge.status in ('active', 'suspended') then
    v_reasons := array_append(v_reasons, 'badge_already_active');
  end if;

  return query select (array_length(v_reasons, 1) is null), v_reasons;
end;
$$;

revoke all on function public.evaluate_badge_eligibility(uuid) from public, anon, authenticated;
grant execute on function public.evaluate_badge_eligibility(uuid) to authenticated;

-- Données seedées (Phase 4) : renommage des textes visibles.
update public.certifications
set code = 'NEYAM-GENERAL',
    title = 'Professionnel NEYAM — Règles générales',
    description = replace(description, 'NEYA', 'NEYAM')
where code = 'NEYA-GENERAL';

update public.training_courses
set title = replace(title, 'NEYA', 'NEYAM'),
    description = replace(description, 'NEYA', 'NEYAM')
where title ilike '%neya%' and title not ilike '%neyam%';

update public.training_modules
set content = replace(content, 'NEYA', 'NEYAM')
where content ilike '%neya%' and content not ilike '%neyam%';

update public.uniform_products
set name = replace(name, 'NEYA', 'NEYAM'),
    description = replace(description, 'NEYA', 'NEYAM')
where name ilike '%neya%' and name not ilike '%neyam%';
