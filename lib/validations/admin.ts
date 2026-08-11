import { z } from "zod";

export const reviewCandidateSchema = z.object({
  workerId: z.uuid(),
  decision: z.enum(["approve", "reject", "request_changes"]),
  reason: z.string().trim().max(1500).optional().or(z.literal("")),
});

export type ReviewCandidateInput = z.infer<typeof reviewCandidateSchema>;

export const reviewDocumentSchema = z.object({
  documentId: z.uuid(),
  decision: z.enum(["verify", "reject"]),
  rejectionReason: z.string().trim().max(500).optional().or(z.literal("")),
});

export type ReviewDocumentInput = z.infer<typeof reviewDocumentSchema>;

export const categorySchema = z.object({
  name: z.string().trim().min(2, "Le nom est requis.").max(80),
  slug: z
    .string()
    .trim()
    .min(2, "Le slug est requis.")
    .max(80)
    .regex(/^[a-z0-9-]+$/, "Le slug ne doit contenir que des lettres minuscules, chiffres et tirets."),
  description: z.string().trim().max(500).optional().or(z.literal("")),
  isActive: z.boolean().default(true),
});

export type CategoryInput = z.infer<typeof categorySchema>;
