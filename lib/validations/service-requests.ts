import { z } from "zod";

export const URGENCY_LEVELS = ["low", "normal", "high", "urgent"] as const;

export const createServiceRequestSchema = z.object({
  categoryId: z.uuid("Catégorie invalide."),
  title: z.string().trim().min(3, "Le titre est requis.").max(150),
  description: z
    .string()
    .trim()
    .max(2000, "La description ne peut pas dépasser 2000 caractères.")
    .optional()
    .or(z.literal("")),
  address: z.string().trim().max(200).optional().or(z.literal("")),
  city: z.string().trim().min(2, "La ville est requise.").max(80),
  district: z.string().trim().max(120).optional().or(z.literal("")),
  preferredDate: z.string().optional().or(z.literal("")),
  preferredTime: z.string().optional().or(z.literal("")),
  urgency: z.enum(URGENCY_LEVELS).default("normal"),
  estimatedBudget: z.coerce
    .number()
    .min(0, "Le budget ne peut pas être négatif.")
    .optional(),
});

export type CreateServiceRequestInput = z.infer<typeof createServiceRequestSchema>;

export const MAX_REQUEST_IMAGES = 5;
export const MAX_IMAGE_SIZE_BYTES = 8 * 1024 * 1024; // 8 Mo
export const ALLOWED_IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

export const uploadRequestImageSchema = z.object({
  file: z
    .instanceof(File, { message: "Fichier requis." })
    .refine((file) => file.size > 0, "Fichier vide.")
    .refine(
      (file) => file.size <= MAX_IMAGE_SIZE_BYTES,
      "L'image ne doit pas dépasser 8 Mo.",
    )
    .refine(
      (file) =>
        ALLOWED_IMAGE_MIME_TYPES.includes(
          file.type as (typeof ALLOWED_IMAGE_MIME_TYPES)[number],
        ),
      "Format non supporté (JPG, PNG ou WEBP uniquement).",
    ),
});
