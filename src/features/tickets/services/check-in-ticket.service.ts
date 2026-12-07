import { prisma } from "@/lib/db/prisma";

import { validateTicketSchema } from "@/features/tickets/schemas/validate-ticket.schema";
import { getTicketForCheckIn } from "@/features/tickets/services/get-ticket-for-check-in.service";

export const checkInTicket = async (input: unknown) => {
  const validatedInput = validateTicketSchema.parse(input);

  // Also verifies event ownership.
  const ticket = await getTicketForCheckIn(
    validatedInput.eventId,
    validatedInput.ticketCode,
  );

  if (ticket.booking.status !== "CONFIRMED") {
    throw new Error("This booking has been cancelled.");
  }

  if (ticket.status === "CANCELLED") {
    throw new Error("Cancelled tickets cannot be used.");
  }

  if (ticket.status === "USED") {
    throw new Error("Ticket has already been used.");
  }

  if (ticket.status !== "ACTIVE") {
    throw new Error("This ticket is not valid for check-in.");
  }

  /*
   * Atomic status transition.
   *
   * The update succeeds only when the database still says ACTIVE.
   * If another request used the ticket between our lookup and this
   * update, count will be 0.
   */
  const result = await prisma.ticket.updateMany({
    where: {
      id: ticket.id,
      status: "ACTIVE",
    },

    data: {
      status: "USED",
    },
  });

  if (result.count !== 1) {
    throw new Error("Ticket has already been used.");
  }

  /*
   * Fetch the successfully checked-in ticket for the response.
   */
  const updatedTicket = await prisma.ticket.findUnique({
    where: {
      id: ticket.id,
    },

    select: {
      id: true,
      ticketCode: true,
      status: true,
      issuedAt: true,

      booking: {
        select: {
          id: true,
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
            },
          },
        },
      },
    },
  });

  if (!updatedTicket) {
    throw new Error("Unable to retrieve checked-in ticket.");
  }

  return updatedTicket;
};
