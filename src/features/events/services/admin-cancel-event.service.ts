import { prisma } from "@/lib/db/prisma";

import { requireRole } from "@/features/auth/security/authorization";

export const adminCancelEvent = async (eventId: number) => {
  await requireRole(["ADMIN"]);

  if (!Number.isInteger(eventId) || eventId <= 0) {
    throw new Error("Invalid event.");
  }

  const event = await prisma.event.findUnique({
    where: {
      id: eventId,
    },
    select: {
      id: true,
      status: true,
    },
  });

  if (!event) {
    throw new Error("Event not found.");
  }

  if (event.status === "COMPLETED" || event.status === "CANCELLED") {
    throw new Error("Completed or cancelled events cannot be cancelled.");
  }

  return prisma.event.update({
    where: {
      id: event.id,
    },
    data: {
      status: "CANCELLED",
    },
    select: {
      id: true,
      title: true,
      status: true,
      organizerId: true,
      updatedAt: true,
    },
  });
};
