import { prisma } from "@/lib/db/prisma";

import { requireRole } from "@/features/auth/security/authorization";

export const getAllBookings = async () => {
  // Database-backed ADMIN authorization.
  await requireRole(["ADMIN"]);

  return prisma.booking.findMany({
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

      event: {
        select: {
          id: true,
          title: true,
          status: true,
          venue: true,

          organizer: {
            select: {
              organizationName: true,
            },
          },
        },
      },

      ticket: {
        select: {
          id: true,
          status: true,
        },
      },
    },

    orderBy: {
      bookedAt: "desc",
    },
  });
};
