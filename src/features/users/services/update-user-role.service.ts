import { prisma } from "@/lib/db/prisma";

import { requireRole } from "@/features/auth/security/authorization";

import {
  updateUserRoleSchema,

} from "@/features/users/schemas/update-user-role.schema";

export const updateUserRole = async (input: unknown) => {
  // Validate data received from the browser
  const validatedInput = updateUserRoleSchema.parse(input);

  // Only ADMIN can change roles
  const adminUser = await requireRole(["ADMIN"]);

  const adminUserId = Number(adminUser.id);

  if (!Number.isInteger(adminUserId) || adminUserId <= 0) {
    throw new Error("Invalid authenticated user.");
  }

  // Prevent admin from changing their own role
  if (adminUserId === validatedInput.userId) {
    throw new Error("You cannot change your own role.");
  }

  // Make sure target user exists
  const existingUser = await prisma.user.findUnique({
    where: {
      id: validatedInput.userId,
    },
    select: {
      id: true,
    },
  });

  if (!existingUser) {
    throw new Error("User not found.");
  }

  // Update only the role
  const updatedUser = await prisma.user.update({
    where: {
      id: validatedInput.userId,
    },
    data: {
      role: validatedInput.role,
    },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  return updatedUser;
};
