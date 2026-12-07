import { prisma } from "@/lib/db/prisma";

import { requireRole } from "@/features/auth/security/authorization";

export const getUsers = async () => {
  // Only ADMIN users can access the user list
  await requireRole(["ADMIN"]);

  const users = await prisma.user.findMany({
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      createdAt: true,
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  return users;
};