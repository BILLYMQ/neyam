import type {
  AccountStatus,
  SkillLevel,
  WorkerDocumentStatus,
  WorkerDocumentType,
  WorkerVerificationStatus,
} from "@/types";

export const APP_NAME = "NEYA";
export const APP_TAGLINE = "Votre compétence. Votre opportunité.";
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
  { label: "Disponibilités", href: "/worker/disponibilites", enabled: false },
  { label: "Missions", href: "/worker/missions", enabled: false },
  { label: "Formations", href: "/worker/formations", enabled: false },
  { label: "Certifications", href: "/worker/certifications", enabled: false },
  { label: "Mon badge", href: "/worker/badge", enabled: false },
  { label: "Revenus", href: "/worker/revenus", enabled: false },
  { label: "Évaluations", href: "/worker/evaluations", enabled: false },
  { label: "Notifications", href: "/worker/notifications", enabled: false },
  { label: "Assistance", href: "/worker/assistance", enabled: false },
] as const;

export const CLIENT_NAV_ITEMS = [
  { label: "Tableau de bord", href: "/client", enabled: true },
  { label: "Trouver un professionnel", href: "/client/trouver", enabled: false },
  { label: "Demander un service", href: "/client/demander", enabled: false },
  { label: "Mes demandes", href: "/client/demandes", enabled: false },
  { label: "Missions", href: "/client/missions", enabled: false },
  { label: "Paiements", href: "/client/paiements", enabled: false },
  { label: "Messages", href: "/client/messages", enabled: false },
  { label: "Évaluations", href: "/client/evaluations", enabled: false },
  { label: "Assistance", href: "/client/assistance", enabled: false },
] as const;

export const ADMIN_NAV_ITEMS = [
  { label: "Tableau de bord", href: "/admin", enabled: true },
  { label: "Candidatures", href: "/admin/candidatures", enabled: true },
  { label: "Travailleurs", href: "/admin/travailleurs", enabled: true },
  { label: "Clients", href: "/admin/clients", enabled: false },
  { label: "Documents", href: "/admin/documents", enabled: true },
  { label: "Catégories", href: "/admin/categories", enabled: true },
  { label: "Compétences", href: "/admin/competences", enabled: false },
  { label: "Missions", href: "/admin/missions", enabled: false },
  { label: "Formations", href: "/admin/formations", enabled: false },
  { label: "Certifications", href: "/admin/certifications", enabled: false },
  { label: "Badges", href: "/admin/badges", enabled: false },
  { label: "Paiements", href: "/admin/paiements", enabled: false },
  { label: "Incidents", href: "/admin/incidents", enabled: false },
  { label: "Notifications", href: "/admin/notifications", enabled: false },
  { label: "Paramètres", href: "/admin/parametres", enabled: false },
] as const;
