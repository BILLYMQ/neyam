import type {
  AccountStatus,
  AssignmentResponse,
  AvailabilityStatus,
  MissionStatus,
  NotificationType,
  RequestUrgency,
  ServiceRequestStatus,
  SkillLevel,
  UserRole,
  WorkerDocumentStatus,
  WorkerDocumentType,
  WorkerOnboardingStatus,
  WorkerPresenceStatus,
  WorkerVerificationStatus,
} from "@/types/database";

export type {
  AccountStatus,
  AssignmentResponse,
  AvailabilityStatus,
  MissionStatus,
  NotificationType,
  RequestUrgency,
  ServiceRequestStatus,
  SkillLevel,
  UserRole,
  WorkerDocumentStatus,
  WorkerDocumentType,
  WorkerOnboardingStatus,
  WorkerPresenceStatus,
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

// ---------------------------------------------------------------------------
// Phase 2 — moteur de services, disponibilités et missions
// ---------------------------------------------------------------------------

export interface AvailabilitySlot {
  id: string;
  worker_id: string;
  weekday: number;
  start_time: string;
  end_time: string;
  status: AvailabilityStatus;
  is_recurring: boolean;
  created_at: string;
  updated_at: string;
}

export interface WorkerPresence {
  worker_id: string;
  status: WorkerPresenceStatus;
  updated_at: string;
}

export interface WorkerLocation {
  id: string;
  worker_id: string;
  city: string | null;
  district: string | null;
  latitude: number | null;
  longitude: number | null;
  travel_radius_km: number | null;
  accepts_travel: boolean;
  created_at: string;
  updated_at: string;
}

export interface ServiceRequest {
  id: string;
  client_id: string;
  category_id: string | null;
  title: string;
  description: string | null;
  address: string | null;
  city: string | null;
  district: string | null;
  latitude: number | null;
  longitude: number | null;
  preferred_date: string | null;
  preferred_time: string | null;
  urgency: RequestUrgency;
  estimated_budget: number | null;
  status: ServiceRequestStatus;
  created_at: string;
  updated_at: string;
}

export interface ServiceRequestImage {
  id: string;
  request_id: string;
  storage_path: string;
  uploaded_at: string;
}

export interface Mission {
  id: string;
  request_id: string;
  worker_id: string | null;
  assigned_by: string | null;
  status: MissionStatus;
  assigned_at: string;
  accepted_at: string | null;
  started_at: string | null;
  completed_at: string | null;
  cancelled_at: string | null;
  completion_notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface MissionAssignment {
  id: string;
  mission_id: string;
  worker_id: string;
  assigned_at: string;
  response: AssignmentResponse;
  responded_at: string | null;
  reason: string | null;
}

export interface MissionEvent {
  id: string;
  mission_id: string;
  event_type: string;
  actor_profile_id: string | null;
  metadata: Record<string, unknown>;
  created_at: string;
}

export interface AppNotification {
  id: string;
  profile_id: string;
  type: NotificationType;
  title: string;
  body: string | null;
  related_entity_type: string | null;
  related_entity_id: string | null;
  read_at: string | null;
  created_at: string;
}

export interface WorkerSearchResult {
  worker_id: string;
  profile_id: string;
  first_name: string;
  last_name: string;
  professional_title: string | null;
  city: string | null;
  district: string | null;
  years_experience: number | null;
  verification_status: WorkerVerificationStatus;
  presence_status: WorkerPresenceStatus;
  primary_skill_name: string | null;
  distance_km: number | null;
  score: number;
  created_at: string;
  total_count: number;
}
