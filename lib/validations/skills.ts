import { z } from "zod";

export const SKILL_LEVELS = [
  "beginner",
  "intermediate",
  "advanced",
  "expert",
] as const;

export const addWorkerSkillSchema = z.object({
  skillId: z.uuid("Compétence invalide."),
  experienceLevel: z.enum(SKILL_LEVELS, {
    message: "Niveau invalide.",
  }),
  yearsExperience: z.coerce
    .number()
    .int()
    .min(0, "Valeur invalide.")
    .max(80, "Valeur invalide.")
    .optional(),
  isPrimary: z.boolean().default(false),
});

export type AddWorkerSkillInput = z.infer<typeof addWorkerSkillSchema>;
