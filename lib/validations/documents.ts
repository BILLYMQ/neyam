import { z } from "zod";

export const DOCUMENT_TYPES = [
  "national_id",
  "passport",
  "cv",
  "certificate",
  "other",
] as const;

export const MAX_DOCUMENT_SIZE_BYTES = 10 * 1024 * 1024; // 10 Mo

export const ALLOWED_DOCUMENT_MIME_TYPES = [
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

export const uploadDocumentSchema = z.object({
  documentType: z.enum(DOCUMENT_TYPES, { message: "Type de document invalide." }),
  file: z
    .instanceof(File, { message: "Fichier requis." })
    .refine((file) => file.size > 0, "Fichier vide.")
    .refine(
      (file) => file.size <= MAX_DOCUMENT_SIZE_BYTES,
      "Le fichier ne doit pas dépasser 10 Mo.",
    )
    .refine(
      (file) =>
        ALLOWED_DOCUMENT_MIME_TYPES.includes(
          file.type as (typeof ALLOWED_DOCUMENT_MIME_TYPES)[number],
        ),
      "Format non supporté (PDF, JPG, PNG ou WEBP uniquement).",
    ),
});

export type UploadDocumentInput = z.infer<typeof uploadDocumentSchema>;
