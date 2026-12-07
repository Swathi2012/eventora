import { prisma } from "@/lib/db/prisma";

import { requireAuthenticatedUser } from "@/features/auth/security/authorization";

import {
  updateProfileSchema,
  type UpdateProfileInput,
} from "@/features/users/schemas/update-profile.schema";

export const updateProfile = async (input: UpdateProfileInput) => {
  // 1. Validate name and email
  const validatedInput = updateProfileSchema.parse(input);

  // 2. Get the logged-in user from the authenticated session
  const sessionUser = await requireAuthenticatedUser();

  const userId = Number(sessionUser.id);

  if (!Number.isInteger(userId) || userId <= 0) {
    throw new Error("Invalid authenticated user.");
  }

  // 3. Make sure another user does not already use this email
  const existingUser = await prisma.user.findFirst({
    where: {
      email: validatedInput.email,
      NOT: {
        id: userId,
      },
    },
  });

  if (existingUser) {
    throw new Error("An account with this email already exists.");
  }

  // 4. Update only the authenticated user's profile
  const updatedUser = await prisma.user.update({
    where: {
      id: userId,
    },
    data: {
      name: validatedInput.name,
      email: validatedInput.email,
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