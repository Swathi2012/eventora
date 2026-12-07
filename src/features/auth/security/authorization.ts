import type { user_role } from "../../../../generated/prisma/client";

import { auth } from "@/auth";
import { prisma } from "@/lib/db/prisma";

export const requireAuthenticatedUser = async () => {
  const session = await auth();

  if (!session?.user) {
    throw new Error("Unauthenticated");
  }

  return session.user;
};

export const requireRole = async (allowedRoles: user_role[]) => {
  const sessionUser = await requireAuthenticatedUser();

  const userId = Number(sessionUser.id);

  if (!Number.isInteger(userId) || userId <= 0) {
    throw new Error("Invalid authenticated user.");
  }

  const user = await prisma.user.findUnique({
    where: {
      id: userId,
    },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
    },
  });

  if (!user) {
    throw new Error("User not found.");
  }

  if (!allowedRoles.includes(user.role)) {
    throw new Error("Forbidden");
  }

  return user;
};
