import { prisma } from "@/lib/db/prisma";

import { getOwnedEvent } from "@/features/events/services/get-owned-event.service";

export const getTicketForCheckIn = async (
  eventId: number,
  ticketCode: string,
) => {
  if (!Number.isInteger(eventId) || eventId <= 0) {
    throw new Error("Invalid event.");
  }

  const normalizedTicketCode = ticketCode.trim();

  if (!normalizedTicketCode) {
    throw new Error("Ticket code is required.");
  }

  // Verifies:
  // 1. Authenticated ORGANIZER / ADMIN
  // 2. Current organizer owns this event
  const event = await getOwnedEvent(eventId);

  const ticket = await prisma.ticket.findFirst({
    where: {
      ticketCode: normalizedTicketCode,

      booking: {
        eventId: event.id,
      },
    },

    select: {
      id: true,
      ticketCode: true,
      status: true,
      issuedAt: true,

      booking: {
        select: {
          id: true,
          status: true,
          quantity: true,

          user: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },

          event: {
            select: {
              id: true,
              title: true,
              organizerId: true,
            },
          },
        },
      },
    },
  });

  if (!ticket) {
    throw new Error("Ticket not found for this event.");
  }

  return ticket;
};
