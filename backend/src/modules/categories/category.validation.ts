
import { z } from "zod";
import { TransactionType } from "../../generated/prisma/client.js";

export const createCategorySchema = z.object({
  name: z.string().trim().min(1).max(80),
  type: z.nativeEnum(TransactionType).refine(
    (value) => value !== TransactionType.TRANSFER,
    "Categories can only be INCOME or EXPENSE",
  ),
  color: z.string().trim().max(30).nullable().optional(),
  icon: z.string().trim().max(60).nullable().optional(),
});

export const updateCategorySchema = z.object({
  name: z.string().trim().min(1).max(80).optional(),
  type: z.nativeEnum(TransactionType).refine(
    (value) => value !== TransactionType.TRANSFER,
    "Categories can only be INCOME or EXPENSE",
  ).optional(),
  color: z.string().trim().max(30).nullable().optional(),
  icon: z.string().trim().max(60).nullable().optional(),
});

export const categoryListQuerySchema = z.object({
  type: z.enum(["INCOME", "EXPENSE"]).optional(),
  search: z.string().trim().max(80).optional(),
  includeArchived: z.enum(["true", "false"]).default("false"),
});

export type CreateCategoryInput = z.infer<typeof createCategorySchema>;
export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>;
export type CategoryListQuery = z.infer<typeof categoryListQuerySchema>;
