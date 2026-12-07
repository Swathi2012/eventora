import { prisma } from "@/lib/db/prisma";

import { getCurrentOrganizer } from "@/features/events/services/get-current-organizer.service";

export const getMyEvents = async () => {
  const organizer = await getCurrentOrganizer();

  const events = await prisma.event.findMany({
    where: {
      organizerId: organizer.id,
    },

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
    },

    orderBy: {
      startDateTime: "asc",
    },
  });

  return events;
};
