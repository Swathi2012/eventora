import { randomUUID } from "node:crypto";

import { prisma } from "@/lib/db/prisma";

import { requireAuthenticatedUser } from "@/features/auth/security/authorization";
import { createBookingSchema } from "@/features/bookings/schemas/create-booking.schema";

type LockedEvent = {
  id: number;
  status: "DRAFT" | "PUBLISHED" | "COMPLETED" | "CANCELLED";
  capacity: number;
};

export const createBooking = async (input: unknown) => {
  // Validate the event ID and requested quantity.
  const validatedInput = createBookingSchema.parse(input);

  // Derive the user identity from the authenticated session.
  const sessionUser = await requireAuthenticatedUser();

  const userId = Number(sessionUser.id);

  if (!Number.isInteger(userId) || userId <= 0) {
    throw new Error("Invalid authenticated user.");
  }

  return prisma.$transaction(async (transaction) => {
    /*
     * Lock this event row until the transaction completes.
     * Concurrent booking attempts for the same event must wait.
     */
    const lockedEvents = await transaction.$queryRaw<LockedEvent[]>`
        SELECT
          id,
          status,
          capacity
        FROM event
        WHERE id = ${validatedInput.eventId}
        FOR UPDATE
      `;

    const event = lockedEvents[0];

    if (!event) {
      throw new Error("Event not found.");
    }

    if (event.status !== "PUBLISHED") {
      throw new Error("This event is not available for booking.");
    }

    /*
     * Eventora allows only one booking record per user
     * for each event.
     */
    const existingBooking = await transaction.booking.findUnique({
      where: {
        userId_eventId: {
          userId,
          eventId: event.id,
        },
      },
      select: {
        id: true,
        status: true,
      },
    });

    if (existingBooking) {
      throw new Error("You already have a booking for this event.");
    }

    /*
     * Count only confirmed bookings.
     * Cancelled bookings do not consume capacity.
     */
    const bookingTotals = await transaction.booking.aggregate({
      where: {
        eventId: event.id,
        status: "CONFIRMED",
      },
      _sum: {
        quantity: true,
      },
    });

    const confirmedQuantity = bookingTotals._sum.quantity ?? 0;

    const remainingCapacity = event.capacity - confirmedQuantity;

    if (remainingCapacity <= 0) {
      throw new Error("This event is sold out.");
    }

    if (validatedInput.quantity > remainingCapacity) {
      const ticketWord = remainingCapacity === 1 ? "ticket" : "tickets";

      throw new Error(`Only ${remainingCapacity} ${ticketWord} remaining.`);
    }

    /*
     * User ID and status are controlled by the server.
     */
    const booking = await transaction.booking.create({
      data: {
        userId,
        eventId: event.id,
        quantity: validatedInput.quantity,
        status: "CONFIRMED",
      },
      select: {
        id: true,
        userId: true,
        eventId: true,
        quantity: true,
        status: true,
        bookedAt: true,
        createdAt: true,
      },
    });

    /*
     * Create one ACTIVE ticket for each reserved seat.
     * Ticket codes are generated only on the server.
     */
    const tickets = Array.from(
      {
        length: validatedInput.quantity,
      },
      () => ({
        bookingId: booking.id,
        ticketCode: `EVT-${randomUUID().toUpperCase()}`,
        status: "ACTIVE" as const,
      }),
    );

    await transaction.ticket.createMany({
      data: tickets,
    });

    return {
      booking,
      ticketCount: tickets.length,
      remainingCapacity: remainingCapacity - validatedInput.quantity,
    };
  });
};
