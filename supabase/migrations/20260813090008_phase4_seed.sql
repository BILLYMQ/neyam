-- NEYA — Phase 4 : contenu de référence (seed)
-- ============================================================
-- Formation générale obligatoire, sa certification associée, un examen
-- minimal (nécessaire pour que le scénario de test live section 32/39
-- soit réellement exerçable), et les 3 produits de tenue demandés. Les prix
-- des tenues restent `NULL` (non commercialisables) tant qu'un admin ne
-- les configure pas — aucun prix inventé.

do $$
declare
  v_certification_id uuid;
  v_course_id uuid;
  v_assessment_id uuid;
  v_q1 uuid;
  v_q2 uuid;
  v_q3 uuid;
begin
  insert into public.certifications (title, code, description, validity_months, is_active)
  values (
    'Professionnel NEYA — Règles générales',
    'NEYA-GENERAL',
    'Certification de base attestant qu''un professionnel connaît et respecte les règles générales NEYA : comportement, ponctualité, confidentialité, sécurité.',
    24,
    true
  )
  returning id into v_certification_id;

  insert into public.training_courses (
    title, slug, description, level, duration_hours, delivery_mode,
    certification_enabled, certification_id, passing_score, is_active
  )
  values (
    'Formation générale du Professionnel NEYA',
    'formation-generale-professionnel-neya',
    'Formation obligatoire pour tout professionnel souhaitant obtenir le badge NEYA : comportement professionnel, ponctualité, confidentialité, sécurité et règlement NEYA.',
    'beginner', 3, 'online',
    true, v_certification_id, 70, true
  )
  returning id into v_course_id;

  insert into public.training_modules (course_id, title, description, position, estimated_minutes, content, is_required)
  values
    (v_course_id, 'Présentation de NEYA', 'Mission, valeurs et fonctionnement de la plateforme NEYA.', 1, 15, 'NEYA connecte des professionnels vérifiés à des clients pour des services à la demande au Cameroun.', true),
    (v_course_id, 'Comportement professionnel', 'Attitude attendue envers les clients et les autres professionnels.', 2, 15, 'Politesse, tenue correcte, communication claire et respectueuse en toutes circonstances.', true),
    (v_course_id, 'Ponctualité', 'Importance du respect des horaires convenus.', 3, 10, 'Prévenir immédiatement le client en cas de retard, ne jamais laisser sans nouvelles.', true),
    (v_course_id, 'Confidentialité', 'Protection des informations des clients.', 4, 10, 'Aucune information sur un client (adresse, habitudes, biens) ne doit être partagée avec un tiers.', true),
    (v_course_id, 'Respect du client', 'Cadre relationnel professionnel avec le client.', 5, 10, 'Respecter les biens, les choix et la vie privée du client en toutes circonstances.', true),
    (v_course_id, 'Protection des biens', 'Précautions à prendre sur le lieu de la mission.', 6, 10, 'Manipuler avec soin le matériel et les biens du client ; signaler immédiatement tout incident.', true),
    (v_course_id, 'Sécurité', 'Bonnes pratiques de sécurité sur les missions.', 7, 15, 'Respecter les consignes de sécurité, ne jamais prendre de risque inutile pour soi ou le client.', true),
    (v_course_id, 'Gestion des incidents', 'Comment réagir face à un incident ou un litige.', 8, 15, 'Signaler tout incident à NEYA sans délai ; ne jamais tenter de le résoudre seul par la force.', true),
    (v_course_id, 'Utilisation de NEYA', 'Prise en main de la plateforme (missions, paiements, avis).', 9, 15, 'Utilisation de l''application pour accepter les missions, suivre les paiements et répondre aux avis.', true),
    (v_course_id, 'Règlement professionnel', 'Charte et règles disciplinaires NEYA.', 10, 15, 'Le non-respect du règlement peut entraîner la suspension du badge professionnel.', true);

  insert into public.training_assessments (course_id, title, description, passing_score, max_attempts)
  values (v_course_id, 'Examen général NEYA', 'Évalue la compréhension des règles générales du professionnel NEYA.', 70, 3)
  returning id into v_assessment_id;

  insert into public.training_questions (assessment_id, question, question_type, position, points)
  values (v_assessment_id, 'Que devez-vous faire si vous êtes en retard sur une mission ?', 'single_choice', 1, 1)
  returning id into v_q1;
  insert into public.training_question_options (question_id, label, is_correct, position) values
    (v_q1, 'Prévenir le client immédiatement', true, 1),
    (v_q1, 'Ne rien dire et arriver en retard sans explication', false, 2),
    (v_q1, 'Annuler la mission sans prévenir', false, 3);

  insert into public.training_questions (assessment_id, question, question_type, position, points)
  values (v_assessment_id, 'La confidentialité des informations du client est-elle obligatoire ?', 'true_false', 2, 1)
  returning id into v_q2;
  insert into public.training_question_options (question_id, label, is_correct, position) values
    (v_q2, 'Vrai', true, 1),
    (v_q2, 'Faux', false, 2);

  insert into public.training_questions (assessment_id, question, question_type, position, points)
  values (v_assessment_id, 'Parmi ces éléments, lesquels font partie du comportement professionnel NEYA ?', 'multiple_choice', 3, 2)
  returning id into v_q3;
  insert into public.training_question_options (question_id, label, is_correct, position) values
    (v_q3, 'Ponctualité', true, 1),
    (v_q3, 'Respect du client', true, 2),
    (v_q3, 'Négligence du matériel', false, 3);
end $$;

insert into public.uniform_products (name, description, category, price, sizes, is_active)
values
  ('T-shirt NEYA', 'T-shirt professionnel avec logo NEYA.', 'haut', null, array['S', 'M', 'L', 'XL', 'XXL'], true),
  ('Polo NEYA', 'Polo professionnel avec logo NEYA brodé.', 'haut', null, array['S', 'M', 'L', 'XL', 'XXL'], true),
  ('Tour de cou NEYA', 'Tour de cou avec porte-badge NEYA.', 'accessoire', null, array['Taille unique'], true);
