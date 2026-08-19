import type {
  AccountStatus,
  BadgeStatus,
  CandidateDocumentReportStatus,
  CandidateDocumentType,
  CertificationStatus,
  CompanyInvitationStatus,
  CompanyMemberRole,
  CompanyVerificationStatus,
  DeliveryMode,
  DisputeCategory,
  DisputePriority,
  DisputeStatus,
  EarningStatus,
  EmploymentType,
  EnrollmentStatus,
  InvoiceStatus,
  JobApplicationStatus,
  JobInterviewStatus,
  JobInterviewType,
  JobInvitationStatus,
  JobOfferStatus,
  JobPostStatus,
  JobRejectionReason,
  JobReportReason,
  JobReportStatus,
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
  SalaryPeriod,
  ServiceRequestStatus,
  SkillLevel,
  StaffingCandidateStatus,
  StaffingRequestStatus,
  TrainingProgressStatus,
  UniformOrderStatus,
  WorkerDocumentStatus,
  WorkerDocumentType,
  WorkerPresenceStatus,
  WorkerVerificationStatus,
  WorkplaceType,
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

// ---------------------------------------------------------------------------
// Phase 6.5 — NEYAM Emploi
// ---------------------------------------------------------------------------

export const EMPLOYMENT_TYPE_LABELS: Record<EmploymentType, string> = {
  permanent: "CDI",
  fixed_term: "CDD",
  temporary: "Temporaire",
  part_time: "Temps partiel",
  internship: "Stage",
  apprenticeship: "Apprentissage",
  freelance: "Freelance",
  daily: "Journalier",
  seasonal: "Saisonnier",
};

export const WORKPLACE_TYPE_LABELS: Record<WorkplaceType, string> = {
  onsite: "Sur site",
  hybrid: "Hybride",
  remote: "Télétravail",
};

export const SALARY_PERIOD_LABELS: Record<SalaryPeriod, string> = {
  hourly: "/heure",
  daily: "/jour",
  weekly: "/semaine",
  monthly: "/mois",
  yearly: "/an",
};

export const JOB_POST_STATUS_LABELS: Record<JobPostStatus, string> = {
  draft: "Brouillon",
  pending_review: "En attente de validation",
  published: "Publiée",
  paused: "En pause",
  closed: "Clôturée",
  filled: "Pourvue",
  rejected: "Refusée",
  archived: "Archivée",
};

export const COMPANY_VERIFICATION_STATUS_LABELS: Record<CompanyVerificationStatus, string> = {
  pending: "En attente de vérification",
  verified: "Vérifiée",
  rejected: "Refusée",
  suspended: "Suspendue",
};

export const COMPANY_MEMBER_ROLE_LABELS: Record<CompanyMemberRole, string> = {
  owner: "Propriétaire",
  recruiter: "Recruteur",
  manager: "Gestionnaire",
  viewer: "Observateur",
};

export const JOB_APPLICATION_STATUS_LABELS: Record<JobApplicationStatus, string> = {
  draft: "Brouillon",
  submitted: "Envoyée",
  under_review: "En cours d'examen",
  shortlisted: "Présélectionné(e)",
  interview: "Entretien",
  finalist: "Finaliste",
  offered: "Offre reçue",
  hired: "Embauché(e)",
  rejected: "Non retenue",
  withdrawn: "Retirée",
};

export const JOB_INVITATION_STATUS_LABELS: Record<JobInvitationStatus, string> = {
  pending: "En attente",
  accepted: "Acceptée",
  declined: "Refusée",
  expired: "Expirée",
};

export const JOB_INTERVIEW_TYPE_LABELS: Record<JobInterviewType, string> = {
  in_person: "En personne",
  phone: "Téléphone",
  video: "Visioconférence",
};

export const JOB_INTERVIEW_STATUS_LABELS: Record<JobInterviewStatus, string> = {
  proposed: "Proposé",
  confirmed: "Confirmé",
  completed: "Terminé",
  cancelled: "Annulé",
  no_show: "Absence",
  rescheduled: "Reprogrammé",
};

export const JOB_OFFER_STATUS_LABELS: Record<JobOfferStatus, string> = {
  draft: "Brouillon",
  sent: "Envoyée",
  accepted: "Acceptée",
  declined: "Refusée",
  expired: "Expirée",
  withdrawn: "Retirée",
};

export const STAFFING_REQUEST_STATUS_LABELS: Record<StaffingRequestStatus, string> = {
  draft: "Brouillon",
  submitted: "Envoyée",
  reviewing: "En examen",
  sourcing: "Recherche en cours",
  shortlist_ready: "Présélection prête",
  approved: "Approuvée",
  staffed: "Équipe constituée",
  completed: "Terminée",
  cancelled: "Annulée",
};

export const STAFFING_CANDIDATE_STATUS_LABELS: Record<StaffingCandidateStatus, string> = {
  proposed: "Proposé(e)",
  accepted: "Accepté(e)",
  declined: "Refusé(e)",
  replaced: "Remplacé(e)",
};

export const JOB_REPORT_REASON_LABELS: Record<JobReportReason, string> = {
  fraud: "Fraude",
  misleading_salary: "Salaire trompeur",
  abusive_content: "Contenu abusif",
  discrimination: "Discrimination",
  illegal_request: "Demande illégale",
  fake_employer: "Faux employeur",
  other: "Autre",
};

export const JOB_REPORT_STATUS_LABELS: Record<JobReportStatus, string> = {
  open: "Ouvert",
  reviewing: "En cours d'examen",
  resolved: "Résolu",
  dismissed: "Rejeté",
};

export const CANDIDATE_DOCUMENT_TYPE_LABELS: Record<CandidateDocumentType, string> = {
  cv: "CV",
  cover_letter: "Lettre de motivation",
  diploma: "Diplôme",
  certificate: "Certificat",
  reference: "Référence",
  other: "Autre document",
};

// ---------------------------------------------------------------------------
// Phase 6.6 — documents, messagerie emploi, alertes, multi-entreprise
// ---------------------------------------------------------------------------

export const JOB_REJECTION_REASON_LABELS: Record<JobRejectionReason, string> = {
  experience: "Expérience insuffisante",
  skill: "Compétences non correspondantes",
  availability: "Disponibilité incompatible",
  salary: "Prétention salariale",
  position_filled: "Poste déjà pourvu",
  other: "Autre",
};

export const CANDIDATE_DOCUMENT_REPORT_STATUS_LABELS: Record<CandidateDocumentReportStatus, string> = {
  open: "Ouvert",
  reviewing: "En cours d'examen",
  resolved: "Résolu",
  dismissed: "Rejeté",
};

export const COMPANY_INVITATION_STATUS_LABELS: Record<CompanyInvitationStatus, string> = {
  pending: "En attente",
  accepted: "Acceptée",
  declined: "Refusée",
  expired: "Expirée",
  revoked: "Révoquée",
};

export const JOB_ALERT_FREQUENCY_LABELS: Record<string, string> = {
  instant: "Instantanée",
  daily: "Quotidienne",
  weekly: "Hebdomadaire",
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

/** Icônes de navigation (traits fins, cohérentes avec le reste du Design System). */
export const NAV_ICON_PATHS = {
  dashboard: "M4 13h6V4H4v9zM14 20h6v-9h-6v9zM4 20h6v-4H4v4zM14 10h6V4h-6v6z",
  profile: "M12 12a4 4 0 100-8 4 4 0 000 8zM4 20a8 8 0 0116 0",
  skills: "M9 12l2 2 4-4M12 3l8 4-8 4-8-4 8-4zM4 11l8 4 8-4M4 15l8 4 8-4",
  documents: "M6 3h9l5 5v13H6V3zM14 3v5h5",
  availability: "M8 3v3M16 3v3M4 9h16M5 6h14a1 1 0 011 1v12a1 1 0 01-1 1H5a1 1 0 01-1-1V7a1 1 0 011-1z",
  calendar: "M8 3v3M16 3v3M4 9h16M5 6h14a1 1 0 011 1v12a1 1 0 01-1 1H5a1 1 0 01-1-1V7a1 1 0 011-1z",
  missions: "M9 11l3 3L22 4M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11",
  messages: "M21 11.5a8.38 8.38 0 01-.9 3.8 8.5 8.5 0 01-7.6 4.7 8.38 8.38 0 01-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 01-.9-3.8 8.5 8.5 0 014.7-7.6 8.38 8.38 0 013.8-.9h.5a8.48 8.48 0 018 8v.5z",
  academy: "M4 5.5A2.5 2.5 0 016.5 3H20v15H6.5A2.5 2.5 0 004 15.5v-10zM4 15.5A2.5 2.5 0 006.5 18H20",
  certifications: "M12 3l7 3v6c0 4.5-3 8-7 9-4-1-7-4.5-7-9V6l7-3z",
  badge: "M9 12l2 2 4-4M12 3l8 4-8 4-8-4 8-4zM4 11l8 4 8-4M4 15l8 4 8-4",
  uniforms: "M8 21h8M9 21v-6M15 21v-6M6 10a3 3 0 013-3 3 3 0 016 0 3 3 0 013 3v1a2 2 0 01-2 2H8a2 2 0 01-2-2v-1z",
  revenue: "M3 10h18M6 15h2M3 6h18v12H3V6z",
  reviews: "M12 17.3l-5.4 3.2 1.4-6-4.6-4 6-.5L12 4l2.6 5.9 6 .5-4.6 4 1.4 6z",
  disputes: "M12 9v4m0 4h.01M10.3 3.9L2.5 17a1.5 1.5 0 001.3 2.3h16.4a1.5 1.5 0 001.3-2.3L13.7 3.9a1.5 1.5 0 00-2.6 0z",
  notifications: "M18 8a6 6 0 10-12 0c0 7-3 9-3 9h18s-3-2-3-9zM13.73 21a2 2 0 01-3.46 0",
  settings: "M12 15a3 3 0 100-6 3 3 0 000 6zM19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 11-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 11-4 0v-.09a1.65 1.65 0 00-1-1.51 1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 11-2.83-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 110-4h.09a1.65 1.65 0 001.51-1 1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 112.83-2.83l.06.06a1.65 1.65 0 001.82.33H9a1.65 1.65 0 001-1.51V3a2 2 0 114 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 112.83 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9a1.65 1.65 0 001.51 1H21a2 2 0 110 4h-.09a1.65 1.65 0 00-1.51 1z",
  assistance: "M12 22s8-4 8-10V6l-8-3-8 3v6c0 6 8 10 8 10z",
  search: "M11 19a8 8 0 100-16 8 8 0 000 16zM21 21l-4.3-4.3",
  favorites: "M12 21s-7.5-4.6-10-9.1C.5 8.2 2.4 5 5.8 5c1.9 0 3.4 1 4.2 2.4C10.8 6 12.3 5 14.2 5c3.4 0 5.3 3.2 3.8 6.9C19.5 16.4 12 21 12 21z",
  request: "M12 5v14M5 12h14",
  payments: "M3 10h18M6 15h2M3 6h18v12H3V6z",
  categories: "M4 4h6v6H4V4zM14 4h6v6h-6V4zM4 14h6v6H4v-6zM14 14h6v6h-6v-6z",
  history: "M12 8v4l3 3M4 12a8 8 0 118 8",
  network: "M17 8a3 3 0 11-6 0 3 3 0 016 0zM7 13a3 3 0 11-6 0 3 3 0 016 0zM12 22a9 9 0 00-9-9M12 22a9 9 0 019-9",
  invoices: "M6 3h9l5 5v13H6V3zM14 3v5h5M9 13h6M9 17h6",
  stats: "M4 20V10M12 20V4M20 20v-7",
  jobs: "M9 7V5a2 2 0 012-2h2a2 2 0 012 2v2M4 7h16v12a2 2 0 01-2 2H6a2 2 0 01-2-2V7zM4 12h16",
  company: "M4 21V6a1 1 0 011-1h6a1 1 0 011 1v15M14 21V10a1 1 0 011-1h4a1 1 0 011 1v11M8 9h.01M8 13h.01M8 17h.01",
  interviews: "M15 10l5-3v10l-5-3M4 7h11a1 1 0 011 1v8a1 1 0 01-1 1H4a1 1 0 01-1-1V8a1 1 0 011-1z",
  invitations: "M3 8l9 6 9-6M3 6h18a1 1 0 011 1v10a1 1 0 01-1 1H3a1 1 0 01-1-1V7a1 1 0 011-1z",
  cv: "M6 3h9l5 5v13H6V3zM14 3v5h5M9 12a2 2 0 100-4 2 2 0 000 4zM6 18c.5-2.5 2.3-4 4-4s3.5 1.5 4 4",
  placements: "M17 8a3 3 0 11-6 0 3 3 0 016 0zM7 13a3 3 0 11-6 0 3 3 0 016 0zM1 21a6 6 0 0112 0M11 21a6 6 0 0112 0",
} as const;

export type NavIconKey = keyof typeof NAV_ICON_PATHS;

export interface NavItem {
  label: string;
  href: string;
  enabled: boolean;
  icon: NavIconKey;
}

export interface NavGroup {
  group: string;
  items: readonly NavItem[];
}

export const WORKER_NAV_GROUPS: readonly NavGroup[] = [
  {
    group: "Activité",
    items: [
      { label: "Tableau de bord", href: "/worker", enabled: true, icon: "dashboard" },
      { label: "Missions", href: "/worker/missions", enabled: true, icon: "missions" },
      { label: "Calendrier", href: "/worker/calendrier", enabled: true, icon: "calendar" },
      { label: "Disponibilités", href: "/worker/disponibilites", enabled: true, icon: "availability" },
      { label: "Messages", href: "/worker/messages", enabled: true, icon: "messages" },
    ],
  },
  {
    group: "Profil",
    items: [
      { label: "Mon profil", href: "/worker/profil", enabled: true, icon: "profile" },
      { label: "Mes compétences", href: "/worker/competences", enabled: true, icon: "skills" },
      { label: "Mes documents", href: "/worker/documents", enabled: true, icon: "documents" },
    ],
  },
  {
    group: "NEYAM Academy",
    items: [
      { label: "Formations", href: "/worker/formations", enabled: true, icon: "academy" },
      { label: "Certifications", href: "/worker/certifications", enabled: true, icon: "certifications" },
      { label: "Mon badge", href: "/worker/badge", enabled: true, icon: "badge" },
      { label: "Tenues", href: "/worker/tenues", enabled: true, icon: "uniforms" },
    ],
  },
  {
    group: "NEYAM Emploi",
    items: [
      { label: "Emplois", href: "/worker/emplois", enabled: true, icon: "jobs" },
      { label: "Mes candidatures", href: "/worker/candidatures", enabled: true, icon: "documents" },
      { label: "Invitations", href: "/worker/invitations", enabled: true, icon: "invitations" },
      { label: "Entretiens", href: "/worker/entretiens", enabled: true, icon: "interviews" },
      { label: "Messages emploi", href: "/worker/messages-emploi", enabled: true, icon: "messages" },
      { label: "Alertes emploi", href: "/worker/alertes-emploi", enabled: true, icon: "notifications" },
      { label: "Mon CV", href: "/worker/cv", enabled: true, icon: "cv" },
      { label: "Mes documents emploi", href: "/worker/documents-emploi", enabled: true, icon: "documents" },
      { label: "Préférences emploi", href: "/worker/preferences-emploi", enabled: true, icon: "settings" },
    ],
  },
  {
    group: "Finance",
    items: [{ label: "Revenus", href: "/worker/revenus", enabled: true, icon: "revenue" }],
  },
  {
    group: "Gestion",
    items: [
      { label: "Évaluations", href: "/worker/evaluations", enabled: true, icon: "reviews" },
      { label: "Litiges", href: "/worker/litiges", enabled: true, icon: "disputes" },
      { label: "Notifications", href: "/worker/notifications", enabled: true, icon: "notifications" },
      { label: "Paramètres", href: "/worker/parametres", enabled: true, icon: "settings" },
      { label: "Assistance", href: "/worker/assistance", enabled: false, icon: "assistance" },
    ],
  },
] as const;

export const COMPANY_NAV_GROUPS: readonly NavGroup[] = [
  {
    group: "Activité",
    items: [
      { label: "Tableau de bord", href: "/entreprise", enabled: true, icon: "dashboard" },
      { label: "Offres", href: "/entreprise/offres", enabled: true, icon: "jobs" },
      { label: "Candidatures", href: "/entreprise/candidatures", enabled: true, icon: "documents" },
      { label: "Candidats", href: "/entreprise/candidats", enabled: true, icon: "search" },
      { label: "Entretiens", href: "/entreprise/entretiens", enabled: true, icon: "interviews" },
      { label: "Placements", href: "/entreprise/placements", enabled: true, icon: "placements" },
      { label: "Messages", href: "/entreprise/messages", enabled: true, icon: "messages" },
    ],
  },
  {
    group: "Gestion",
    items: [
      { label: "Notifications", href: "/entreprise/notifications", enabled: true, icon: "notifications" },
      { label: "Paramètres", href: "/entreprise/parametres", enabled: true, icon: "settings" },
    ],
  },
] as const;

export const CLIENT_NAV_GROUPS: readonly NavGroup[] = [
  {
    group: "Activité",
    items: [
      { label: "Tableau de bord", href: "/client", enabled: true, icon: "dashboard" },
      { label: "Trouver un professionnel", href: "/client/trouver", enabled: true, icon: "search" },
      { label: "Mes favoris", href: "/client/favoris", enabled: true, icon: "favorites" },
      { label: "Demander un service", href: "/client/demander", enabled: true, icon: "request" },
      { label: "Mes demandes", href: "/client/demandes", enabled: true, icon: "documents" },
      { label: "Missions", href: "/client/missions", enabled: true, icon: "missions" },
      { label: "Calendrier", href: "/client/calendrier", enabled: true, icon: "calendar" },
      { label: "Messages", href: "/client/messages", enabled: true, icon: "messages" },
    ],
  },
  {
    group: "Finance",
    items: [{ label: "Paiements", href: "/client/paiements", enabled: true, icon: "payments" }],
  },
  {
    group: "Gestion",
    items: [
      { label: "Évaluations", href: "/client/evaluations", enabled: true, icon: "reviews" },
      { label: "Litiges", href: "/client/litiges", enabled: true, icon: "disputes" },
      { label: "Notifications", href: "/client/notifications", enabled: true, icon: "notifications" },
      { label: "Paramètres", href: "/client/parametres", enabled: true, icon: "settings" },
      { label: "Assistance", href: "/client/assistance", enabled: false, icon: "assistance" },
    ],
  },
] as const;

export const ADMIN_NAV_GROUPS: readonly NavGroup[] = [
  {
    group: "Activité",
    items: [
      { label: "Tableau de bord", href: "/admin", enabled: true, icon: "dashboard" },
      { label: "Statistiques", href: "/admin/statistiques", enabled: true, icon: "stats" },
      { label: "Demandes", href: "/admin/demandes", enabled: true, icon: "documents" },
      { label: "Missions", href: "/admin/missions", enabled: true, icon: "missions" },
      { label: "Calendrier", href: "/admin/calendrier", enabled: true, icon: "calendar" },
    ],
  },
  {
    group: "Réseau",
    items: [
      { label: "Candidatures", href: "/admin/candidatures", enabled: true, icon: "profile" },
      { label: "Travailleurs", href: "/admin/travailleurs", enabled: true, icon: "network" },
      { label: "Clients", href: "/admin/clients", enabled: false, icon: "network" },
    ],
  },
  {
    group: "NEYAM Academy",
    items: [
      { label: "Formations", href: "/admin/formations", enabled: true, icon: "academy" },
      { label: "Certifications", href: "/admin/certifications", enabled: true, icon: "certifications" },
      { label: "Badges", href: "/admin/badges", enabled: true, icon: "badge" },
      { label: "Tenues", href: "/admin/tenues", enabled: true, icon: "uniforms" },
    ],
  },
  {
    group: "NEYAM Emploi",
    items: [
      { label: "Entreprises", href: "/admin/entreprises", enabled: true, icon: "company" },
      { label: "Offres d'emploi", href: "/admin/offres-emploi", enabled: true, icon: "jobs" },
      { label: "Candidatures", href: "/admin/candidatures-emploi", enabled: true, icon: "documents" },
      { label: "Placements", href: "/admin/placements", enabled: true, icon: "placements" },
      { label: "Conversations", href: "/admin/conversations-emploi", enabled: true, icon: "messages" },
      { label: "Documents signalés", href: "/admin/documents-emploi", enabled: true, icon: "documents" },
      { label: "Signalements", href: "/admin/signalements-emploi", enabled: true, icon: "disputes" },
    ],
  },
  {
    group: "Finance",
    items: [
      { label: "Devis", href: "/admin/devis", enabled: true, icon: "invoices" },
      { label: "Paiements", href: "/admin/paiements", enabled: true, icon: "payments" },
      { label: "Revenus", href: "/admin/revenus", enabled: true, icon: "revenue" },
      { label: "Versements", href: "/admin/versements", enabled: true, icon: "revenue" },
    ],
  },
  {
    group: "Gestion",
    items: [
      { label: "Documents", href: "/admin/documents", enabled: true, icon: "documents" },
      { label: "Catégories", href: "/admin/categories", enabled: true, icon: "categories" },
      { label: "Compétences", href: "/admin/competences", enabled: false, icon: "skills" },
      { label: "Incidents", href: "/admin/incidents", enabled: true, icon: "disputes" },
      { label: "Historique", href: "/admin/historique", enabled: true, icon: "history" },
      { label: "Notifications", href: "/admin/notifications", enabled: true, icon: "notifications" },
      { label: "Paramètres", href: "/admin/parametres", enabled: true, icon: "settings" },
    ],
  },
] as const;
