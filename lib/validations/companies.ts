import { z } from "zod";

export const createCompanySchema = z.object({
  name: z.string().trim().min(2, "Le nom de l'entreprise est requis.").max(150),
  description: z.string().trim().max(2000).optional().or(z.literal("")),
  industry: z.string().trim().max(120).optional().or(z.literal("")),
  registrationNumber: z.string().trim().max(60).optional().or(z.literal("")),
  city: z.string().trim().max(80).optional().or(z.literal("")),
  district: z.string().trim().max(120).optional().or(z.literal("")),
  address: z.string().trim().max(200).optional().or(z.literal("")),
  phone: z.string().trim().max(30).optional().or(z.literal("")),
  email: z.email("Adresse e-mail invalide.").optional().or(z.literal("")),
  website: z.url("URL invalide.").optional().or(z.literal("")),
});

export type CreateCompanyInput = z.infer<typeof createCompanySchema>;

export const addCompanyMemberSchema = z.object({
  companyId: z.uuid("Entreprise invalide."),
  email: z.email("Adresse e-mail invalide."),
  role: z.enum(["owner", "recruiter", "manager", "viewer"]).default("recruiter"),
});

export type AddCompanyMemberInput = z.infer<typeof addCompanyMemberSchema>;
