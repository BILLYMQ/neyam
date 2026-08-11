import { z } from "zod";

/**
 * Toute validation d'entier FCFA rejette explicitement les décimales : les
 * montants ne sont jamais des flottants (voir lib/finance/commission.ts).
 */
const xafAmount = (max = 100_000_000) =>
  z.coerce
    .number()
    .int("Le montant doit être un nombre entier de FCFA (pas de centimes).")
    .min(1, "Le montant doit être positif.")
    .max(max, "Montant invalide.");

export const PAYMENT_METHODS = [
  "cash",
  "orange_money",
  "mtn_momo",
  "bank_transfer",
  "card",
  "other",
] as const;

export const DISPUTE_CATEGORIES = [
  "payment",
  "theft",
  "damage",
  "behavior",
  "service_quality",
  "no_show",
  "safety",
  "other",
] as const;

export const DISPUTE_PRIORITIES = ["low", "normal", "high", "urgent"] as const;

export const createQuoteSchema = z.object({
  requestId: z.uuid("Demande invalide."),
  amount: xafAmount(),
  description: z.string().trim().max(2000).optional().or(z.literal("")),
  validUntil: z.string().optional().or(z.literal("")),
});

export type CreateQuoteInput = z.infer<typeof createQuoteSchema>;

export const respondToQuoteSchema = z.object({
  quoteId: z.uuid(),
  accept: z.boolean(),
});

export type RespondToQuoteInput = z.infer<typeof respondToQuoteSchema>;

export const recordPaymentSchema = z.object({
  missionId: z.uuid("Mission invalide."),
  method: z.enum(PAYMENT_METHODS),
  amount: xafAmount(),
  externalReference: z.string().trim().max(120).optional().or(z.literal("")),
  comment: z.string().trim().max(1000).optional().or(z.literal("")),
});

export type RecordPaymentInput = z.infer<typeof recordPaymentSchema>;

export const recordPayoutSchema = z.object({
  workerId: z.uuid("Professionnel invalide."),
  method: z.enum(PAYMENT_METHODS),
  destinationMasked: z.string().trim().max(60).optional().or(z.literal("")),
  externalReference: z.string().trim().max(120).optional().or(z.literal("")),
  comment: z.string().trim().max(1000).optional().or(z.literal("")),
});

export type RecordPayoutInput = z.infer<typeof recordPayoutSchema>;

export const setEarningHoldSchema = z.object({
  missionId: z.uuid(),
  hold: z.boolean(),
  reason: z.string().trim().max(1000).optional().or(z.literal("")),
});

export type SetEarningHoldInput = z.infer<typeof setEarningHoldSchema>;

export const submitReviewSchema = z.object({
  missionId: z.uuid("Mission invalide."),
  reviewedProfileId: z.uuid("Destinataire invalide."),
  rating: z.coerce.number().int().min(1, "La note est requise.").max(5),
  comment: z.string().trim().max(1500).optional().or(z.literal("")),
});

export type SubmitReviewInput = z.infer<typeof submitReviewSchema>;

export const openDisputeSchema = z.object({
  missionId: z.uuid("Mission invalide."),
  againstProfileId: z.uuid("Destinataire invalide."),
  category: z.enum(DISPUTE_CATEGORIES),
  description: z
    .string()
    .trim()
    .min(10, "Merci de décrire le problème (10 caractères minimum).")
    .max(3000),
  priority: z.enum(DISPUTE_PRIORITIES).default("normal"),
});

export type OpenDisputeInput = z.infer<typeof openDisputeSchema>;

export const resolveDisputeSchema = z.object({
  disputeId: z.uuid(),
  status: z.enum(["reviewing", "resolved", "rejected", "cancelled"]),
  resolution: z.string().trim().max(3000).optional().or(z.literal("")),
  releaseEarning: z.enum(["release", "hold", "unchanged"]).default("unchanged"),
});

export type ResolveDisputeInput = z.infer<typeof resolveDisputeSchema>;

export const MAX_EVIDENCE_SIZE_BYTES = 10 * 1024 * 1024; // 10 Mo
export const ALLOWED_EVIDENCE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
] as const;

export const addDisputeEvidenceSchema = z.object({
  disputeId: z.uuid(),
  evidenceType: z.enum(["photo", "document", "other"]).default("other"),
  file: z
    .instanceof(File, { message: "Fichier requis." })
    .refine((file) => file.size > 0, "Fichier vide.")
    .refine(
      (file) => file.size <= MAX_EVIDENCE_SIZE_BYTES,
      "Le fichier ne doit pas dépasser 10 Mo.",
    )
    .refine(
      (file) =>
        ALLOWED_EVIDENCE_MIME_TYPES.includes(
          file.type as (typeof ALLOWED_EVIDENCE_MIME_TYPES)[number],
        ),
      "Format non supporté (JPG, PNG, WEBP ou PDF uniquement).",
    ),
});
