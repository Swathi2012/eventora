import { prisma } from "@/lib/db/prisma";

import { requireAuthenticatedUser } from "@/features/auth/security/authorization";

export const getMyBookings = async () => {
  const sessionUser = await requireAuthenticatedUser();

  const userId = Number(sessionUser.id);

  if (!Number.isInteger(userId) || userId <= 0) {
    throw new Error("Invalid authenticated user.");
  }

  const bookings = await prisma.booking.findMany({
    where: {
      userId,
    },

    select: {
      id: true,
      quantity: true,
      status: true,
      bookedAt: true,
      createdAt: true,

      event: {
        select: {
          id: true,
          title: true,
          venue: true,
          startDateTime: true,
          endDateTime: true,

          category: {
            select: {
              name: true,
            },
          },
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

  return bookings;
};
