import { prisma } from "@/lib/db/prisma";

export const getPublishedEvent = async (eventId: number) => {
  if (!Number.isInteger(eventId) || eventId <= 0) {
    throw new Error("Invalid event.");
  }

  const event = await prisma.event.findFirst({
    where: {
      id: eventId,
      status: "PUBLISHED",
    },

    select: {
      id: true,
      title: true,
      description: true,
      venue: true,
      startDateTime: true,
      endDateTime: true,
      capacity: true,

      category: {
        select: {
          id: true,
          name: true,
        },
      },

      organizer: {
        select: {
          organizationName: true,
          bio: true,
        },
      },
    },
  });

  if (!event) {
    throw new Error("Published event not found.");
  }

  return event;
};
