import { z } from "zod";

// Jamais la CNI ni le passeport ici — document d'identité géré exclusivement
// par worker-documents (§1).
export const CANDIDATE_DOCUMENT_TYPES = ["cv", "cover_letter", "diploma", "certificate", "reference", "other"] as const;

export const MAX_CANDIDATE_DOCUMENT_SIZE_BYTES = 10 * 1024 * 1024; // 10 Mo

export const ALLOWED_CANDIDATE_DOCUMENT_MIME_TYPES = [
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

export const uploadCandidateDocumentSchema = z.object({
  documentType: z.enum(CANDIDATE_DOCUMENT_TYPES, { message: "Type de document invalide." }),
  label: z.string().trim().max(120).optional().or(z.literal("")),
  file: z
    .instanceof(File, { message: "Fichier requis." })
    .refine((file) => file.size > 0, "Fichier vide.")
    .refine(
      (file) => file.size <= MAX_CANDIDATE_DOCUMENT_SIZE_BYTES,
      "Le fichier ne doit pas dépasser 10 Mo.",
    )
    .refine(
      (file) =>
        ALLOWED_CANDIDATE_DOCUMENT_MIME_TYPES.includes(
          file.type as (typeof ALLOWED_CANDIDATE_DOCUMENT_MIME_TYPES)[number],
        ),
      "Format non supporté (PDF, JPG, PNG ou WEBP uniquement).",
    ),
});

export type UploadCandidateDocumentInput = z.infer<typeof uploadCandidateDocumentSchema>;
