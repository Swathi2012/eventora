import { prisma } from "@/lib/db/prisma";

import { getCurrentOrganizer } from "@/features/events/services/get-current-organizer.service";

export const getOrganizerDashboard = async () => {
  // Verify organizer identity and role server-side.
  const organizer = await getCurrentOrganizer();

  const organizerId = organizer.id;

  const [
    totalEvents,
    publishedEvents,
    confirmedBookings,
    bookedSeats,
    checkedInTickets,
    recentEvents,
  ] = await Promise.all([
    // Total events owned by this organizer
    prisma.event.count({
      where: {
        organizerId,
      },
    }),

    // Published events
    prisma.event.count({
      where: {
        organizerId,
        status: "PUBLISHED",
      },
    }),

    // Confirmed bookings across owned events
    prisma.booking.count({
      where: {
        status: "CONFIRMED",
        event: {
          organizerId,
        },
      },
    }),

    // Total confirmed booked seats
    prisma.booking.aggregate({
      where: {
        status: "CONFIRMED",
        event: {
          organizerId,
        },
      },
      _sum: {
        quantity: true,
      },
    }),

    // Successfully checked-in tickets
    prisma.ticket.count({
      where: {
        status: "USED",
        booking: {
          event: {
            organizerId,
          },
        },
      },
    }),

    // Recent organizer events
    prisma.event.findMany({
      where: {
        organizerId,
      },

      select: {
        id: true,
        title: true,
        venue: true,
        status: true,
        startDateTime: true,
        capacity: true,
      },

      orderBy: {
        createdAt: "desc",
      },

      take: 5,
    }),
  ]);

  return {
    organizationName: organizer.organizationName,
    totalEvents,
    publishedEvents,
    confirmedBookings,
    bookedSeats: bookedSeats._sum.quantity ?? 0,
    checkedInTickets,
    recentEvents,
  };
};
