import { prisma } from "@/lib/db/prisma";

import { requireAuthenticatedUser } from "@/features/auth/security/authorization";

export const getUserDashboard = async () => {
  const sessionUser = await requireAuthenticatedUser();

  const userId = Number(sessionUser.id);

  if (!Number.isInteger(userId) || userId <= 0) {
    throw new Error("Invalid authenticated user.");
  }

  const [totalBookings, confirmedBookings, activeTickets, upcomingBookings] =
    await Promise.all([
      prisma.booking.count({
        where: {
          userId,
        },
      }),

      prisma.booking.count({
        where: {
          userId,
          status: "CONFIRMED",
        },
      }),

      prisma.ticket.count({
        where: {
          status: "ACTIVE",
          booking: {
            userId,
            status: "CONFIRMED",
          },
        },
      }),

      prisma.booking.findMany({
        where: {
          userId,
          status: "CONFIRMED",
          event: {
            status: "PUBLISHED",
            startDateTime: {
              gt: new Date(),
            },
          },
        },

        select: {
          id: true,
          quantity: true,

          event: {
            select: {
              id: true,
              title: true,
              venue: true,
              startDateTime: true,
            },
          },
        },

        orderBy: {
          event: {
            startDateTime: "asc",
          },
        },

        take: 5,
      }),
    ]);

  return {
    name: sessionUser.name ?? "User",
    totalBookings,
    confirmedBookings,
    activeTickets,
    upcomingBookings,
  };
};
