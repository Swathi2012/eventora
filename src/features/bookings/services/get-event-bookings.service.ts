import { prisma } from "@/lib/db/prisma";

import { getOwnedEvent } from "@/features/events/services/get-owned-event.service";

export const getEventBookings = async (eventId: number) => {
  if (!Number.isInteger(eventId) || eventId <= 0) {
    throw new Error("Invalid event.");
  }

  // Critical ownership check.
  // The current organizer must own this event.
  const event = await getOwnedEvent(eventId);

  const bookings = await prisma.booking.findMany({
    where: {
      eventId: event.id,
    },

    select: {
      id: true,
      quantity: true,
      status: true,
      bookedAt: true,

      user: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },

      ticket: {
        select: {
          id: true,
          ticketCode: true,
          status: true,
        },
      },
    },

    orderBy: {
      bookedAt: "desc",
    },
  });

  return {
    event: {
      id: event.id,
      title: event.title,
      status: event.status,
      capacity: event.capacity,
    },

    bookings,
  };
};
