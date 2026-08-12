import { z } from "zod";

export const TRAINING_LEVELS = ["beginner", "intermediate", "advanced", "expert"] as const;
export const DELIVERY_MODES = ["in_person", "online", "hybrid"] as const;
export const QUESTION_TYPES = [
  "single_choice",
  "multiple_choice",
  "true_false",
  "short_answer",
] as const;
export const PRACTICAL_STATUSES = ["pending", "passed", "failed"] as const;
export const CERTIFICATION_STATUSES = ["active", "expired", "revoked"] as const;
export const BADGE_STATUSES = ["pending", "active", "suspended", "expired", "revoked", "lost"] as const;
export const PHYSICAL_CARD_STATUSES = [
  "digital_only",
  "physical_requested",
  "printing",
  "ready",
  "delivered",
] as const;
export const UNIFORM_ORDER_STATUSES = [
  "pending",
  "confirmed",
  "preparing",
  "ready",
  "delivered",
  "cancelled",
] as const;

export const createCourseSchema = z.object({
  title: z.string().trim().min(3, "Le titre est requis.").max(150),
  slug: z
    .string()
    .trim()
    .min(3, "Le slug est requis.")
    .max(150)
    .regex(/^[a-z0-9-]+$/, "Le slug ne doit contenir que des lettres minuscules, chiffres et tirets."),
  description: z.string().trim().max(2000).optional().or(z.literal("")),
  categoryId: z.uuid().optional().or(z.literal("")),
  skillId: z.uuid().optional().or(z.literal("")),
  level: z.enum(TRAINING_LEVELS).default("beginner"),
  durationHours: z.coerce.number().int().min(0).optional(),
  deliveryMode: z.enum(DELIVERY_MODES).default("online"),
  certificationEnabled: z.boolean().default(false),
  certificationId: z.uuid().optional().or(z.literal("")),
  passingScore: z.coerce.number().int().min(0).max(100).optional(),
  isActive: z.boolean().default(true),
});

export type CreateCourseInput = z.infer<typeof createCourseSchema>;

export const createModuleSchema = z.object({
  courseId: z.uuid(),
  title: z.string().trim().min(2, "Le titre est requis.").max(150),
  description: z.string().trim().max(1000).optional().or(z.literal("")),
  position: z.coerce.number().int().min(0).default(0),
  estimatedMinutes: z.coerce.number().int().min(0).optional(),
  content: z.string().trim().max(20000).optional().or(z.literal("")),
  isRequired: z.boolean().default(true),
});

export type CreateModuleInput = z.infer<typeof createModuleSchema>;

export const enrollInCourseSchema = z.object({
  courseId: z.uuid(),
});

export const updateProgressSchema = z.object({
  enrollmentId: z.uuid(),
  moduleId: z.uuid(),
  status: z.enum(["not_started", "in_progress", "completed"]),
});

export const createAssessmentSchema = z.object({
  courseId: z.uuid(),
  title: z.string().trim().min(3, "Le titre est requis.").max(150),
  description: z.string().trim().max(2000).optional().or(z.literal("")),
  passingScore: z.coerce.number().int().min(0).max(100),
  maxAttempts: z.coerce.number().int().min(1).max(20).default(3),
});

export type CreateAssessmentInput = z.infer<typeof createAssessmentSchema>;

const optionSchema = z.object({
  label: z.string().trim().min(1, "Le libellé est requis.").max(300),
  isCorrect: z.boolean().default(false),
});

export const createQuestionSchema = z
  .object({
    assessmentId: z.uuid(),
    question: z.string().trim().min(3, "La question est requise.").max(1000),
    questionType: z.enum(QUESTION_TYPES).default("single_choice"),
    position: z.coerce.number().int().min(0).default(0),
    points: z.coerce.number().int().min(1).max(100).default(1),
    options: z
      .array(optionSchema)
      .min(1, "Au moins une réponse est requise.")
      .max(10)
      .refine((opts) => opts.some((o) => o.isCorrect), "Au moins une option correcte est requise."),
  })
  .refine(
    (data) => data.questionType === "short_answer" || data.options.length >= 2,
    { message: "Au moins deux options sont requises.", path: ["options"] },
  );

export type CreateQuestionInput = z.infer<typeof createQuestionSchema>;

const answerPayloadSchema = z.union([
  z.object({ question_id: z.uuid(), option_ids: z.array(z.uuid()) }),
  z.object({ question_id: z.uuid(), text: z.string().max(2000) }),
]);

export const submitAttemptSchema = z.object({
  attemptId: z.uuid(),
  answers: z.array(answerPayloadSchema).max(200),
});

export const recordPracticalSchema = z.object({
  enrollmentId: z.uuid(),
  status: z.enum(PRACTICAL_STATUSES),
  score: z.coerce.number().min(0).max(100).optional(),
  notes: z.string().trim().max(2000).optional().or(z.literal("")),
});

export const setAssessorSchema = z.object({
  email: z.email("Adresse e-mail invalide."),
  courseId: z.uuid(),
  isActive: z.boolean().default(true),
});
