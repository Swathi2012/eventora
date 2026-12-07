import { z } from "zod";

export const updateUserRoleSchema = z.object({
  userId: z.coerce.number().int().positive("Invalid user."),

  role: z.enum(["USER", "ORGANIZER", "ADMIN"]),
});

export type UpdateUserRoleInput = z.infer<typeof updateUserRoleSchema>;
