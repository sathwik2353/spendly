
import { z } from "zod";

export const createRecurringSchema = z.object({
  name: z.string().trim().min(1).max(120),
  amount: z.coerce.number().positive().max(999999999999),
  type: z.enum(["INCOME", "EXPENSE"]),
  frequency: z.enum(["DAILY", "WEEKLY", "MONTHLY", "YEARLY"]),
  nextDate: z.coerce.date(),
});

export const updateRecurringSchema = z.object({
  name: z.string().trim().min(1).max(120).optional(),
  amount: z.coerce.number().positive().max(999999999999).optional(),
  type: z.enum(["INCOME", "EXPENSE"]).optional(),
  frequency: z.enum(["DAILY", "WEEKLY", "MONTHLY", "YEARLY"]).optional(),
  nextDate: z.coerce.date().optional(),
  isActive: z.boolean().optional(),
});

export const recurringListQuerySchema = z.object({
  type: z.enum(["INCOME", "EXPENSE"]).optional(),
  frequency: z.enum(["DAILY", "WEEKLY", "MONTHLY", "YEARLY"]).optional(),
  isActive: z.enum(["true", "false"]).optional(),
  search: z.string().trim().max(120).optional(),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export type CreateRecurringInput = z.infer<typeof createRecurringSchema>;
export type UpdateRecurringInput = z.infer<typeof updateRecurringSchema>;
export type RecurringListQuery = z.infer<typeof recurringListQuerySchema>;
