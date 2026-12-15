
import { z } from "zod";

export const unlockSchema = z.object({
  password: z.string().min(1).max(128),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1).max(128),
  newPassword: z.string().min(10).max(128),
}).refine(
  (data) => data.currentPassword !== data.newPassword,
  {
    message: "New password must be different from the current password.",
    path: ["newPassword"],
  },
);

export type UnlockInput = z.infer<typeof unlockSchema>;
export type ChangePasswordInput = z.infer<
  typeof changePasswordSchema
>;
