import type {
  AccountStatus,
  AssignmentResponse,
  AvailabilityStatus,
  BadgeStatus,
  CandidateDocumentReportStatus,
  CandidateDocumentType,
  CertificationStatus,
  CommissionType,
  CompanyInvitationStatus,
  CompanyMemberRole,
  CompanyMemberStatus,
  CompanyVerificationStatus,
  DeliveryMode,
  DisputeCategory,
  DisputePriority,
  DisputeStatus,
  EarningStatus,
  EmploymentType,
  EnrollmentStatus,
  EvidenceType,
  InvoiceStatus,
  JobAlertDeliveryChannel,
  JobAlertDeliveryStatus,
  JobApplicationQuestionType,
  JobApplicationStatus,
  JobConversationRelatedType,
  JobInterviewStatus,
  JobInterviewType,
  JobInvitationStatus,
  JobOfferStatus,
  JobPostStatus,
  JobRejectionReason,
  JobReportReason,
  JobReportStatus,
  LocationShareStatus,
  MediaConsentStatus,
  MissionPaymentStatus,
  MissionStatus,
  NotificationType,
  PaymentMethod,
  PaymentStatus,
  PayoutStatus,
  PhysicalCardStatus,
  PracticalStatus,
  PricingType,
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
  UserRole,
  WorkerDocumentStatus,
  WorkerDocumentType,
  WorkerOnboardingStatus,
  WorkerPresenceStatus,
  WorkerVerificationStatus,
  WorkplaceType,
} from "@/types/database";

export type {
  AccountStatus,
  AssignmentResponse,
  AvailabilityStatus,
  BadgeStatus,
  CandidateDocumentReportStatus,
  CandidateDocumentType,
  CertificationStatus,
  CommissionType,
  CompanyInvitationStatus,
  CompanyMemberRole,
  CompanyMemberStatus,
  CompanyVerificationStatus,
  DeliveryMode,
  DisputeCategory,
  DisputePriority,
  DisputeStatus,
  EarningStatus,
  EmploymentType,
  EnrollmentStatus,
  EvidenceType,
  InvoiceStatus,
  JobAlertDeliveryChannel,
  JobAlertDeliveryStatus,
  JobApplicationQuestionType,
  JobApplicationStatus,
  JobConversationRelatedType,
  JobInterviewStatus,
  JobInterviewType,
  JobInvitationStatus,
  JobOfferStatus,
  JobPostStatus,
  JobRejectionReason,
  JobReportReason,
  JobReportStatus,
  LocationShareStatus,
  MediaConsentStatus,
  MissionPaymentStatus,
  MissionStatus,
  NotificationType,
  PaymentMethod,
  PaymentStatus,
  PayoutStatus,
  PhysicalCardStatus,
  PracticalStatus,
  PricingType,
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
  UserRole,
  WorkerDocumentStatus,
  WorkerDocumentType,
  WorkerOnboardingStatus,
  WorkerPresenceStatus,
  WorkerVerificationStatus,
  WorkplaceType,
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

export interface AuditLog {
  id: string;
  actor_profile_id: string | null;
  action: string;
  entity_type: string;
  entity_id: string | null;
  metadata: Record<string, unknown>;
  created_at: string;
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
  has_active_badge: boolean;
  has_matching_certification: boolean;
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
  has_active_badge: boolean;
  badge_number: string | null;
  certifications: string[];
}

// ---------------------------------------------------------------------------
// Phase 4 — académie, examens, certifications, badges, tenues
// ---------------------------------------------------------------------------

export interface Certification {
  id: string;
  title: string;
  code: string;
  description: string | null;
  skill_id: string | null;
  validity_months: number | null;
  is_active: boolean;
  created_at: string;
}

export interface TrainingCourse {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  category_id: string | null;
  skill_id: string | null;
  level: SkillLevel;
  duration_hours: number | null;
  delivery_mode: DeliveryMode;
  certification_enabled: boolean;
  certification_id: string | null;
  passing_score: number | null;
  is_active: boolean;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface TrainingModule {
  id: string;
  course_id: string;
  title: string;
  description: string | null;
  position: number;
  estimated_minutes: number | null;
  content: string | null;
  is_required: boolean;
  created_at: string;
}

export interface TrainingEnrollment {
  id: string;
  course_id: string;
  worker_id: string;
  status: EnrollmentStatus;
  enrolled_at: string;
  started_at: string | null;
  completed_at: string | null;
  final_score: number | null;
  certified_at: string | null;
}

export interface TrainingProgress {
  id: string;
  enrollment_id: string;
  module_id: string;
  status: TrainingProgressStatus;
  started_at: string | null;
  completed_at: string | null;
}

export interface TrainingAssessment {
  id: string;
  course_id: string;
  title: string;
  description: string | null;
  passing_score: number;
  max_attempts: number;
  created_at: string;
}

export interface TrainingQuestion {
  id: string;
  assessment_id: string;
  question: string;
  question_type: QuestionType;
  position: number;
  points: number;
  created_at: string;
}

export interface TrainingQuestionOption {
  id: string;
  question_id: string;
  label: string;
  is_correct: boolean;
  position: number;
}

export interface TrainingAttempt {
  id: string;
  assessment_id: string;
  enrollment_id: string;
  attempt_number: number;
  score: number | null;
  passed: boolean | null;
  started_at: string;
  submitted_at: string | null;
  graded_at: string | null;
}

export interface TrainingAnswer {
  id: string;
  attempt_id: string;
  question_id: string;
  answer_payload: Record<string, unknown>;
  points_awarded: number;
  is_correct: boolean | null;
}

export interface PracticalAssessment {
  id: string;
  enrollment_id: string;
  assessor_profile_id: string | null;
  status: PracticalStatus;
  score: number | null;
  notes: string | null;
  assessed_at: string | null;
  created_at: string;
}

export interface TrainingAssessor {
  id: string;
  profile_id: string;
  course_id: string;
  is_active: boolean;
  created_at: string;
}

export interface WorkerCertification {
  id: string;
  worker_id: string;
  certification_id: string;
  certificate_number: string;
  issued_at: string;
  expires_at: string | null;
  status: CertificationStatus;
  issued_by: string | null;
  verification_token: string;
  created_at: string;
}

export interface WorkerBadge {
  id: string;
  worker_id: string;
  badge_number: string;
  status: BadgeStatus;
  issued_at: string | null;
  expires_at: string | null;
  issued_by: string | null;
  verification_token: string;
  photo_url: string | null;
  physical_status: PhysicalCardStatus;
  created_at: string;
  updated_at: string;
}

export interface BadgeEvent {
  id: string;
  badge_id: string;
  actor_profile_id: string | null;
  action: string;
  reason: string | null;
  created_at: string;
}

export interface UniformProduct {
  id: string;
  name: string;
  description: string | null;
  category: string | null;
  price: number | null;
  currency: string;
  sizes: string[];
  is_active: boolean;
  created_at: string;
}

export interface UniformOrder {
  id: string;
  order_number: string;
  worker_id: string;
  status: UniformOrderStatus;
  total_amount: number;
  currency: string;
  payment_status: PaymentStatus;
  created_at: string;
  updated_at: string;
}

export interface UniformOrderItem {
  id: string;
  order_id: string;
  product_id: string;
  quantity: number;
  size: string | null;
  unit_price: number | null;
}

export interface AssessmentQuestionPublic {
  question_id: string;
  question: string;
  question_type: QuestionType;
  question_position: number;
  points: number;
  option_id: string | null;
  option_label: string | null;
  option_position: number | null;
}

export interface EligibilityResult {
  eligible: boolean;
  reasons: string[];
}

export interface CertificatePublic {
  first_name: string;
  last_name: string;
  certification_title: string;
  certificate_number: string;
  status: CertificationStatus;
  issued_at: string;
  expires_at: string | null;
}

export interface BadgePublic {
  first_name: string;
  last_name: string;
  photo_url: string | null;
  professional_title: string | null;
  badge_number: string;
  status: BadgeStatus;
  issued_at: string | null;
  certifications: string[];
}

// ---------------------------------------------------------------------------
// Phase 5 — géolocalisation, messagerie, favoris, recherches, paramètres
// ---------------------------------------------------------------------------

export interface WorkerLocationShare {
  id: string;
  worker_id: string;
  mission_id: string;
  latitude: number;
  longitude: number;
  status: LocationShareStatus;
  started_at: string;
  updated_at: string;
  expires_at: string;
}

export interface MissionLocation {
  latitude: number;
  longitude: number;
  updated_at: string;
}

export interface AppConversation {
  id: string;
  mission_id: string;
  created_at: string;
}

export interface ConversationParticipant {
  conversation_id: string;
  profile_id: string;
  last_read_at: string | null;
}

export interface ConversationMessage {
  id: string;
  conversation_id: string;
  sender_profile_id: string;
  body: string;
  created_at: string;
}

export interface MessageAttachment {
  id: string;
  message_id: string;
  storage_path: string;
  file_name: string | null;
  created_at: string;
}

export interface ClientFavoriteWorker {
  client_id: string;
  worker_id: string;
  created_at: string;
}

export interface SavedSearch {
  id: string;
  profile_id: string;
  name: string;
  query: Record<string, unknown>;
  created_at: string;
}

export interface LoginHistoryEntry {
  id: string;
  profile_id: string;
  user_agent: string | null;
  created_at: string;
}

export interface UserSettingsRow {
  profile_id: string;
  language: string;
  notify_email: boolean;
  notify_push: boolean;
  privacy_show_phone: boolean;
  updated_at: string;
}

export interface PlatformSettingRow {
  key: string;
  value: unknown;
  updated_at: string;
  updated_by: string | null;
}

// ---------------------------------------------------------------------------
// Phase 6.5 — NEYAM Emploi (offres, candidatures, placement)
// ---------------------------------------------------------------------------

export interface Company {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  industry: string | null;
  registration_number: string | null;
  city: string | null;
  district: string | null;
  address: string | null;
  phone: string | null;
  email: string | null;
  website: string | null;
  logo_path: string | null;
  verification_status: CompanyVerificationStatus;
  account_status: AccountStatus;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface CompanyMember {
  company_id: string;
  profile_id: string;
  role: CompanyMemberRole;
  status: CompanyMemberStatus;
  created_at: string;
}

export interface JobPost {
  id: string;
  company_id: string;
  created_by: string | null;
  category_id: string | null;
  title: string;
  slug: string;
  description: string;
  responsibilities: string | null;
  employment_type: EmploymentType;
  workplace_type: WorkplaceType;
  city: string | null;
  district: string | null;
  latitude: number | null;
  longitude: number | null;
  salary_min: number | null;
  salary_max: number | null;
  salary_period: SalaryPeriod;
  currency: string;
  positions_available: number;
  positions_filled: number;
  experience_years_min: number | null;
  education_level: string | null;
  application_deadline: string | null;
  expected_start_date: string | null;
  status: JobPostStatus;
  published_at: string | null;
  closed_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface JobPostSkill {
  job_post_id: string;
  skill_id: string;
  required: boolean;
  importance: number;
  minimum_years: number | null;
}

export interface JobApplication {
  id: string;
  job_post_id: string;
  applicant_id: string;
  application_number: string | null;
  status: JobApplicationStatus;
  cover_message: string | null;
  salary_expectation: number | null;
  available_from: string | null;
  submitted_at: string | null;
  reviewed_at: string | null;
  withdrawn_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface ApplicationEvent {
  id: string;
  application_id: string;
  actor_profile_id: string | null;
  event_type: string;
  metadata: Record<string, unknown>;
  created_at: string;
}

export interface JobApplicationQuestion {
  id: string;
  job_post_id: string;
  question: string;
  question_type: JobApplicationQuestionType;
  options: unknown;
  required: boolean;
  position: number;
}

export interface JobApplicationAnswer {
  id: string;
  application_id: string;
  question_id: string;
  answer_text: string | null;
  answer_number: number | null;
  answer_options: unknown;
  created_at: string;
}

export interface CandidateDocument {
  id: string;
  applicant_id: string;
  document_type: CandidateDocumentType;
  storage_path: string;
  file_name: string | null;
  label: string | null;
  is_primary: boolean;
  file_size_bytes: number | null;
  created_at: string;
}

export interface WorkerExperience {
  id: string;
  worker_id: string;
  job_title: string;
  company_name: string;
  city: string | null;
  start_date: string;
  end_date: string | null;
  currently_working: boolean;
  description: string | null;
  reference_available: boolean;
  created_at: string;
}

export interface WorkerEducation {
  id: string;
  worker_id: string;
  institution: string;
  qualification: string;
  field_of_study: string | null;
  city: string | null;
  start_year: number | null;
  end_year: number | null;
  description: string | null;
  created_at: string;
}

export interface JobPreferences {
  worker_id: string;
  employment_status: string | null;
  actively_looking: boolean;
  available_from: string | null;
  preferred_cities: string[];
  preferred_employment_types: EmploymentType[];
  minimum_salary: number | null;
  willing_to_relocate: boolean;
  remote_allowed: boolean;
  profile_visible_to_recruiters: boolean;
  updated_at: string;
}

export interface JobInvitation {
  id: string;
  job_post_id: string;
  worker_id: string;
  invited_by: string | null;
  status: JobInvitationStatus;
  message: string | null;
  created_at: string;
  responded_at: string | null;
}

export interface JobInterview {
  id: string;
  application_id: string;
  scheduled_by: string | null;
  interview_type: JobInterviewType;
  scheduled_at: string;
  duration_minutes: number;
  location: string | null;
  meeting_url: string | null;
  status: JobInterviewStatus;
  created_at: string;
  updated_at: string;
}

export interface JobInterviewNote {
  interview_id: string;
  notes: string;
  updated_by: string | null;
  updated_at: string;
}

export interface JobOffer {
  id: string;
  application_id: string;
  company_id: string;
  salary: number;
  currency: string;
  employment_type: EmploymentType;
  start_date: string | null;
  message: string | null;
  status: JobOfferStatus;
  expires_at: string | null;
  created_at: string;
  responded_at: string | null;
}

export interface StaffingRequest {
  id: string;
  company_id: string;
  category_id: string | null;
  created_by: string | null;
  title: string;
  description: string | null;
  number_of_workers: number;
  city: string | null;
  district: string | null;
  start_date: string | null;
  end_date: string | null;
  schedule_description: string | null;
  budget_per_worker: number | null;
  employment_mode: EmploymentType;
  status: StaffingRequestStatus;
  created_at: string;
  updated_at: string;
}

export interface StaffingCandidate {
  id: string;
  staffing_request_id: string;
  worker_id: string;
  status: StaffingCandidateStatus;
  proposed_at: string;
  accepted_at: string | null;
}

export interface MediaConsent {
  id: string;
  worker_id: string;
  related_type: string | null;
  related_id: string | null;
  usage_scope: string;
  platforms: string[];
  valid_from: string;
  valid_until: string | null;
  status: MediaConsentStatus;
  consented_at: string;
  withdrawn_at: string | null;
}

export interface JobReport {
  id: string;
  job_post_id: string;
  reported_by: string | null;
  reason: JobReportReason;
  details: string | null;
  status: JobReportStatus;
  resolved_by: string | null;
  resolution_notes: string | null;
  created_at: string;
  resolved_at: string | null;
}

export interface CompanyFavoriteCandidate {
  company_id: string;
  worker_id: string;
  saved_by: string | null;
  created_at: string;
}

export interface JobAlert {
  id: string;
  profile_id: string;
  job_title_keyword: string | null;
  category_id: string | null;
  skill_id: string | null;
  city: string | null;
  employment_type: EmploymentType | null;
  workplace_type: WorkplaceType | null;
  minimum_salary: number | null;
  frequency: string;
  is_active: boolean;
  created_at: string;
}

export interface JobAlertDelivery {
  id: string;
  alert_id: string;
  job_post_id: string;
  worker_id: string;
  delivered_at: string;
  channel: JobAlertDeliveryChannel;
  status: JobAlertDeliveryStatus;
}

export interface JobCandidateSearchResult {
  worker_id: string;
  profile_id: string;
  first_name: string;
  last_name: string;
  professional_title: string | null;
  city: string | null;
  district: string | null;
  years_experience: number | null;
  presence_status: WorkerPresenceStatus;
  primary_skill_name: string | null;
  avg_rating: number | null;
  review_count: number;
  has_active_badge: boolean;
  has_matching_certification: boolean;
  matches_skill: boolean;
  matches_city: boolean;
  meets_experience: boolean;
  actively_looking: boolean;
  score: number;
  total_count: number;
}

export interface JobMatchResult {
  job_post_id: string;
  title: string;
  company_name: string;
  city: string | null;
  employment_type: EmploymentType;
  salary_min: number | null;
  salary_max: number | null;
  matches_skill: boolean;
  matches_city: boolean;
  score: number;
  total_count: number;
}

// ---------------------------------------------------------------------------
// Phase 6.6 — documents, messagerie emploi, alertes, multi-entreprise
// ---------------------------------------------------------------------------

export interface JobApplicationDocument {
  id: string;
  application_id: string;
  document_id: string;
  role: string;
  snapshot_file_name: string | null;
  attached_at: string;
}

export interface CandidateDocumentReport {
  id: string;
  document_id: string;
  reported_by: string;
  reason: string;
  details: string | null;
  status: CandidateDocumentReportStatus;
  resolved_by: string | null;
  resolution_notes: string | null;
  created_at: string;
  resolved_at: string | null;
}

export interface JobConversation {
  id: string;
  related_type: JobConversationRelatedType;
  related_id: string;
  created_at: string;
}

export interface JobConversationParticipant {
  conversation_id: string;
  profile_id: string;
  last_read_at: string | null;
}

export interface JobMessage {
  id: string;
  conversation_id: string;
  sender_profile_id: string;
  body: string;
  created_at: string;
}

export interface JobMessageAttachment {
  id: string;
  message_id: string;
  storage_path: string;
  file_name: string | null;
  created_at: string;
}

export interface CandidateSavedSearch {
  id: string;
  company_id: string;
  created_by: string;
  name: string;
  filters: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

export interface TalentList {
  id: string;
  company_id: string;
  created_by: string;
  name: string;
  created_at: string;
}

export interface TalentListMember {
  list_id: string;
  worker_id: string;
  added_by: string;
  added_at: string;
}

export interface CompanyMemberInvitation {
  id: string;
  company_id: string;
  email: string;
  role: CompanyMemberRole;
  token: string;
  invited_by: string;
  status: CompanyInvitationStatus;
  created_at: string;
  responded_at: string | null;
  expires_at: string;
}

export interface JobApplicationDecision {
  application_id: string;
  reason_internal: JobRejectionReason | null;
  message_candidate: string | null;
  decided_by: string | null;
  decided_at: string;
}

export interface WorkerCvPublicLink {
  worker_id: string;
  token: string;
  enabled: boolean;
  created_at: string;
  updated_at: string;
}
