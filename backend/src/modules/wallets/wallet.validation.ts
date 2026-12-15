
import { z } from "zod";

export const createWalletSchema = z.object({
  name: z.string().trim().min(2).max(60),
  type: z.enum([
    "CASH",
    "BANK",
    "CREDIT_CARD",
    "SAVINGS",
    "INVESTMENT",
    "OTHER",
  ]),
  openingBalance: z.coerce.number().finite().min(-999999999999.99).max(999999999999.99).default(0),
  currency: z.string().trim().length(3).default("INR"),
  color: z.string().trim().max(30).nullable().optional(),
});

export const updateWalletSchema = createWalletSchema.partial();

export const walletIdSchema = z.object({
  id: z.string().uuid(),
});

export type CreateWalletInput = z.infer<typeof createWalletSchema>;
export type UpdateWalletInput = z.infer<typeof updateWalletSchema>;
