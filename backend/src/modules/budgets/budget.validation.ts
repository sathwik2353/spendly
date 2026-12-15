
import { z } from "zod";

export const createBudgetSchema = z.object({
  name: z.string().trim().min(1).max(100),
  categoryId: z.string().uuid().nullable().optional(),
  limit: z.coerce.number().positive().max(999999999999),
  startDate: z.coerce.date(),
  endDate: z.coerce.date(),
}).refine(
  (data) => data.endDate > data.startDate,
  {
    message: "End date must be after start date.",
    path: ["endDate"],
  },
);

export const updateBudgetSchema = z.object({
  name: z.string().trim().min(1).max(100).optional(),
  categoryId: z.string().uuid().nullable().optional(),
  limit: z.coerce.number().positive().max(999999999999).optional(),
  startDate: z.coerce.date().optional(),
  endDate: z.coerce.date().optional(),
});

export const budgetListQuerySchema = z.object({
  search: z.string().trim().max(100).optional(),
  categoryId: z.string().uuid().optional(),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export type CreateBudgetInput = z.infer<typeof createBudgetSchema>;
export type UpdateBudgetInput = z.infer<typeof updateBudgetSchema>;
export type BudgetListQuery = z.infer<typeof budgetListQuerySchema>;
