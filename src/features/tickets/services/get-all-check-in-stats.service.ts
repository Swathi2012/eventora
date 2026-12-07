import { prisma } from "@/lib/db/prisma";

import { requireRole } from "@/features/auth/security/authorization";

export const getAllCheckInStats = async () => {
  // ADMIN authorization is enforced server-side.
  await requireRole(["ADMIN"]);

  const events = await prisma.event.findMany({
    select: {
      id: true,
      title: true,
      status: true,
      capacity: true,

      organizer: {
        select: {
          organizationName: true,
        },
      },

      booking: {
        select: {
          status: true,
          quantity: true,

          ticket: {
            select: {
              status: true,
            },
          },
        },
      },
    },

    orderBy: {
      startDateTime: "desc",
    },
  });

  return events.map((event) => {
    const confirmedBookings = event.booking.filter(
      (booking) => booking.status === "CONFIRMED",
    );

    const confirmedSeats = confirmedBookings.reduce(
      (total, booking) => total + booking.quantity,
      0,
    );

    const tickets = event.booking.flatMap((booking) => booking.ticket);

    const activeTickets = tickets.filter(
      (ticket) => ticket.status === "ACTIVE",
    ).length;

    const usedTickets = tickets.filter(
      (ticket) => ticket.status === "USED",
    ).length;

    const cancelledTickets = tickets.filter(
      (ticket) => ticket.status === "CANCELLED",
    ).length;

    return {
      eventId: event.id,
      title: event.title,
      eventStatus: event.status,
      organizationName: event.organizer.organizationName,
      capacity: event.capacity,
      confirmedSeats,
      activeTickets,
      usedTickets,
      cancelledTickets,
    };
  });
};
