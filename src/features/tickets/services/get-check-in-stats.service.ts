import { prisma } from "@/lib/db/prisma";

import { getOwnedEvent } from "@/features/events/services/get-owned-event.service";

export const getCheckInStats = async (eventId: number) => {
  if (!Number.isInteger(eventId) || eventId <= 0) {
    throw new Error("Invalid event.");
  }

  // Server-side authentication + ownership check.
  const event = await getOwnedEvent(eventId);

  const [confirmedBookingTotals, activeTickets, usedTickets, cancelledTickets] =
    await Promise.all([
      prisma.booking.aggregate({
        where: {
          eventId: event.id,
          status: "CONFIRMED",
        },
        _sum: {
          quantity: true,
        },
      }),

      prisma.ticket.count({
        where: {
          booking: {
            eventId: event.id,
          },
          status: "ACTIVE",
        },
      }),

      prisma.ticket.count({
        where: {
          booking: {
            eventId: event.id,
          },
          status: "USED",
        },
      }),

      prisma.ticket.count({
        where: {
          booking: {
            eventId: event.id,
          },
          status: "CANCELLED",
        },
      }),
    ]);

  const confirmedSeats = confirmedBookingTotals._sum.quantity ?? 0;

  return {
    event: {
      id: event.id,
      title: event.title,
      capacity: event.capacity,
      status: event.status,
    },

    confirmedSeats,
    activeTickets,
    usedTickets,
    cancelledTickets,

    remainingCapacity: Math.max(event.capacity - confirmedSeats, 0),
  };
};
