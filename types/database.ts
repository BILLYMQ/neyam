/**
 * Types de la base de données NEYA.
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
  | "profile_verified";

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
        };
        Insert: Partial<Database["public"]["Tables"]["missions"]["Row"]> & {
          request_id: string;
        };
        Update: Partial<Database["public"]["Tables"]["missions"]["Row"]>;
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
    };
    CompositeTypes: Record<string, never>;
  };
}
