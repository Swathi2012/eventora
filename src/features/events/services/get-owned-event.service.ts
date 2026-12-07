import { prisma } from "@/lib/db/prisma";

import { getCurrentOrganizer } from "@/features/events/services/get-current-organizer.service";

export const getOwnedEvent = async (eventId: number) => {
  if (!Number.isInteger(eventId) || eventId <= 0) {
    throw new Error("Invalid event.");
  }

  const organizer = await getCurrentOrganizer();

  const event = await prisma.event.findFirst({
    where: {
      id: eventId,
      organizerId: organizer.id,
    },

    select: {
      id: true,
      title: true,
      description: true,
      venue: true,
      startDateTime: true,
      endDateTime: true,
      capacity: true,
      status: true,
      categoryId: true,
      organizerId: true,
      createdAt: true,
      updatedAt: true,

      category: {
        select: {
          id: true,
          name: true,
        },
      },
    },
  });

  if (!event) {
    throw new Error("Event not found or access denied.");
  }

  return event;
};
