import { prisma } from "@/lib/db/prisma";

import { requireAuthenticatedUser } from "@/features/auth/security/authorization";

import {
  updateProfileSchema,
} from "@/features/users/schemas/update-profile.schema";

export const updateProfile = async (input: unknown) => {
  // Validate name and email first.
  const validatedInput = updateProfileSchema.parse(input);

  // Identity comes from the authenticated session,
  // never from a browser-supplied user ID.
  const sessionUser = await requireAuthenticatedUser();

  const userId = Number(sessionUser.id);

  if (!Number.isInteger(userId) || userId <= 0) {
    throw new Error("Invalid authenticated user.");
  }

  // Check whether another account already owns this email.
  const existingUser = await prisma.user.findFirst({
    where: {
      email: validatedInput.email,
      NOT: {
        id: userId,
      },
    },
  });

  if (existingUser) {
    throw new Error(
      "An account with this email already exists.",
    );
  }

  // Update only fields that normal users are allowed to edit.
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

