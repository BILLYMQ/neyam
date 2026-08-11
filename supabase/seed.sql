-- NEYA — Seed de développement local (exécuté par `supabase db reset`)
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
