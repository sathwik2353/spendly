
import { z } from "zod";
import { TransactionType } from "../../generated/prisma/client.js";

const transactionTypeSchema = z.nativeEnum(TransactionType);

export const createTransactionSchema = z.object({
  walletId: z.string().min(1, "Wallet is required"),
  categoryId: z.string().nullable().optional(),
  transferToId: z.string().nullable().optional(),

  type: transactionTypeSchema,

  amount: z.coerce.number().positive("Amount must be greater than zero"),

  description: z.string().trim().min(1).max(150),
  notes: z.string().trim().max(2000).nullable().optional(),
  merchant: z.string().trim().max(150).nullable().optional(),
  reference: z.string().trim().max(150).nullable().optional(),

  occurredAt: z.string().datetime().optional(),
}).superRefine((data, ctx) => {
  if (data.type === TransactionType.TRANSFER) {
    if (!data.transferToId) {
      ctx.addIssue({
        code: "custom",
        path: ["transferToId"],
        message: "Destination wallet is required for transfers",
      });
    }

    if (data.categoryId) {
      ctx.addIssue({
        code: "custom",
        path: ["categoryId"],
        message: "Transfers cannot have a category",
      });
    }

    if (data.transferToId === data.walletId) {
      ctx.addIssue({
        code: "custom",
        path: ["transferToId"],
        message: "Source and destination wallets must be different",
      });
    }
  } else if (data.transferToId) {
    ctx.addIssue({
      code: "custom",
      path: ["transferToId"],
      message: "Only transfers can have a destination wallet",
    });
  }
});

export const updateTransactionSchema = z.object({
  walletId: z.string().min(1).optional(),
  categoryId: z.string().min(1).nullable().optional(),
  transferToId: z.string().min(1).nullable().optional(),

  type: transactionTypeSchema.optional(),

  amount: z.coerce.number().positive().optional(),

  description: z.string().trim().min(1).max(150).optional(),
  notes: z.string().trim().max(2000).nullable().optional(),
  merchant: z.string().trim().max(150).nullable().optional(),
  reference: z.string().trim().max(150).nullable().optional(),

  occurredAt: z.string().datetime().optional(),
});

export const transactionListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),

  type: transactionTypeSchema.optional(),
  walletId: z.string().optional(),
  categoryId: z.string().optional(),

  search: z.string().trim().max(150).optional(),

  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),

  sort: z.enum(["newest", "oldest", "highest", "lowest"]).default("newest"),
});

export type CreateTransactionInput = z.infer<
  typeof createTransactionSchema
>;

export type UpdateTransactionInput = z.infer<
  typeof updateTransactionSchema
>;

export type TransactionListQuery = z.infer<
  typeof transactionListQuerySchema
>;
