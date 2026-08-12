import { z } from "zod";

export const createUniformProductSchema = z.object({
  name: z.string().trim().min(2, "Le nom est requis.").max(150),
  description: z.string().trim().max(1000).optional().or(z.literal("")),
  category: z.string().trim().max(60).optional().or(z.literal("")),
  price: z.coerce.number().int().min(0).optional(),
  sizes: z.string().trim().max(300).optional().or(z.literal("")),
  isActive: z.boolean().default(true),
});

export type CreateUniformProductInput = z.infer<typeof createUniformProductSchema>;

const orderItemSchema = z.object({
  productId: z.uuid(),
  quantity: z.coerce.number().int().min(1).max(50),
  size: z.string().trim().max(30).optional(),
});

export const createUniformOrderSchema = z.object({
  items: z.array(orderItemSchema).min(1, "Au moins un article est requis.").max(20),
});

export const updateUniformOrderStatusSchema = z.object({
  orderId: z.uuid(),
  status: z.enum(["pending", "confirmed", "preparing", "ready", "delivered", "cancelled"]),
});

export const recordUniformPaymentSchema = z.object({
  orderId: z.uuid(),
  method: z.enum(["cash", "orange_money", "mtn_momo", "bank_transfer", "card", "other"]),
  externalReference: z.string().trim().max(120).optional().or(z.literal("")),
});
