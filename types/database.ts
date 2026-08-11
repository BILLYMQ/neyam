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
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: {
      user_role: UserRole;
      account_status: AccountStatus;
      worker_verification_status: WorkerVerificationStatus;
      worker_onboarding_status: WorkerOnboardingStatus;
      skill_level: SkillLevel;
      worker_document_type: WorkerDocumentType;
      worker_document_status: WorkerDocumentStatus;
    };
    CompositeTypes: Record<string, never>;
  };
}
