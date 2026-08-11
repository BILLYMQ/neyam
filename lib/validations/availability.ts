import { z } from "zod";

export const addAvailabilitySlotSchema = z
  .object({
    weekday: z.coerce.number().int().min(0, "Jour invalide.").max(6, "Jour invalide."),
    startTime: z.string().regex(/^\d{2}:\d{2}$/, "Heure invalide."),
    endTime: z.string().regex(/^\d{2}:\d{2}$/, "Heure invalide."),
  })
  .refine((data) => data.endTime > data.startTime, {
    message: "L'heure de fin doit être après l'heure de début.",
    path: ["endTime"],
  });

export type AddAvailabilitySlotInput = z.infer<typeof addAvailabilitySlotSchema>;

export const PRESENCE_STATUSES = [
  "available_now",
  "available_today",
  "scheduled_only",
  "unavailable",
] as const;

export const updatePresenceSchema = z.object({
  status: z.enum(PRESENCE_STATUSES, { message: "Statut invalide." }),
});

export type UpdatePresenceInput = z.infer<typeof updatePresenceSchema>;

export const updateLocationSchema = z.object({
  city: z.string().trim().max(80).optional().or(z.literal("")),
  district: z.string().trim().max(120).optional().or(z.literal("")),
  latitude: z.coerce.number().min(-90).max(90).optional(),
  longitude: z.coerce.number().min(-180).max(180).optional(),
  travelRadiusKm: z.coerce.number().int().min(0).max(500).optional(),
  acceptsTravel: z.boolean().default(false),
});

export type UpdateLocationInput = z.infer<typeof updateLocationSchema>;
