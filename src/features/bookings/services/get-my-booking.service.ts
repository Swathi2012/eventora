import { prisma } from "@/lib/db/prisma";

import { requireAuthenticatedUser } from "@/features/auth/security/authorization";

export const getMyBooking = async (bookingId: number) => {
  if (!Number.isInteger(bookingId) || bookingId <= 0) {
    throw new Error("Invalid booking.");
  }

  const sessionUser = await requireAuthenticatedUser();

  const userId = Number(sessionUser.id);

  if (!Number.isInteger(userId) || userId <= 0) {
    throw new Error("Invalid authenticated user.");
  }

  const booking = await prisma.booking.findFirst({
    where: {
      id: bookingId,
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
          description: true,
          venue: true,
          startDateTime: true,
          endDateTime: true,

          category: {
            select: {
              name: true,
            },
          },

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
          ticketCode: true,
          status: true,
          issuedAt: true,
        },

        orderBy: {
          id: "asc",
        },
      },
    },
  });

  if (!booking) {
    throw new Error("Booking not found or access denied.");
  }

  return booking;
};
