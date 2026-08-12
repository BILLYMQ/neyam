/**
 * Types de la base de données NEYAM.
 *
 * Écrits à la main pour refléter exactement les migrations SQL de
 * `supabase/migrations/`. Une fois le projet Supabase distant créé, ils
 * peuvent être régénérés avec :
 *
 *   npx supabase gen types typescript --project-id <id> > types/database.ts
 *
 * Si vous régénérez, vérifiez que la structure `Database.public.Tables.*`
 * ci-dessous reste compatible avec le reste du code (types/index.ts s'appuie
 * dessus).
 */

export type UserRole =
  | "worker"
  | "client"
  | "admin"
  | "company"
  | "trainer"
  | "staff";

export type AccountStatus = "pending" | "active" | "suspended" | "rejected";

export type WorkerVerificationStatus =
  | "not_submitted"
  | "pending"
  | "verified"
  | "rejected";

export type WorkerOnboardingStatus =
  | "not_started"
  | "in_progress"
  | "submitted"
  | "completed";

export type SkillLevel = "beginner" | "intermediate" | "advanced" | "expert";

export type WorkerDocumentType =
  | "national_id"
  | "passport"
  | "cv"
  | "certificate"
  | "other";

export type WorkerDocumentStatus = "pending" | "verified" | "rejected";

export type AvailabilityStatus = "available" | "unavailable";

export type WorkerPresenceStatus =
  | "available_now"
  | "available_today"
  | "scheduled_only"
  | "unavailable";

export type ServiceRequestStatus =
  | "draft"
  | "submitted"
  | "reviewing"
  | "matched"
  | "cancelled"
  | "closed";

export type RequestUrgency = "low" | "normal" | "high" | "urgent";

export type MissionStatus =
  | "assigned"
  | "accepted"
  | "declined"
  | "on_the_way"
  | "arrived"
  | "working"
  | "completed"
  | "cancelled"
  | "disputed";

export type AssignmentResponse = "pending" | "accepted" | "declined" | "expired";

export type NotificationType =
  | "new_mission"
  | "mission_accepted"
  | "mission_declined"
  | "mission_completed"
  | "new_request"
  | "profile_verified"
  | "quote_available"
  | "payment_confirmed"
  | "mission_paid"
  | "earning_available"
  | "payout_completed"
  | "new_review"
  | "dispute_opened"
  | "dispute_resolved"
  | "evidence_requested"
  | "training_enrolled"
  | "training_started"
  | "training_completed"
  | "assessment_available"
  | "assessment_passed"
  | "assessment_failed"
  | "certification_issued"
  | "certification_expiring"
  | "badge_issued"
  | "badge_suspended"
  | "badge_expiring"
  | "uniform_order_ready"
  | "message_received";

// ---------------------------------------------------------------------------
// Phase 3 — tarification, paiements, revenus, avis, litiges
// ---------------------------------------------------------------------------

export type PricingType = "fixed" | "hourly" | "quote" | "negotiated";

export type MissionPaymentStatus = "unpaid" | "partial" | "paid" | "refunded";

export type QuoteStatus =
  | "draft"
  | "sent"
  | "accepted"
  | "rejected"
  | "expired"
  | "cancelled";

export type PaymentMethod =
  | "cash"
  | "orange_money"
  | "mtn_momo"
  | "bank_transfer"
  | "card"
  | "other";

export type PaymentStatus =
  | "pending"
  | "processing"
  | "paid"
  | "failed"
  | "refunded"
  | "cancelled";

export type EarningStatus = "pending" | "available" | "paid" | "held" | "cancelled";

export type PayoutStatus = "pending" | "processing" | "paid" | "failed" | "cancelled";

export type InvoiceStatus = "draft" | "issued" | "paid" | "cancelled";

export type DisputeStatus = "open" | "reviewing" | "resolved" | "rejected" | "cancelled";

export type DisputeCategory =
  | "payment"
  | "theft"
  | "damage"
  | "behavior"
  | "service_quality"
  | "no_show"
  | "safety"
  | "other";

export type DisputePriority = "low" | "normal" | "high" | "urgent";

export type EvidenceType = "photo" | "document" | "other";

export type CommissionType = "percentage" | "fixed";

// ---------------------------------------------------------------------------
// Phase 4 — académie, examens, certifications, badges, tenues
// ---------------------------------------------------------------------------

export type DeliveryMode = "in_person" | "online" | "hybrid";

export type EnrollmentStatus = "enrolled" | "in_progress" | "completed" | "failed" | "cancelled";

export type TrainingProgressStatus = "not_started" | "in_progress" | "completed";

export type QuestionType = "single_choice" | "multiple_choice" | "true_false" | "short_answer";

export type PracticalStatus = "pending" | "passed" | "failed";

export type CertificationStatus = "active" | "expired" | "revoked";

export type BadgeStatus = "pending" | "active" | "suspended" | "expired" | "revoked" | "lost";

export type PhysicalCardStatus =
  | "digital_only"
  | "physical_requested"
  | "printing"
  | "ready"
  | "delivered";

export type UniformOrderStatus =
  | "pending"
  | "confirmed"
  | "preparing"
  | "ready"
  | "delivered"
  | "cancelled";

// ---------------------------------------------------------------------------
// Phase 5 — géolocalisation, messagerie, favoris, recherches, paramètres
// ---------------------------------------------------------------------------

export type LocationShareStatus = "active" | "stopped" | "expired";

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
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
        };
        Insert: Partial<Database["public"]["Tables"]["profiles"]["Row"]> & {
          id: string;
          email: string;
        };
        Update: Partial<Database["public"]["Tables"]["profiles"]["Row"]>;
        Relationships: [];
      };
      workers: {
        Row: {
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
        };
        Insert: Partial<Database["public"]["Tables"]["workers"]["Row"]> & {
          profile_id: string;
        };
        Update: Partial<Database["public"]["Tables"]["workers"]["Row"]>;
        Relationships: [];
      };
      service_categories: {
        Row: {
          id: string;
          name: string;
          slug: string;
          description: string | null;
          icon: string | null;
          is_active: boolean;
          created_at: string;
        };
        Insert: Partial<
          Database["public"]["Tables"]["service_categories"]["Row"]
        > & { name: string; slug: string };
        Update: Partial<
          Database["public"]["Tables"]["service_categories"]["Row"]
        >;
        Relationships: [];
      };
      skills: {
        Row: {
          id: string;
          category_id: string | null;
          name: string;
          slug: string;
          description: string | null;
          is_active: boolean;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["skills"]["Row"]> & {
          name: string;
          slug: string;
        };
        Update: Partial<Database["public"]["Tables"]["skills"]["Row"]>;
        Relationships: [];
      };
      worker_skills: {
        Row: {
          id: string;
          worker_id: string;
          skill_id: string;
          experience_level: SkillLevel;
          years_experience: number | null;
          is_primary: boolean;
          created_at: string;
        };
        Insert: Partial<
          Database["public"]["Tables"]["worker_skills"]["Row"]
        > & { worker_id: string; skill_id: string };
        Update: Partial<Database["public"]["Tables"]["worker_skills"]["Row"]>;
        Relationships: [];
      };
      worker_documents: {
        Row: {
          id: string;
          worker_id: string;
          document_type: WorkerDocumentType;
          storage_path: string;
          status: WorkerDocumentStatus;
          uploaded_at: string;
          verified_at: string | null;
          verified_by: string | null;
          rejection_reason: string | null;
        };
        Insert: Partial<
          Database["public"]["Tables"]["worker_documents"]["Row"]
        > & {
          worker_id: string;
          document_type: WorkerDocumentType;
          storage_path: string;
        };
        Update: Partial<
          Database["public"]["Tables"]["worker_documents"]["Row"]
        >;
        Relationships: [];
      };
      audit_logs: {
        Row: {
          id: string;
          actor_profile_id: string | null;
          action: string;
          entity_type: string;
          entity_id: string | null;
          metadata: Record<string, unknown>;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["audit_logs"]["Row"]> & {
          action: string;
          entity_type: string;
        };
        Update: Partial<Database["public"]["Tables"]["audit_logs"]["Row"]>;
        Relationships: [];
      };
      contact_messages: {
        Row: {
          id: string;
          name: string;
          email: string;
          subject: string;
          message: string;
          handled: boolean;
          created_at: string;
        };
        Insert: Partial<
          Database["public"]["Tables"]["contact_messages"]["Row"]
        > & { name: string; email: string; subject: string; message: string };
        Update: Partial<Database["public"]["Tables"]["contact_messages"]["Row"]>;
        Relationships: [];
      };
      availability_slots: {
        Row: {
          id: string;
          worker_id: string;
          weekday: number;
          start_time: string;
          end_time: string;
          status: AvailabilityStatus;
          is_recurring: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<
          Database["public"]["Tables"]["availability_slots"]["Row"]
        > & { worker_id: string; weekday: number; start_time: string; end_time: string };
        Update: Partial<Database["public"]["Tables"]["availability_slots"]["Row"]>;
        Relationships: [];
      };
      worker_presence: {
        Row: {
          worker_id: string;
          status: WorkerPresenceStatus;
          updated_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["worker_presence"]["Row"]> & {
          worker_id: string;
        };
        Update: Partial<Database["public"]["Tables"]["worker_presence"]["Row"]>;
        Relationships: [];
      };
      worker_locations: {
        Row: {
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
        };
        Insert: Partial<Database["public"]["Tables"]["worker_locations"]["Row"]> & {
          worker_id: string;
        };
        Update: Partial<Database["public"]["Tables"]["worker_locations"]["Row"]>;
        Relationships: [];
      };
      service_requests: {
        Row: {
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
        };
        Insert: Partial<Database["public"]["Tables"]["service_requests"]["Row"]> & {
          client_id: string;
          title: string;
        };
        Update: Partial<Database["public"]["Tables"]["service_requests"]["Row"]>;
        Relationships: [];
      };
      service_request_images: {
        Row: {
          id: string;
          request_id: string;
          storage_path: string;
          uploaded_at: string;
        };
        Insert: Partial<
          Database["public"]["Tables"]["service_request_images"]["Row"]
        > & { request_id: string; storage_path: string };
        Update: Partial<
          Database["public"]["Tables"]["service_request_images"]["Row"]
        >;
        Relationships: [];
      };
      missions: {
        Row: {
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
        };
        Insert: Partial<Database["public"]["Tables"]["missions"]["Row"]> & {
          request_id: string;
        };
        Update: Partial<Database["public"]["Tables"]["missions"]["Row"]>;
        Relationships: [];
      };
      commission_rules: {
        Row: {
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
        };
        Insert: Partial<
          Database["public"]["Tables"]["commission_rules"]["Row"]
        > & { name: string };
        Update: Partial<Database["public"]["Tables"]["commission_rules"]["Row"]>;
        Relationships: [];
      };
      quotes: {
        Row: {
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
        };
        Insert: Partial<Database["public"]["Tables"]["quotes"]["Row"]> & {
          quote_number: string;
          service_request_id: string;
          client_id: string;
          amount: number;
        };
        Update: Partial<Database["public"]["Tables"]["quotes"]["Row"]>;
        Relationships: [];
      };
      payments: {
        Row: {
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
        };
        Insert: Partial<Database["public"]["Tables"]["payments"]["Row"]> & {
          payment_number: string;
          mission_id: string;
          client_id: string;
          amount: number;
          method: PaymentMethod;
        };
        Update: Partial<Database["public"]["Tables"]["payments"]["Row"]>;
        Relationships: [];
      };
      worker_payouts: {
        Row: {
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
        };
        Insert: Partial<
          Database["public"]["Tables"]["worker_payouts"]["Row"]
        > & { payout_number: string; worker_id: string; amount: number; method: PaymentMethod };
        Update: Partial<Database["public"]["Tables"]["worker_payouts"]["Row"]>;
        Relationships: [];
      };
      worker_earnings: {
        Row: {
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
        };
        Insert: Partial<
          Database["public"]["Tables"]["worker_earnings"]["Row"]
        > & {
          worker_id: string;
          mission_id: string;
          gross_amount: number;
          neya_fee: number;
          net_amount: number;
        };
        Update: Partial<Database["public"]["Tables"]["worker_earnings"]["Row"]>;
        Relationships: [];
      };
      invoices: {
        Row: {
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
        };
        Insert: Partial<Database["public"]["Tables"]["invoices"]["Row"]> & {
          invoice_number: string;
          client_id: string;
          mission_id: string;
          subtotal: number;
          total: number;
        };
        Update: Partial<Database["public"]["Tables"]["invoices"]["Row"]>;
        Relationships: [];
      };
      reviews: {
        Row: {
          id: string;
          mission_id: string;
          reviewer_profile_id: string;
          reviewed_profile_id: string;
          rating: number;
          comment: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["reviews"]["Row"]> & {
          mission_id: string;
          reviewer_profile_id: string;
          reviewed_profile_id: string;
          rating: number;
        };
        Update: Partial<Database["public"]["Tables"]["reviews"]["Row"]>;
        Relationships: [];
      };
      disputes: {
        Row: {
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
        };
        Insert: Partial<Database["public"]["Tables"]["disputes"]["Row"]> & {
          mission_id: string;
          opened_by: string;
          against_profile_id: string;
          category: DisputeCategory;
          description: string;
        };
        Update: Partial<Database["public"]["Tables"]["disputes"]["Row"]>;
        Relationships: [];
      };
      dispute_evidence: {
        Row: {
          id: string;
          dispute_id: string;
          uploaded_by: string;
          storage_path: string;
          evidence_type: EvidenceType;
          created_at: string;
        };
        Insert: Partial<
          Database["public"]["Tables"]["dispute_evidence"]["Row"]
        > & { dispute_id: string; uploaded_by: string; storage_path: string };
        Update: Partial<Database["public"]["Tables"]["dispute_evidence"]["Row"]>;
        Relationships: [];
      };
      mission_assignments: {
        Row: {
          id: string;
          mission_id: string;
          worker_id: string;
          assigned_at: string;
          response: AssignmentResponse;
          responded_at: string | null;
          reason: string | null;
        };
        Insert: Partial<
          Database["public"]["Tables"]["mission_assignments"]["Row"]
        > & { mission_id: string; worker_id: string };
        Update: Partial<Database["public"]["Tables"]["mission_assignments"]["Row"]>;
        Relationships: [];
      };
      mission_events: {
        Row: {
          id: string;
          mission_id: string;
          event_type: string;
          actor_profile_id: string | null;
          metadata: Record<string, unknown>;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["mission_events"]["Row"]> & {
          mission_id: string;
          event_type: string;
        };
        Update: Partial<Database["public"]["Tables"]["mission_events"]["Row"]>;
        Relationships: [];
      };
      notifications: {
        Row: {
          id: string;
          profile_id: string;
          type: NotificationType;
          title: string;
          body: string | null;
          related_entity_type: string | null;
          related_entity_id: string | null;
          read_at: string | null;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["notifications"]["Row"]> & {
          profile_id: string;
          type: NotificationType;
          title: string;
        };
        Update: Partial<Database["public"]["Tables"]["notifications"]["Row"]>;
        Relationships: [];
      };
      certifications: {
        Row: {
          id: string;
          title: string;
          code: string;
          description: string | null;
          skill_id: string | null;
          validity_months: number | null;
          is_active: boolean;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["certifications"]["Row"]> & {
          title: string;
          code: string;
        };
        Update: Partial<Database["public"]["Tables"]["certifications"]["Row"]>;
        Relationships: [];
      };
      training_courses: {
        Row: {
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
        };
        Insert: Partial<Database["public"]["Tables"]["training_courses"]["Row"]> & {
          title: string;
          slug: string;
        };
        Update: Partial<Database["public"]["Tables"]["training_courses"]["Row"]>;
        Relationships: [];
      };
      training_modules: {
        Row: {
          id: string;
          course_id: string;
          title: string;
          description: string | null;
          position: number;
          estimated_minutes: number | null;
          content: string | null;
          is_required: boolean;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["training_modules"]["Row"]> & {
          course_id: string;
          title: string;
        };
        Update: Partial<Database["public"]["Tables"]["training_modules"]["Row"]>;
        Relationships: [];
      };
      training_enrollments: {
        Row: {
          id: string;
          course_id: string;
          worker_id: string;
          status: EnrollmentStatus;
          enrolled_at: string;
          started_at: string | null;
          completed_at: string | null;
          final_score: number | null;
          certified_at: string | null;
        };
        Insert: Partial<Database["public"]["Tables"]["training_enrollments"]["Row"]> & {
          course_id: string;
          worker_id: string;
        };
        Update: Partial<Database["public"]["Tables"]["training_enrollments"]["Row"]>;
        Relationships: [];
      };
      training_progress: {
        Row: {
          id: string;
          enrollment_id: string;
          module_id: string;
          status: TrainingProgressStatus;
          started_at: string | null;
          completed_at: string | null;
        };
        Insert: Partial<Database["public"]["Tables"]["training_progress"]["Row"]> & {
          enrollment_id: string;
          module_id: string;
        };
        Update: Partial<Database["public"]["Tables"]["training_progress"]["Row"]>;
        Relationships: [];
      };
      training_assessments: {
        Row: {
          id: string;
          course_id: string;
          title: string;
          description: string | null;
          passing_score: number;
          max_attempts: number;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["training_assessments"]["Row"]> & {
          course_id: string;
          title: string;
          passing_score: number;
        };
        Update: Partial<Database["public"]["Tables"]["training_assessments"]["Row"]>;
        Relationships: [];
      };
      training_questions: {
        Row: {
          id: string;
          assessment_id: string;
          question: string;
          question_type: QuestionType;
          position: number;
          points: number;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["training_questions"]["Row"]> & {
          assessment_id: string;
          question: string;
        };
        Update: Partial<Database["public"]["Tables"]["training_questions"]["Row"]>;
        Relationships: [];
      };
      training_question_options: {
        Row: {
          id: string;
          question_id: string;
          label: string;
          is_correct: boolean;
          position: number;
        };
        Insert: Partial<Database["public"]["Tables"]["training_question_options"]["Row"]> & {
          question_id: string;
          label: string;
        };
        Update: Partial<Database["public"]["Tables"]["training_question_options"]["Row"]>;
        Relationships: [];
      };
      training_attempts: {
        Row: {
          id: string;
          assessment_id: string;
          enrollment_id: string;
          attempt_number: number;
          score: number | null;
          passed: boolean | null;
          started_at: string;
          submitted_at: string | null;
          graded_at: string | null;
        };
        Insert: Partial<Database["public"]["Tables"]["training_attempts"]["Row"]> & {
          assessment_id: string;
          enrollment_id: string;
          attempt_number: number;
        };
        Update: Partial<Database["public"]["Tables"]["training_attempts"]["Row"]>;
        Relationships: [];
      };
      training_answers: {
        Row: {
          id: string;
          attempt_id: string;
          question_id: string;
          answer_payload: Record<string, unknown>;
          points_awarded: number;
          is_correct: boolean | null;
        };
        Insert: Partial<Database["public"]["Tables"]["training_answers"]["Row"]> & {
          attempt_id: string;
          question_id: string;
          answer_payload: Record<string, unknown>;
        };
        Update: Partial<Database["public"]["Tables"]["training_answers"]["Row"]>;
        Relationships: [];
      };
      practical_assessments: {
        Row: {
          id: string;
          enrollment_id: string;
          assessor_profile_id: string | null;
          status: PracticalStatus;
          score: number | null;
          notes: string | null;
          assessed_at: string | null;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["practical_assessments"]["Row"]> & {
          enrollment_id: string;
        };
        Update: Partial<Database["public"]["Tables"]["practical_assessments"]["Row"]>;
        Relationships: [];
      };
      training_assessors: {
        Row: {
          id: string;
          profile_id: string;
          course_id: string;
          is_active: boolean;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["training_assessors"]["Row"]> & {
          profile_id: string;
          course_id: string;
        };
        Update: Partial<Database["public"]["Tables"]["training_assessors"]["Row"]>;
        Relationships: [];
      };
      worker_certifications: {
        Row: {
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
        };
        Insert: Partial<Database["public"]["Tables"]["worker_certifications"]["Row"]> & {
          worker_id: string;
          certification_id: string;
          certificate_number: string;
          verification_token: string;
        };
        Update: Partial<Database["public"]["Tables"]["worker_certifications"]["Row"]>;
        Relationships: [];
      };
      worker_badges: {
        Row: {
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
        };
        Insert: Partial<Database["public"]["Tables"]["worker_badges"]["Row"]> & {
          worker_id: string;
          badge_number: string;
          verification_token: string;
        };
        Update: Partial<Database["public"]["Tables"]["worker_badges"]["Row"]>;
        Relationships: [];
      };
      badge_events: {
        Row: {
          id: string;
          badge_id: string;
          actor_profile_id: string | null;
          action: string;
          reason: string | null;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["badge_events"]["Row"]> & {
          badge_id: string;
          action: string;
        };
        Update: Partial<Database["public"]["Tables"]["badge_events"]["Row"]>;
        Relationships: [];
      };
      uniform_products: {
        Row: {
          id: string;
          name: string;
          description: string | null;
          category: string | null;
          price: number | null;
          currency: string;
          sizes: string[];
          is_active: boolean;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["uniform_products"]["Row"]> & {
          name: string;
        };
        Update: Partial<Database["public"]["Tables"]["uniform_products"]["Row"]>;
        Relationships: [];
      };
      uniform_orders: {
        Row: {
          id: string;
          order_number: string;
          worker_id: string;
          status: UniformOrderStatus;
          total_amount: number;
          currency: string;
          payment_status: PaymentStatus;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["uniform_orders"]["Row"]> & {
          order_number: string;
          worker_id: string;
        };
        Update: Partial<Database["public"]["Tables"]["uniform_orders"]["Row"]>;
        Relationships: [];
      };
      uniform_order_items: {
        Row: {
          id: string;
          order_id: string;
          product_id: string;
          quantity: number;
          size: string | null;
          unit_price: number | null;
        };
        Insert: Partial<Database["public"]["Tables"]["uniform_order_items"]["Row"]> & {
          order_id: string;
          product_id: string;
          quantity: number;
        };
        Update: Partial<Database["public"]["Tables"]["uniform_order_items"]["Row"]>;
        Relationships: [];
      };
      worker_location_shares: {
        Row: {
          id: string;
          worker_id: string;
          mission_id: string;
          latitude: number;
          longitude: number;
          status: LocationShareStatus;
          started_at: string;
          updated_at: string;
          expires_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["worker_location_shares"]["Row"]> & {
          worker_id: string;
          mission_id: string;
          latitude: number;
          longitude: number;
        };
        Update: Partial<Database["public"]["Tables"]["worker_location_shares"]["Row"]>;
        Relationships: [];
      };
      conversations: {
        Row: {
          id: string;
          mission_id: string;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["conversations"]["Row"]> & {
          mission_id: string;
        };
        Update: Partial<Database["public"]["Tables"]["conversations"]["Row"]>;
        Relationships: [];
      };
      conversation_participants: {
        Row: {
          conversation_id: string;
          profile_id: string;
          last_read_at: string | null;
        };
        Insert: Partial<Database["public"]["Tables"]["conversation_participants"]["Row"]> & {
          conversation_id: string;
          profile_id: string;
        };
        Update: Partial<Database["public"]["Tables"]["conversation_participants"]["Row"]>;
        Relationships: [];
      };
      conversation_messages: {
        Row: {
          id: string;
          conversation_id: string;
          sender_profile_id: string;
          body: string;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["conversation_messages"]["Row"]> & {
          conversation_id: string;
          sender_profile_id: string;
          body: string;
        };
        Update: Partial<Database["public"]["Tables"]["conversation_messages"]["Row"]>;
        Relationships: [];
      };
      message_attachments: {
        Row: {
          id: string;
          message_id: string;
          storage_path: string;
          file_name: string | null;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["message_attachments"]["Row"]> & {
          message_id: string;
          storage_path: string;
        };
        Update: Partial<Database["public"]["Tables"]["message_attachments"]["Row"]>;
        Relationships: [];
      };
      client_favorite_workers: {
        Row: {
          client_id: string;
          worker_id: string;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["client_favorite_workers"]["Row"]> & {
          client_id: string;
          worker_id: string;
        };
        Update: Partial<Database["public"]["Tables"]["client_favorite_workers"]["Row"]>;
        Relationships: [];
      };
      saved_searches: {
        Row: {
          id: string;
          profile_id: string;
          name: string;
          query: Record<string, unknown>;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["saved_searches"]["Row"]> & {
          profile_id: string;
          name: string;
        };
        Update: Partial<Database["public"]["Tables"]["saved_searches"]["Row"]>;
        Relationships: [];
      };
      login_history: {
        Row: {
          id: string;
          profile_id: string;
          user_agent: string | null;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["login_history"]["Row"]> & {
          profile_id: string;
        };
        Update: Partial<Database["public"]["Tables"]["login_history"]["Row"]>;
        Relationships: [];
      };
      user_settings: {
        Row: {
          profile_id: string;
          language: string;
          notify_email: boolean;
          notify_push: boolean;
          privacy_show_phone: boolean;
          updated_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["user_settings"]["Row"]> & {
          profile_id: string;
        };
        Update: Partial<Database["public"]["Tables"]["user_settings"]["Row"]>;
        Relationships: [];
      };
      platform_settings: {
        Row: {
          key: string;
          value: unknown;
          updated_at: string;
          updated_by: string | null;
        };
        Insert: Partial<Database["public"]["Tables"]["platform_settings"]["Row"]> & {
          key: string;
          value: unknown;
        };
        Update: Partial<Database["public"]["Tables"]["platform_settings"]["Row"]>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      search_workers: {
        Args: {
          p_request_id?: string | null;
          p_category_id?: string | null;
          p_skill_id?: string | null;
          p_city?: string | null;
          p_district?: string | null;
          p_lat?: number | null;
          p_lng?: number | null;
          p_verified_only?: boolean;
          p_available_only?: boolean;
          p_sort?: string;
          p_limit?: number;
          p_offset?: number;
        };
        Returns: {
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
        }[];
      };
      submit_service_request: {
        Args: { p_request_id: string };
        Returns: undefined;
      };
      cancel_service_request: {
        Args: { p_request_id: string; p_reason?: string | null };
        Returns: undefined;
      };
      assign_worker_to_request: {
        Args: { p_request_id: string; p_worker_id: string };
        Returns: string;
      };
      respond_to_mission: {
        Args: { p_mission_id: string; p_accept: boolean; p_reason?: string | null };
        Returns: undefined;
      };
      update_mission_progress: {
        Args: {
          p_mission_id: string;
          p_new_status: MissionStatus;
          p_notes?: string | null;
        };
        Returns: undefined;
      };
      cancel_mission: {
        Args: { p_mission_id: string; p_reason?: string | null };
        Returns: undefined;
      };
      calculate_commission: {
        Args: { p_amount: number; p_category_id?: string | null };
        Returns: { neya_fee: number; worker_amount: number }[];
      };
      worker_rating_stats: {
        Args: { p_worker_id: string };
        Returns: { avg_rating: number; review_count: number; bayesian_score: number }[];
      };
      get_worker_public_profile: {
        Args: { p_worker_id: string };
        Returns: {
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
        }[];
      };
      create_quote: {
        Args: {
          p_request_id: string;
          p_amount: number;
          p_description?: string | null;
          p_valid_until?: string | null;
        };
        Returns: string;
      };
      respond_to_quote: {
        Args: { p_quote_id: string; p_accept: boolean };
        Returns: undefined;
      };
      record_payment: {
        Args: {
          p_mission_id: string;
          p_method: PaymentMethod;
          p_amount: number;
          p_external_reference?: string | null;
          p_paid_at?: string;
          p_comment?: string | null;
        };
        Returns: string;
      };
      record_payout: {
        Args: {
          p_worker_id: string;
          p_method: PaymentMethod;
          p_destination_masked?: string | null;
          p_external_reference?: string | null;
          p_comment?: string | null;
        };
        Returns: string;
      };
      set_earning_hold: {
        Args: { p_mission_id: string; p_hold: boolean; p_reason?: string | null };
        Returns: undefined;
      };
      submit_review: {
        Args: {
          p_mission_id: string;
          p_reviewed_profile_id: string;
          p_rating: number;
          p_comment?: string | null;
        };
        Returns: string;
      };
      open_dispute: {
        Args: {
          p_mission_id: string;
          p_against_profile_id: string;
          p_category: DisputeCategory;
          p_description: string;
          p_priority?: DisputePriority;
        };
        Returns: string;
      };
      add_dispute_evidence: {
        Args: {
          p_dispute_id: string;
          p_storage_path: string;
          p_evidence_type?: EvidenceType;
        };
        Returns: string;
      };
      resolve_dispute: {
        Args: {
          p_dispute_id: string;
          p_status: DisputeStatus;
          p_resolution?: string | null;
          p_release_earning?: boolean | null;
        };
        Returns: undefined;
      };
      enroll_in_course: {
        Args: { p_course_id: string };
        Returns: string;
      };
      update_training_progress: {
        Args: { p_enrollment_id: string; p_module_id: string; p_status: TrainingProgressStatus };
        Returns: undefined;
      };
      get_assessment_questions: {
        Args: { p_assessment_id: string };
        Returns: {
          question_id: string;
          question: string;
          question_type: QuestionType;
          question_position: number;
          points: number;
          option_id: string | null;
          option_label: string | null;
          option_position: number | null;
        }[];
      };
      start_assessment_attempt: {
        Args: { p_assessment_id: string };
        Returns: string;
      };
      submit_assessment_attempt: {
        Args: { p_attempt_id: string; p_answers: unknown };
        Returns: { score: number; passed: boolean }[];
      };
      record_practical_assessment: {
        Args: {
          p_enrollment_id: string;
          p_status: PracticalStatus;
          p_score?: number | null;
          p_notes?: string | null;
        };
        Returns: string;
      };
      evaluate_certification_eligibility: {
        Args: { p_worker_id: string; p_certification_id: string };
        Returns: { eligible: boolean; reasons: string[] }[];
      };
      issue_certification: {
        Args: { p_worker_id: string; p_certification_id: string };
        Returns: string;
      };
      set_certification_status: {
        Args: { p_worker_certification_id: string; p_status: CertificationStatus; p_reason?: string | null };
        Returns: undefined;
      };
      evaluate_badge_eligibility: {
        Args: { p_worker_id: string };
        Returns: { eligible: boolean; reasons: string[] }[];
      };
      issue_badge: {
        Args: { p_worker_id: string };
        Returns: string;
      };
      set_badge_status: {
        Args: { p_badge_id: string; p_status: BadgeStatus; p_reason?: string | null };
        Returns: undefined;
      };
      set_badge_physical_status: {
        Args: { p_badge_id: string; p_status: PhysicalCardStatus };
        Returns: undefined;
      };
      refresh_expired_certifications: {
        Args: Record<string, never>;
        Returns: number;
      };
      refresh_expired_badges: {
        Args: Record<string, never>;
        Returns: number;
      };
      notify_expiring_certifications: {
        Args: { p_days_ahead?: number };
        Returns: number;
      };
      notify_expiring_badges: {
        Args: { p_days_ahead?: number };
        Returns: number;
      };
      create_uniform_order: {
        Args: { p_items: unknown };
        Returns: string;
      };
      update_uniform_order_status: {
        Args: { p_order_id: string; p_status: UniformOrderStatus };
        Returns: undefined;
      };
      record_uniform_payment: {
        Args: { p_order_id: string; p_method: PaymentMethod; p_external_reference?: string | null };
        Returns: undefined;
      };
      get_certificate_public: {
        Args: { p_token: string };
        Returns: {
          first_name: string;
          last_name: string;
          certification_title: string;
          certificate_number: string;
          status: CertificationStatus;
          issued_at: string;
          expires_at: string | null;
        }[];
      };
      get_badge_public: {
        Args: { p_token: string };
        Returns: {
          first_name: string;
          last_name: string;
          photo_url: string | null;
          professional_title: string | null;
          badge_number: string;
          status: BadgeStatus;
          issued_at: string | null;
          certifications: string[];
        }[];
      };
      start_location_share: {
        Args: { p_mission_id: string; p_lat: number; p_lng: number };
        Returns: string;
      };
      update_location_share: {
        Args: { p_mission_id: string; p_lat: number; p_lng: number };
        Returns: undefined;
      };
      stop_location_share: {
        Args: { p_mission_id: string };
        Returns: undefined;
      };
      get_mission_location: {
        Args: { p_mission_id: string };
        Returns: { latitude: number; longitude: number; updated_at: string }[];
      };
      expire_old_location_shares: {
        Args: Record<string, never>;
        Returns: number;
      };
      get_or_create_conversation: {
        Args: { p_mission_id: string };
        Returns: string;
      };
      send_message: {
        Args: { p_conversation_id: string; p_body: string };
        Returns: string;
      };
      mark_conversation_read: {
        Args: { p_conversation_id: string };
        Returns: undefined;
      };
      add_message_attachment: {
        Args: { p_message_id: string; p_storage_path: string; p_file_name?: string | null };
        Returns: string;
      };
      toggle_favorite_worker: {
        Args: { p_worker_id: string; p_favorite: boolean };
        Returns: undefined;
      };
      is_conversation_participant: {
        Args: { p_conversation_id: string; p_profile_id: string };
        Returns: boolean;
      };
    };
    Enums: {
      user_role: UserRole;
      account_status: AccountStatus;
      worker_verification_status: WorkerVerificationStatus;
      worker_onboarding_status: WorkerOnboardingStatus;
      skill_level: SkillLevel;
      worker_document_type: WorkerDocumentType;
      worker_document_status: WorkerDocumentStatus;
      availability_status: AvailabilityStatus;
      worker_presence_status: WorkerPresenceStatus;
      service_request_status: ServiceRequestStatus;
      request_urgency: RequestUrgency;
      mission_status: MissionStatus;
      assignment_response: AssignmentResponse;
      notification_type: NotificationType;
      pricing_type: PricingType;
      mission_payment_status: MissionPaymentStatus;
      quote_status: QuoteStatus;
      payment_method: PaymentMethod;
      payment_status: PaymentStatus;
      earning_status: EarningStatus;
      payout_status: PayoutStatus;
      invoice_status: InvoiceStatus;
      dispute_status: DisputeStatus;
      dispute_category: DisputeCategory;
      dispute_priority: DisputePriority;
      evidence_type: EvidenceType;
      commission_type: CommissionType;
      delivery_mode: DeliveryMode;
      enrollment_status: EnrollmentStatus;
      training_progress_status: TrainingProgressStatus;
      question_type: QuestionType;
      practical_status: PracticalStatus;
      certification_status: CertificationStatus;
      badge_status: BadgeStatus;
      physical_card_status: PhysicalCardStatus;
      uniform_order_status: UniformOrderStatus;
      location_share_status: LocationShareStatus;
    };
    CompositeTypes: Record<string, never>;
  };
}
