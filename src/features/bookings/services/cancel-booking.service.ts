import { prisma } from "@/lib/db/prisma";

import { requireAuthenticatedUser } from "@/features/auth/security/authorization";

export const cancelBooking = async (bookingId: number) => {
  if (!Number.isInteger(bookingId) || bookingId <= 0) {
    throw new Error("Invalid booking.");
  }

  const sessionUser = await requireAuthenticatedUser();

  const userId = Number(sessionUser.id);

  if (!Number.isInteger(userId) || userId <= 0) {
    throw new Error("Invalid authenticated user.");
  }

  return prisma.$transaction(async (transaction) => {
    /*
     * Ownership is checked in the database query.
     * A user cannot cancel another user's booking.
     */
    const booking = await transaction.booking.findFirst({
      where: {
        id: bookingId,
        userId,
      },

      select: {
        id: true,
        eventId: true,
        quantity: true,
        status: true,
      },
    });

    if (!booking) {
      throw new Error("Booking not found or access denied.");
    }

    if (booking.status !== "CONFIRMED") {
      throw new Error("Only confirmed bookings can be cancelled.");
    }

    /*
     * Cancel the booking.
     */
    const cancelledBooking = await transaction.booking.update({
      where: {
        id: booking.id,
      },

      data: {
        status: "CANCELLED",
      },

      select: {
        id: true,
        eventId: true,
        quantity: true,
        status: true,
        updatedAt: true,
      },
    });

    /*
     * Cancel every active ticket belonging to
     * this booking.
     */
    await transaction.ticket.updateMany({
      where: {
        bookingId: booking.id,
        status: "ACTIVE",
      },

      data: {
        status: "CANCELLED",
      },
    });

    return cancelledBooking;
  });
};
