-- NEYA — Correctif de complétude Phase 1 : catalogue de compétences
-- ============================================================
-- Trouvé lors de la validation live de la Phase 1 : la table `skills`
-- était vide et aucune interface admin fonctionnelle ne permet encore d'en
-- créer (/admin/competences est un placeholder « Bientôt disponible »).
-- Sans compétences disponibles, aucun worker ne peut sélectionner de
-- compétence principale ni donc soumettre sa candidature — cassant le
-- parcours de validation défini en section 37 du brief Phase 1.
-- Compétences de référence alignées sur les catégories déjà seedées
-- (migration ..._seed_service_categories.sql).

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
