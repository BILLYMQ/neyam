import { z } from "zod";

export const EMPLOYMENT_TYPES = [
  "permanent",
  "fixed_term",
  "temporary",
  "part_time",
  "internship",
  "apprenticeship",
  "freelance",
  "daily",
  "seasonal",
] as const;

export const WORKPLACE_TYPES = ["onsite", "hybrid", "remote"] as const;
export const SALARY_PERIODS = ["hourly", "daily", "weekly", "monthly", "yearly"] as const;

export const createJobPostSchema = z.object({
  companyId: z.uuid("Entreprise invalide."),
  title: z.string().trim().min(3, "Le titre est requis.").max(150),
  description: z.string().trim().min(20, "La description doit être plus détaillée.").max(5000),
  responsibilities: z.string().trim().max(3000).optional().or(z.literal("")),
  employmentType: z.enum(EMPLOYMENT_TYPES),
  workplaceType: z.enum(WORKPLACE_TYPES).default("onsite"),
  categoryId: z.uuid().optional().or(z.literal("")),
  city: z.string().trim().max(80).optional().or(z.literal("")),
  district: z.string().trim().max(120).optional().or(z.literal("")),
  salaryMin: z.coerce.number().int().min(0).optional(),
  salaryMax: z.coerce.number().int().min(0).optional(),
  salaryPeriod: z.enum(SALARY_PERIODS).default("monthly"),
  positionsAvailable: z.coerce.number().int().min(1).default(1),
  experienceYearsMin: z.coerce.number().int().min(0).optional(),
  educationLevel: z.string().trim().max(120).optional().or(z.literal("")),
  applicationDeadline: z.string().optional().or(z.literal("")),
  expectedStartDate: z.string().optional().or(z.literal("")),
});

export type CreateJobPostInput = z.infer<typeof createJobPostSchema>;

export const submitApplicationDraftSchema = z.object({
  applicationId: z.uuid("Candidature invalide."),
  coverMessage: z.string().trim().max(4000).optional().or(z.literal("")),
  salaryExpectation: z.coerce.number().int().min(0).optional(),
  availableFrom: z.string().optional().or(z.literal("")),
});

export type SubmitApplicationDraftInput = z.infer<typeof submitApplicationDraftSchema>;

export const scheduleInterviewSchema = z.object({
  applicationId: z.uuid("Candidature invalide."),
  interviewType: z.enum(["in_person", "phone", "video"]),
  scheduledAt: z.string().min(1, "La date de l'entretien est requise."),
  durationMinutes: z.coerce.number().int().min(5).max(480).default(30),
  location: z.string().trim().max(200).optional().or(z.literal("")),
  meetingUrl: z.url("URL invalide.").optional().or(z.literal("")),
});

export type ScheduleInterviewInput = z.infer<typeof scheduleInterviewSchema>;

export const sendJobOfferSchema = z.object({
  applicationId: z.uuid("Candidature invalide."),
  salary: z.coerce.number().int().min(1, "Le salaire proposé est requis."),
  employmentType: z.enum(EMPLOYMENT_TYPES),
  currency: z.string().trim().default("XAF"),
  startDate: z.string().optional().or(z.literal("")),
  message: z.string().trim().max(2000).optional().or(z.literal("")),
  expiresAt: z.string().optional().or(z.literal("")),
});

export type SendJobOfferInput = z.infer<typeof sendJobOfferSchema>;

export const jobPreferencesSchema = z.object({
  employmentStatus: z.string().trim().max(60).optional().or(z.literal("")),
  activelyLooking: z.boolean().default(true),
  availableFrom: z.string().optional().or(z.literal("")),
  preferredCities: z.array(z.string().trim().max(80)).default([]),
  preferredEmploymentTypes: z.array(z.enum(EMPLOYMENT_TYPES)).default([]),
  minimumSalary: z.coerce.number().int().min(0).optional(),
  willingToRelocate: z.boolean().default(false),
  remoteAllowed: z.boolean().default(false),
  profileVisibleToRecruiters: z.boolean().default(false),
});

export type JobPreferencesInput = z.infer<typeof jobPreferencesSchema>;

export const workerExperienceSchema = z.object({
  jobTitle: z.string().trim().min(2, "Le titre du poste est requis.").max(150),
  companyName: z.string().trim().min(2, "Le nom de l'entreprise est requis.").max(150),
  city: z.string().trim().max(80).optional().or(z.literal("")),
  startDate: z.string().min(1, "La date de début est requise."),
  endDate: z.string().optional().or(z.literal("")),
  currentlyWorking: z.boolean().default(false),
  description: z.string().trim().max(2000).optional().or(z.literal("")),
  referenceAvailable: z.boolean().default(false),
});

export type WorkerExperienceInput = z.infer<typeof workerExperienceSchema>;

export const workerEducationSchema = z.object({
  institution: z.string().trim().min(2, "L'établissement est requis.").max(150),
  qualification: z.string().trim().min(2, "Le diplôme est requis.").max(150),
  fieldOfStudy: z.string().trim().max(150).optional().or(z.literal("")),
  city: z.string().trim().max(80).optional().or(z.literal("")),
  startYear: z.coerce.number().int().min(1950).max(2100).optional(),
  endYear: z.coerce.number().int().min(1950).max(2100).optional(),
  description: z.string().trim().max(1000).optional().or(z.literal("")),
});

export type WorkerEducationInput = z.infer<typeof workerEducationSchema>;

export const reportJobPostSchema = z.object({
  jobPostId: z.uuid("Offre invalide."),
  reason: z.enum([
    "fraud",
    "misleading_salary",
    "abusive_content",
    "discrimination",
    "illegal_request",
    "fake_employer",
    "other",
  ]),
  details: z.string().trim().max(1000).optional().or(z.literal("")),
});

export type ReportJobPostInput = z.infer<typeof reportJobPostSchema>;
