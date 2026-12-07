import { prisma } from "@/lib/db/prisma";

import { requireRole } from "@/features/auth/security/authorization";

export const getAdminDashboard = async () => {
  // Only ADMIN can access global statistics.
  await requireRole(["ADMIN"]);

  const [
    totalUsers,
    totalOrganizers,
    totalEvents,
    publishedEvents,
    totalBookings,
    confirmedBookings,
    totalTickets,
    checkedInTickets,
  ] = await Promise.all([
    prisma.user.count(),

    prisma.organizer.count(),

    prisma.event.count(),

    prisma.event.count({
      where: {
        status: "PUBLISHED",
      },
    }),

    prisma.booking.count(),

    prisma.booking.count({
      where: {
        status: "CONFIRMED",
      },
    }),

    prisma.ticket.count(),

    prisma.ticket.count({
      where: {
        status: "USED",
      },
    }),
  ]);

  return {
    totalUsers,
    totalOrganizers,
    totalEvents,
    publishedEvents,
    totalBookings,
    confirmedBookings,
    totalTickets,
    checkedInTickets,
  };
};
