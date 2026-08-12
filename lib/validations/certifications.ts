import { z } from "zod";

export const createCertificationSchema = z.object({
  title: z.string().trim().min(3, "Le titre est requis.").max(150),
  code: z
    .string()
    .trim()
    .min(2, "Le code est requis.")
    .max(50)
    .regex(/^[A-Z0-9-]+$/, "Le code ne doit contenir que des majuscules, chiffres et tirets."),
  description: z.string().trim().max(2000).optional().or(z.literal("")),
  skillId: z.uuid().optional().or(z.literal("")),
  validityMonths: z.coerce.number().int().min(1).max(240).optional(),
  isActive: z.boolean().default(true),
});

export type CreateCertificationInput = z.infer<typeof createCertificationSchema>;

export const issueCertificationSchema = z.object({
  workerId: z.uuid(),
  certificationId: z.uuid(),
});

export const setCertificationStatusSchema = z.object({
  workerCertificationId: z.uuid(),
  status: z.enum(["active", "expired", "revoked"]),
  reason: z.string().trim().max(1000).optional().or(z.literal("")),
});
