import { prisma } from "@/lib/db/prisma";

export const getPublishedEvents = async () => {
  return prisma.event.findMany({
    where: {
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
        },
      },
    },

    orderBy: {
      startDateTime: "asc",
    },
  });
};
