import { z } from "zod";
import { EMPLOYMENT_TYPES } from "@/lib/validations/jobs";

export const createStaffingRequestSchema = z.object({
  companyId: z.uuid("Entreprise invalide."),
  title: z.string().trim().min(3, "Le titre est requis.").max(150),
  numberOfWorkers: z.coerce.number().int().min(1, "Au moins un professionnel est requis."),
  categoryId: z.uuid().optional().or(z.literal("")),
  description: z.string().trim().max(3000).optional().or(z.literal("")),
  city: z.string().trim().max(80).optional().or(z.literal("")),
  district: z.string().trim().max(120).optional().or(z.literal("")),
  startDate: z.string().optional().or(z.literal("")),
  endDate: z.string().optional().or(z.literal("")),
  scheduleDescription: z.string().trim().max(500).optional().or(z.literal("")),
  budgetPerWorker: z.coerce.number().int().min(0).optional(),
  employmentMode: z.enum(EMPLOYMENT_TYPES).default("temporary"),
});

export type CreateStaffingRequestInput = z.infer<typeof createStaffingRequestSchema>;

export const mediaConsentSchema = z.object({
  usageScope: z.string().trim().min(2, "L'usage prévu est requis.").max(200),
  platforms: z.array(z.string().trim().max(60)).default([]),
  relatedType: z.enum(["job_post", "staffing_request"]).optional(),
  relatedId: z.uuid().optional(),
  validUntil: z.string().optional().or(z.literal("")),
});

export type MediaConsentInput = z.infer<typeof mediaConsentSchema>;
