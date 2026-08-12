-- NEYAM — Seed de développement local (exécuté par `supabase db reset`)
-- ============================================================
-- Les catégories professionnelles sont déjà créées par la migration
-- 20260810120006_seed_service_categories.sql (présente dans tous les
-- environnements, y compris production). Ce fichier ne fait que garantir
-- leur présence après un reset local complet — il ne crée volontairement
-- aucun faux utilisateur ni donnée de test factice.

insert into public.service_categories (name, slug, description) values
  ('Nettoyage', 'nettoyage', 'Ménage, entretien de locaux, nettoyage à domicile.'),
  ('Bâtiment', 'batiment', 'Maçonnerie, gros œuvre, second œuvre.'),
  ('Automobile', 'automobile', 'Mécanique automobile, entretien de véhicules.'),
  ('Électricité', 'electricite', 'Installation et dépannage électrique.'),
  ('Plomberie', 'plomberie', 'Installation et réparation de plomberie.'),
  ('Climatisation', 'climatisation', 'Installation et entretien de climatisation.'),
  ('Électronique', 'electronique', 'Réparation et installation d''appareils électroniques.'),
  ('Cuisine', 'cuisine', 'Cuisine à domicile, traiteur, pâtisserie.'),
  ('Événementiel', 'evenementiel', 'Organisation et animation d''événements.'),
  ('Éducation', 'education', 'Répétition scolaire, soutien pédagogique.'),
  ('Numérique', 'numerique', 'Informatique, création de contenu, développement web.'),
  ('Commerce', 'commerce', 'Vente, gestion commerciale.'),
  ('Logistique', 'logistique', 'Déménagement, transport, livraison.'),
  ('Artisanat', 'artisanat', 'Couture, artisanat d''art, création manuelle.')
on conflict (slug) do nothing;

-- Catalogue de compétences (déjà créé par
-- 20260810180004_seed_skills_catalog.sql en production) — répété ici pour
-- garantir sa présence après un reset local complet.
insert into public.skills (category_id, name, slug, description)
select c.id, s.name, s.slug, s.description
from (values
  ('nettoyage', 'Ménage à domicile', 'menage-a-domicile', null),
  ('nettoyage', 'Nettoyage de bureaux', 'nettoyage-de-bureaux', null),
  ('batiment', 'Maçonnerie', 'maconnerie', null),
  ('batiment', 'Peinture bâtiment', 'peinture-batiment', null),
  ('automobile', 'Mécanique automobile', 'mecanique-automobile', null),
  ('automobile', 'Entretien de véhicules', 'entretien-de-vehicules', null),
  ('electricite', 'Installation électrique', 'installation-electrique', null),
  ('electricite', 'Dépannage électrique', 'depannage-electrique', null),
  ('plomberie', 'Installation sanitaire', 'installation-sanitaire', null),
  ('plomberie', 'Réparation de plomberie', 'reparation-de-plomberie', null),
  ('climatisation', 'Installation de climatisation', 'installation-climatisation', null),
  ('climatisation', 'Entretien de climatisation', 'entretien-climatisation', null),
  ('electronique', 'Réparation d''appareils électroniques', 'reparation-appareils-electroniques', null),
  ('cuisine', 'Cuisine à domicile', 'cuisine-a-domicile', null),
  ('cuisine', 'Pâtisserie', 'patisserie', null),
  ('evenementiel', 'Organisation d''événements', 'organisation-evenements', null),
  ('evenementiel', 'Animation événementielle', 'animation-evenementielle', null),
  ('education', 'Répétition scolaire', 'repetition-scolaire', null),
  ('education', 'Soutien pédagogique', 'soutien-pedagogique', null),
  ('numerique', 'Développement web', 'developpement-web', null),
  ('numerique', 'Création de contenu', 'creation-de-contenu', null),
  ('numerique', 'Photographie', 'photographie', null),
  ('commerce', 'Vente', 'vente', null),
  ('commerce', 'Gestion commerciale', 'gestion-commerciale', null),
  ('logistique', 'Déménagement', 'demenagement', null),
  ('logistique', 'Livraison', 'livraison', null),
  ('artisanat', 'Couture', 'couture', null),
  ('artisanat', 'Artisanat d''art', 'artisanat-d-art', null)
) as s(category_slug, name, slug, description)
join public.service_categories c on c.slug = s.category_slug
on conflict (slug) do nothing;
