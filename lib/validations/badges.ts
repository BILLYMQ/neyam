import { z } from "zod";

export const issueBadgeSchema = z.object({
  workerId: z.uuid(),
});

export const setBadgeStatusSchema = z.object({
  badgeId: z.uuid(),
  status: z.enum(["pending", "active", "suspended", "expired", "revoked", "lost"]),
  reason: z.string().trim().max(1000).optional().or(z.literal("")),
});

export const setBadgePhysicalStatusSchema = z.object({
  badgeId: z.uuid(),
  status: z.enum(["digital_only", "physical_requested", "printing", "ready", "delivered"]),
});
