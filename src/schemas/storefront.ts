import { z } from "zod";

export const localizedTextSchema = z.object({
  ar: z.string(),
  en: z.string(),
});

export const orderItemInputSchema = z.object({
  variantId: z.string().min(1).max(120),
  quantity: z.number().int().min(1).max(100),
});

export const createOrderSchema = z.object({
  requestKey: z.string().min(8).max(120),
  items: z.array(orderItemInputSchema).min(1).max(50),
  governorateCode: z.string().min(2).max(10),
  couponCode: z.string().max(40).optional().default(""),
  loyaltyCardCode: z.string().max(80).optional().default(""),
  loyaltyPointsToRedeem: z.number().int().min(0).max(100000).optional().default(0),
  customerName: z.string().max(80).optional().default(""),
  customerPhone: z.string().max(24).optional().default(""),
  deliveryAddress: z.string().max(240).optional().default(""),
  orderNotes: z.string().max(400).optional().default(""),
  language: z.enum(["ar", "en"]).optional().default("ar"),
  utm: z
    .object({
      utm_source: z.string().nullable().optional(),
      utm_medium: z.string().nullable().optional(),
      utm_campaign: z.string().nullable().optional(),
      utm_content: z.string().nullable().optional(),
    })
    .nullable()
    .optional(),
});

export const inventoryAdjustSchema = z.object({
  variantId: z.string().min(1),
  delta: z.number().int().min(-100000).max(100000).refine((v) => v !== 0, "Delta cannot be zero"),
  reason: z.enum(["manual_adjustment", "restock", "damage", "returned_inspection", "audit_correction"]),
  note: z.string().max(400).optional().default(""),
});

export const orderStatusTransitionSchema = z.object({
  toStatus: z.enum(["pending", "confirmed", "preparing", "shipped", "delivered", "cancelled", "returned"]),
  note: z.string().max(400).optional().default(""),
  restockReturned: z.boolean().optional().default(false),
});

export const safeUrlSchema = z
  .string()
  .refine(
    (val) => {
      if (!val || val.startsWith("#") || val.startsWith("/")) return true;
      try {
        const parsed = new URL(val);
        return parsed.protocol === "https:" || parsed.protocol === "http:";
      } catch {
        return false;
      }
    },
    { message: "URL must be relative (# or /...) or start with https://" }
  );
