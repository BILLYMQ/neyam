-- NEYA — Phase 1 : catégories professionnelles de référence
-- ============================================================
-- Données de référence indispensables au fonctionnement de l'application
-- (formulaires d'inscription, filtres...) : incluses en migration plutôt
-- qu'en seed de développement pour être présentes dans tous les
-- environnements, y compris la production.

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
