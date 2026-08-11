import type {
  AccountStatus,
  SkillLevel,
  UserRole,
  WorkerDocumentStatus,
  WorkerDocumentType,
  WorkerOnboardingStatus,
  WorkerVerificationStatus,
} from "@/types/database";

export type {
  AccountStatus,
  SkillLevel,
  UserRole,
  WorkerDocumentStatus,
  WorkerDocumentType,
  WorkerOnboardingStatus,
  WorkerVerificationStatus,
};

/** Rôles pouvant être choisis publiquement depuis /inscription. */
export const PUBLIC_SIGNUP_ROLES = ["worker", "client"] as const;
export type PublicSignupRole = (typeof PUBLIC_SIGNUP_ROLES)[number];

export interface Profile {
  id: string;
  role: UserRole;
  first_name: string;
  last_name: string;
  phone: string | null;
  email: string;
  city: string | null;
  district: string | null;
  profile_photo_url: string | null;
  account_status: AccountStatus;
  created_at: string;
  updated_at: string;
}

export interface Worker {
  id: string;
  profile_id: string;
  date_of_birth: string | null;
  professional_title: string | null;
  bio: string | null;
  years_experience: number | null;
  can_travel: boolean;
  verification_status: WorkerVerificationStatus;
  onboarding_status: WorkerOnboardingStatus;
  created_at: string;
  updated_at: string;
}

export interface ServiceCategory {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  icon: string | null;
  is_active: boolean;
  created_at: string;
}

export interface Skill {
  id: string;
  category_id: string | null;
  name: string;
  slug: string;
  description: string | null;
  is_active: boolean;
  created_at: string;
}

export interface WorkerSkill {
  id: string;
  worker_id: string;
  skill_id: string;
  experience_level: SkillLevel;
  years_experience: number | null;
  is_primary: boolean;
  created_at: string;
}

export interface WorkerSkillWithSkill extends WorkerSkill {
  skill: Skill;
}

export interface WorkerDocument {
  id: string;
  worker_id: string;
  document_type: WorkerDocumentType;
  storage_path: string;
  status: WorkerDocumentStatus;
  uploaded_at: string;
  verified_at: string | null;
  verified_by: string | null;
  rejection_reason: string | null;
}

/** Résultat standard renvoyé par les server actions vers les formulaires. */
export type ActionResult<T = undefined> =
  | { success: true; data: T }
  | { success: false; error: string; fieldErrors?: Record<string, string[]> };
