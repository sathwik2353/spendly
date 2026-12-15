
import { z } from "zod";

export const createBillSchema = z.object({
  name: z.string().trim().min(1).max(120),
  amount: z.coerce.number().positive().max(999999999999),
  dueDate: z.coerce.date(),
  notes: z.string().trim().max(500).nullable().optional(),
});

export const updateBillSchema = z.object({
  name: z.string().trim().min(1).max(120).optional(),
  amount: z.coerce.number().positive().max(999999999999).optional(),
  dueDate: z.coerce.date().optional(),
  notes: z.string().trim().max(500).nullable().optional(),
  status: z.enum(["PENDING", "PAID", "OVERDUE"]).optional(),
});

export const billListQuerySchema = z.object({
  status: z.enum(["PENDING", "PAID", "OVERDUE"]).optional(),
  search: z.string().trim().max(120).optional(),
  startDate: z.coerce.date().optional(),
  endDate: z.coerce.date().optional(),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export type CreateBillInput = z.infer<typeof createBillSchema>;
export type UpdateBillInput = z.infer<typeof updateBillSchema>;
export type BillListQuery = z.infer<typeof billListQuerySchema>;
