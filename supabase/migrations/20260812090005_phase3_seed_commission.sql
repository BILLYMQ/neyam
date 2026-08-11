-- NEYA — Phase 3 : commission globale de référence
-- ============================================================
-- Règle par défaut : 15 % (1500 points de base), modifiable depuis
-- /admin sans redéploiement. Aucune valeur codée en dur côté frontend.

insert into public.commission_rules (name, commission_type, percentage_bps, category_id, is_active)
values ('Commission standard NEYA', 'percentage', 1500, null, true);
