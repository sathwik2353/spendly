
import { z } from "zod";

export const createGoalSchema = z.object({
  name: z.string().trim().min(1).max(100),
  description: z.string().trim().max(500).nullable().optional(),
  target: z.coerce.number().positive().max(999999999999),
  saved: z.coerce.number().min(0).max(999999999999).default(0),
  deadline: z.coerce.date().nullable().optional(),
});

export const updateGoalSchema = z.object({
  name: z.string().trim().min(1).max(100).optional(),
  description: z.string().trim().max(500).nullable().optional(),
  target: z.coerce.number().positive().max(999999999999).optional(),
  deadline: z.coerce.date().nullable().optional(),
  status: z.enum(["ACTIVE", "COMPLETED", "PAUSED"]).optional(),
});

export const goalContributionSchema = z.object({
  amount: z.coerce.number().positive().max(999999999999),
});

export const goalListQuerySchema = z.object({
  status: z.enum(["ACTIVE", "COMPLETED", "PAUSED"]).optional(),
  search: z.string().trim().max(100).optional(),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export type CreateGoalInput = z.infer<typeof createGoalSchema>;
export type UpdateGoalInput = z.infer<typeof updateGoalSchema>;
export type GoalContributionInput = z.infer<typeof goalContributionSchema>;
export type GoalListQuery = z.infer<typeof goalListQuerySchema>;
