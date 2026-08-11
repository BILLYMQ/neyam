import { z } from "zod";

export const workerProfileSchema = z.object({
  firstName: z.string().trim().min(2, "Le prénom est requis.").max(80),
  lastName: z.string().trim().min(2, "Le nom est requis.").max(80),
  phone: z
    .string()
    .trim()
    .min(9, "Numéro de téléphone invalide.")
    .max(20, "Numéro de téléphone invalide."),
  city: z.string().trim().min(2, "La ville est requise.").max(80),
  district: z.string().trim().max(120).optional().or(z.literal("")),
  professionalTitle: z
    .string()
    .trim()
    .min(3, "Le titre professionnel est requis.")
    .max(120),
  bio: z
    .string()
    .trim()
    .max(1500, "La biographie ne peut pas dépasser 1500 caractères.")
    .optional()
    .or(z.literal("")),
  yearsExperience: z.coerce
    .number()
    .int()
    .min(0, "L'expérience ne peut pas être négative.")
    .max(80, "Valeur invalide.")
    .optional(),
  canTravel: z.boolean().default(false),
});

export type WorkerProfileInput = z.infer<typeof workerProfileSchema>;

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Votre nom est requis.").max(120),
  email: z.email("Adresse email invalide."),
  subject: z.string().trim().min(3, "L'objet est requis.").max(150),
  message: z
    .string()
    .trim()
    .min(10, "Le message doit contenir au moins 10 caractères.")
    .max(3000),
});

export type ContactInput = z.infer<typeof contactSchema>;
