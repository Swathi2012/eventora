import { prisma } from "@/lib/db/prisma";

import { requireRole } from "@/features/auth/security/authorization";

export const getAllEvents = async () => {
  // Only ADMIN can retrieve all Eventora events.
  await requireRole(["ADMIN"]);

  const events = await prisma.event.findMany({
    select: {
      id: true,
      title: true,
      venue: true,
      startDateTime: true,
      endDateTime: true,
      capacity: true,
      status: true,
      createdAt: true,

      category: {
        select: {
          id: true,
          name: true,
        },
      },

      organizer: {
        select: {
          id: true,
          organizationName: true,

          user: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      },
    },

    orderBy: {
      createdAt: "desc",
    },
  });

  return events;
};
