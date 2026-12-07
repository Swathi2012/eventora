import { prisma } from "@/lib/db/prisma";

import { requireRole } from "@/features/auth/security/authorization";

export const getCurrentOrganizer = async () => {
  const user = await requireRole(["ORGANIZER", "ADMIN"]);

  const userId = Number(user.id);

  if (!Number.isInteger(userId) || userId <= 0) {
    throw new Error("Invalid authenticated user.");
  }

  const organizer = await prisma.organizer.findUnique({
    where: {
      userId,
    },
    select: {
      id: true,
      userId: true,
      organizationName: true,
      bio: true,
    },
  });

  if (!organizer) {
    throw new Error("Organizer profile not found.");
  }

  return organizer;
};
