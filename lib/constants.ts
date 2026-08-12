import type {
  AccountStatus,
  BadgeStatus,
  CertificationStatus,
  DeliveryMode,
  DisputeCategory,
  DisputePriority,
  DisputeStatus,
  EarningStatus,
  EnrollmentStatus,
  InvoiceStatus,
  MissionPaymentStatus,
  MissionStatus,
  PaymentMethod,
  PaymentStatus,
  PayoutStatus,
  PhysicalCardStatus,
  PracticalStatus,
  QuestionType,
  QuoteStatus,
  RequestUrgency,
  ServiceRequestStatus,
  SkillLevel,
  TrainingProgressStatus,
  UniformOrderStatus,
  WorkerDocumentStatus,
  WorkerDocumentType,
  WorkerPresenceStatus,
  WorkerVerificationStatus,
} from "@/types";

export const APP_NAME = "NEYAM";
export const APP_TAGLINE = "Votre talent, notre priorité.";
export const APP_TAGLINE_SECONDARY = "Services • Confiance • Opportunités";
export const APP_DESCRIPTION =
  "Plateforme camerounaise d'emploi, de compétences et de services à la demande.";

export const SKILL_LEVEL_LABELS: Record<SkillLevel, string> = {
  beginner: "Débutant",
  intermediate: "Intermédiaire",
  advanced: "Avancé",
  expert: "Expert",
};

export const WORKER_VERIFICATION_LABELS: Record<WorkerVerificationStatus, string> = {
  not_submitted: "Profil en préparation",
  pending: "Vérification en attente",
  verified: "Profil vérifié",
  rejected: "Candidature refusée",
};

export const ACCOUNT_STATUS_LABELS: Record<AccountStatus, string> = {
  pending: "En attente",
  active: "Actif",
  suspended: "Suspendu",
  rejected: "Refusé",
};

export const DOCUMENT_TYPE_LABELS: Record<WorkerDocumentType, string> = {
  national_id: "Carte nationale d'identité",
  passport: "Passeport",
  cv: "CV",
  certificate: "Certificat",
  other: "Autre document",
};

export const DOCUMENT_STATUS_LABELS: Record<WorkerDocumentStatus, string> = {
  pending: "En attente de vérification",
  verified: "Vérifié",
  rejected: "Refusé",
};

export const WORKER_PRESENCE_LABELS: Record<WorkerPresenceStatus, string> = {
  available_now: "Disponible maintenant",
  available_today: "Disponible aujourd'hui",
  scheduled_only: "Sur rendez-vous uniquement",
  unavailable: "Indisponible",
};

export const SERVICE_REQUEST_STATUS_LABELS: Record<ServiceRequestStatus, string> = {
  draft: "Brouillon",
  submitted: "Envoyée",
  reviewing: "En cours d'affectation",
  matched: "Professionnel confirmé",
  cancelled: "Annulée",
  closed: "Terminée",
};

export const REQUEST_URGENCY_LABELS: Record<RequestUrgency, string> = {
  low: "Flexible",
  normal: "Normale",
  high: "Urgente",
  urgent: "Très urgente",
};

export const MISSION_STATUS_LABELS: Record<MissionStatus, string> = {
  assigned: "Proposée",
  accepted: "Acceptée",
  declined: "Refusée",
  on_the_way: "En route",
  arrived: "Arrivé",
  working: "En cours",
  completed: "Terminée",
  cancelled: "Annulée",
  disputed: "Litige",
};

// ---------------------------------------------------------------------------
// Phase 3 — tarification, paiements, revenus, avis, litiges
// ---------------------------------------------------------------------------

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  cash: "Espèces",
  orange_money: "Orange Money",
  mtn_momo: "MTN Mobile Money",
  bank_transfer: "Virement bancaire",
  card: "Carte bancaire",
  other: "Autre",
};

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  pending: "En attente",
  processing: "En cours de traitement",
  paid: "Payé",
  failed: "Échoué",
  refunded: "Remboursé",
  cancelled: "Annulé",
};

export const MISSION_PAYMENT_STATUS_LABELS: Record<MissionPaymentStatus, string> = {
  unpaid: "Non payée",
  partial: "Partiellement payée",
  paid: "Payée",
  refunded: "Remboursée",
};

export const QUOTE_STATUS_LABELS: Record<QuoteStatus, string> = {
  draft: "Brouillon",
  sent: "Envoyé",
  accepted: "Accepté",
  rejected: "Refusé",
  expired: "Expiré",
  cancelled: "Annulé",
};

export const EARNING_STATUS_LABELS: Record<EarningStatus, string> = {
  pending: "En attente",
  available: "Disponible",
  paid: "Versé",
  held: "Bloqué (litige)",
  cancelled: "Annulé",
};

export const PAYOUT_STATUS_LABELS: Record<PayoutStatus, string> = {
  pending: "En attente",
  processing: "En cours",
  paid: "Versé",
  failed: "Échoué",
  cancelled: "Annulé",
};

export const INVOICE_STATUS_LABELS: Record<InvoiceStatus, string> = {
  draft: "Brouillon",
  issued: "Émise",
  paid: "Payée",
  cancelled: "Annulée",
};

export const DISPUTE_STATUS_LABELS: Record<DisputeStatus, string> = {
  open: "Ouvert",
  reviewing: "En cours d'examen",
  resolved: "Résolu",
  rejected: "Rejeté",
  cancelled: "Annulé",
};

export const DISPUTE_CATEGORY_LABELS: Record<DisputeCategory, string> = {
  payment: "Paiement",
  theft: "Vol",
  damage: "Dommage matériel",
  behavior: "Comportement",
  service_quality: "Qualité de service",
  no_show: "Absence",
  safety: "Sécurité",
  other: "Autre",
};

export const DISPUTE_PRIORITY_LABELS: Record<DisputePriority, string> = {
  low: "Faible",
  normal: "Normale",
  high: "Élevée",
  urgent: "Urgente",
};

// ---------------------------------------------------------------------------
// Phase 4 — académie, examens, certifications, badges, tenues
// ---------------------------------------------------------------------------

export const DELIVERY_MODE_LABELS: Record<DeliveryMode, string> = {
  in_person: "Présentiel",
  online: "En ligne",
  hybrid: "Hybride",
};

export const ENROLLMENT_STATUS_LABELS: Record<EnrollmentStatus, string> = {
  enrolled: "Inscrit",
  in_progress: "En cours",
  completed: "Terminée",
  failed: "Échouée",
  cancelled: "Annulée",
};

export const TRAINING_PROGRESS_STATUS_LABELS: Record<TrainingProgressStatus, string> = {
  not_started: "Non commencé",
  in_progress: "En cours",
  completed: "Terminé",
};

export const QUESTION_TYPE_LABELS: Record<QuestionType, string> = {
  single_choice: "Choix unique",
  multiple_choice: "Choix multiple",
  true_false: "Vrai / Faux",
  short_answer: "Réponse libre",
};

export const PRACTICAL_STATUS_LABELS: Record<PracticalStatus, string> = {
  pending: "En attente",
  passed: "Réussie",
  failed: "Échouée",
};

export const CERTIFICATION_STATUS_LABELS: Record<CertificationStatus, string> = {
  active: "Active",
  expired: "Expirée",
  revoked: "Révoquée",
};

export const BADGE_STATUS_LABELS: Record<BadgeStatus, string> = {
  pending: "En attente",
  active: "Actif",
  suspended: "Suspendu",
  expired: "Expiré",
  revoked: "Révoqué",
  lost: "Déclaré perdu",
};

export const PHYSICAL_CARD_STATUS_LABELS: Record<PhysicalCardStatus, string> = {
  digital_only: "Numérique uniquement",
  physical_requested: "Carte physique demandée",
  printing: "En impression",
  ready: "Prête",
  delivered: "Livrée",
};

export const UNIFORM_ORDER_STATUS_LABELS: Record<UniformOrderStatus, string> = {
  pending: "En attente",
  confirmed: "Confirmée",
  preparing: "En préparation",
  ready: "Prête",
  delivered: "Livrée",
  cancelled: "Annulée",
};

/** Raisons d'inéligibilité renvoyées par evaluate_certification_eligibility / evaluate_badge_eligibility. */
export const ELIGIBILITY_REASON_LABELS: Record<string, string> = {
  worker_not_verified: "Le profil professionnel n'est pas encore vérifié.",
  account_not_active: "Le compte n'est pas actif.",
  no_course_configured: "Aucune formation n'est configurée pour cette certification.",
  course_not_completed: "La formation associée n'est pas encore terminée.",
  general_training_not_certified: "La formation générale NEYAM n'est pas encore certifiée.",
  badge_already_active: "Un badge actif ou suspendu existe déjà pour ce professionnel.",
};

export const WEEKDAY_LABELS = [
  "Dimanche",
  "Lundi",
  "Mardi",
  "Mercredi",
  "Jeudi",
  "Vendredi",
  "Samedi",
] as const;

export const CAMEROON_CITIES = [
  "Douala",
  "Yaoundé",
  "Bafoussam",
  "Bamenda",
  "Garoua",
  "Maroua",
  "Ngaoundéré",
  "Bertoua",
  "Ebolowa",
  "Buea",
  "Limbe",
  "Kribi",
  "Dschang",
  "Edéa",
] as const;

export const WORKER_NAV_ITEMS = [
  { label: "Tableau de bord", href: "/worker", enabled: true },
  { label: "Mon profil", href: "/worker/profil", enabled: true },
  { label: "Mes compétences", href: "/worker/competences", enabled: true },
  { label: "Mes documents", href: "/worker/documents", enabled: true },
  { label: "Disponibilités", href: "/worker/disponibilites", enabled: true },
  { label: "Calendrier", href: "/worker/calendrier", enabled: true },
  { label: "Missions", href: "/worker/missions", enabled: true },
  { label: "Messages", href: "/worker/messages", enabled: true },
  { label: "Formations", href: "/worker/formations", enabled: true },
  { label: "Certifications", href: "/worker/certifications", enabled: true },
  { label: "Mon badge", href: "/worker/badge", enabled: true },
  { label: "Tenues", href: "/worker/tenues", enabled: true },
  { label: "Revenus", href: "/worker/revenus", enabled: true },
  { label: "Évaluations", href: "/worker/evaluations", enabled: true },
  { label: "Litiges", href: "/worker/litiges", enabled: true },
  { label: "Notifications", href: "/worker/notifications", enabled: true },
  { label: "Paramètres", href: "/worker/parametres", enabled: true },
  { label: "Assistance", href: "/worker/assistance", enabled: false },
] as const;

export const CLIENT_NAV_ITEMS = [
  { label: "Tableau de bord", href: "/client", enabled: true },
  { label: "Trouver un professionnel", href: "/client/trouver", enabled: true },
  { label: "Mes favoris", href: "/client/favoris", enabled: true },
  { label: "Demander un service", href: "/client/demander", enabled: true },
  { label: "Mes demandes", href: "/client/demandes", enabled: true },
  { label: "Missions", href: "/client/missions", enabled: true },
  { label: "Calendrier", href: "/client/calendrier", enabled: true },
  { label: "Paiements", href: "/client/paiements", enabled: true },
  { label: "Messages", href: "/client/messages", enabled: true },
  { label: "Évaluations", href: "/client/evaluations", enabled: true },
  { label: "Litiges", href: "/client/litiges", enabled: true },
  { label: "Notifications", href: "/client/notifications", enabled: true },
  { label: "Paramètres", href: "/client/parametres", enabled: true },
  { label: "Assistance", href: "/client/assistance", enabled: false },
] as const;

export const ADMIN_NAV_ITEMS = [
  { label: "Tableau de bord", href: "/admin", enabled: true },
  { label: "Statistiques", href: "/admin/statistiques", enabled: true },
  { label: "Candidatures", href: "/admin/candidatures", enabled: true },
  { label: "Travailleurs", href: "/admin/travailleurs", enabled: true },
  { label: "Clients", href: "/admin/clients", enabled: false },
  { label: "Demandes", href: "/admin/demandes", enabled: true },
  { label: "Documents", href: "/admin/documents", enabled: true },
  { label: "Catégories", href: "/admin/categories", enabled: true },
  { label: "Compétences", href: "/admin/competences", enabled: false },
  { label: "Missions", href: "/admin/missions", enabled: true },
  { label: "Calendrier", href: "/admin/calendrier", enabled: true },
  { label: "Formations", href: "/admin/formations", enabled: true },
  { label: "Certifications", href: "/admin/certifications", enabled: true },
  { label: "Badges", href: "/admin/badges", enabled: true },
  { label: "Tenues", href: "/admin/tenues", enabled: true },
  { label: "Devis", href: "/admin/devis", enabled: true },
  { label: "Paiements", href: "/admin/paiements", enabled: true },
  { label: "Revenus", href: "/admin/revenus", enabled: true },
  { label: "Versements", href: "/admin/versements", enabled: true },
  { label: "Incidents", href: "/admin/incidents", enabled: true },
  { label: "Historique", href: "/admin/historique", enabled: true },
  { label: "Notifications", href: "/admin/notifications", enabled: true },
  { label: "Paramètres", href: "/admin/parametres", enabled: true },
] as const;
