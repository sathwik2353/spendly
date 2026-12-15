
import { z } from "zod";

export const dashboardQuerySchema = z.object({
  startDate: z.coerce.date().optional(),
  endDate: z.coerce.date().optional(),
}).refine(
  (data) =>
    !data.startDate ||
    !data.endDate ||
    data.endDate >= data.startDate,
  {
    message: "End date must be on or after start date.",
    path: ["endDate"],
  },
);

export type DashboardQuery = z.infer<
  typeof dashboardQuerySchema
>;
