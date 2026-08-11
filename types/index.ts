import type {
  AccountStatus,
  AssignmentResponse,
  AvailabilityStatus,
  CommissionType,
  DisputeCategory,
  DisputePriority,
  DisputeStatus,
  EarningStatus,
  EvidenceType,
  InvoiceStatus,
  MissionPaymentStatus,
  MissionStatus,
  NotificationType,
  PaymentMethod,
  PaymentStatus,
  PayoutStatus,
  PricingType,
  QuoteStatus,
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
  CommissionType,
  DisputeCategory,
  DisputePriority,
  DisputeStatus,
  EarningStatus,
  EvidenceType,
  InvoiceStatus,
  MissionPaymentStatus,
  MissionStatus,
  NotificationType,
  PaymentMethod,
  PaymentStatus,
  PayoutStatus,
  PricingType,
  QuoteStatus,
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
  pricing_type: PricingType | null;
  quoted_amount: number | null;
  final_amount: number | null;
  currency: string;
  worker_amount: number | null;
  neya_fee: number | null;
  payment_status: MissionPaymentStatus;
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
  avg_rating: number | null;
  review_count: number;
  score: number;
  created_at: string;
  total_count: number;
}

// ---------------------------------------------------------------------------
// Phase 3 — tarification, paiements, revenus, avis, litiges
// ---------------------------------------------------------------------------

export interface CommissionRule {
  id: string;
  name: string;
  commission_type: CommissionType;
  percentage_bps: number | null;
  fixed_amount: number | null;
  category_id: string | null;
  is_active: boolean;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface Quote {
  id: string;
  quote_number: string;
  service_request_id: string;
  client_id: string;
  amount: number;
  currency: string;
  description: string | null;
  status: QuoteStatus;
  valid_until: string | null;
  created_by: string | null;
  created_at: string;
  accepted_at: string | null;
  rejected_at: string | null;
}

export interface Payment {
  id: string;
  payment_number: string;
  mission_id: string;
  client_id: string;
  amount: number;
  currency: string;
  method: PaymentMethod;
  provider: string | null;
  external_reference: string | null;
  status: PaymentStatus;
  paid_at: string | null;
  recorded_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface WorkerPayout {
  id: string;
  payout_number: string;
  worker_id: string;
  amount: number;
  currency: string;
  method: PaymentMethod;
  destination_masked: string | null;
  status: PayoutStatus;
  external_reference: string | null;
  processed_by: string | null;
  processed_at: string | null;
  created_at: string;
}

export interface WorkerEarning {
  id: string;
  worker_id: string;
  mission_id: string;
  payment_id: string | null;
  gross_amount: number;
  neya_fee: number;
  net_amount: number;
  currency: string;
  status: EarningStatus;
  available_at: string | null;
  paid_at: string | null;
  payout_id: string | null;
  created_at: string;
}

export interface Invoice {
  id: string;
  invoice_number: string;
  client_id: string;
  mission_id: string;
  subtotal: number;
  total: number;
  currency: string;
  status: InvoiceStatus;
  issued_at: string | null;
  due_at: string | null;
  paid_at: string | null;
  created_at: string;
}

export interface Review {
  id: string;
  mission_id: string;
  reviewer_profile_id: string;
  reviewed_profile_id: string;
  rating: number;
  comment: string | null;
  created_at: string;
  updated_at: string;
}

export interface Dispute {
  id: string;
  mission_id: string;
  opened_by: string;
  against_profile_id: string;
  category: DisputeCategory;
  description: string;
  status: DisputeStatus;
  priority: DisputePriority;
  resolution: string | null;
  resolved_by: string | null;
  opened_at: string;
  resolved_at: string | null;
}

export interface DisputeEvidence {
  id: string;
  dispute_id: string;
  uploaded_by: string;
  storage_path: string;
  evidence_type: EvidenceType;
  created_at: string;
}

export interface WorkerPublicProfile {
  worker_id: string;
  profile_id: string;
  first_name: string;
  professional_title: string | null;
  bio: string | null;
  years_experience: number | null;
  city: string | null;
  district: string | null;
  verification_status: WorkerVerificationStatus;
  can_travel: boolean;
  missions_completed: number;
  avg_rating: number | null;
  review_count: number;
}
