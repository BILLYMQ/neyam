import type { Profile, Worker, WorkerDocument, WorkerSkill } from "@/types";

export interface ChecklistItem {
  key: string;
  label: string;
  done: boolean;
}

export interface ProfileCompletion {
  items: ChecklistItem[];
  percentage: number;
  isReadyToSubmit: boolean;
}

/**
 * Calcule la checklist de complétion du profil worker. Utilisée à la fois
 * par le tableau de bord (affichage) et par l'action de soumission de
 * candidature (validation serveur) — logique centralisée pour éviter toute
 * divergence entre ce que l'UI affiche et ce que le serveur autorise.
 */
export function computeProfileCompletion(params: {
  profile: Profile;
  worker: Worker;
  skills: WorkerSkill[];
  documents: WorkerDocument[];
}): ProfileCompletion {
  const { profile, worker, skills, documents } = params;

  const hasPersonalInfo = Boolean(
    profile.first_name && profile.last_name && profile.phone && profile.city,
  );
  const hasProfessionalInfo = Boolean(
    worker.professional_title &&
      worker.bio &&
      worker.years_experience !== null &&
      worker.years_experience !== undefined,
  );
  const hasPrimarySkill = skills.some((skill) => skill.is_primary);
  const hasCv = documents.some((doc) => doc.document_type === "cv");
  const hasIdentityDocument = documents.some(
    (doc) => doc.document_type === "national_id" || doc.document_type === "passport",
  );

  const items: ChecklistItem[] = [
    { key: "personal_info", label: "Informations personnelles", done: hasPersonalInfo },
    { key: "professional_info", label: "Informations professionnelles", done: hasProfessionalInfo },
    { key: "primary_skill", label: "Compétence principale", done: hasPrimarySkill },
    { key: "cv", label: "CV", done: hasCv },
    { key: "identity_document", label: "Pièce d'identité", done: hasIdentityDocument },
    {
      key: "submitted",
      label: "Profil soumis pour validation",
      done: worker.verification_status !== "not_submitted",
    },
  ];

  const requiredItems = items.filter((item) => item.key !== "submitted");
  const percentage = Math.round(
    (requiredItems.filter((item) => item.done).length / requiredItems.length) * 100,
  );

  return {
    items,
    percentage,
    isReadyToSubmit: requiredItems.every((item) => item.done),
  };
}
