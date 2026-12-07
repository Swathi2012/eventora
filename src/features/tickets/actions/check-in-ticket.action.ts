"use server";

import { revalidatePath } from "next/cache";
import { ZodError } from "zod";

import { requireAuthenticatedUser } from "@/features/auth/security/authorization";
import { checkInTicket } from "@/features/tickets/services/check-in-ticket.service";
import { checkRateLimit } from "@/lib/security/rate-limit";

export type CheckInTicketActionState = {
  success: boolean;
  message: string;
  attendeeName?: string;
  ticketCode?: string;
};

export const checkInTicketAction = async (
  _previousState: CheckInTicketActionState,
  formData: FormData,
): Promise<CheckInTicketActionState> => {
  try {
    // 1. Authenticate the user.
    const sessionUser = await requireAuthenticatedUser();

    const userId = Number(sessionUser.id);

    if (!Number.isInteger(userId) || userId <= 0) {
      throw new Error("Invalid authenticated user.");
    }

    // 2. Apply Redis rate limiting.
    // Maximum 20 check-in attempts per minute per user.
    await checkRateLimit("checkIn", String(userId));

    // 3. Collect untrusted browser input.
    const input = {
      eventId: formData.get("eventId"),
      ticketCode: formData.get("ticketCode"),
    };

    // 4. Existing check-in service handles:
    // - Organizer ownership
    // - Ticket belongs to event
    // - Booking is CONFIRMED
    // - Ticket is ACTIVE
    // - Atomic ACTIVE to USED transition
    const ticket = await checkInTicket(input);

    // 5. Refresh check-in dashboard.
    revalidatePath(`/organizer/events/${ticket.booking.event.id}/check-in`);

    return {
      success: true,
      message: "Check-in successful.",
      attendeeName: ticket.booking.user.name,
      ticketCode: ticket.ticketCode,
    };
  } catch (error) {
    if (error instanceof ZodError) {
      return {
        success: false,
        message:
          error.issues[0]?.message ?? "Please check the ticket information.",
      };
    }

    if (error instanceof Error) {
      const safeMessages = [
        "Unauthenticated",
        "Invalid authenticated user.",
        "Too many requests. Please try again later.",
        "Ticket not found for this event.",
        "This booking has been cancelled.",
        "Cancelled tickets cannot be used.",
        "Ticket has already been used.",
        "This ticket is not valid for check-in.",
        "Event not found or access denied.",
        "Invalid event.",
        "Ticket code is required.",
      ];

      if (safeMessages.includes(error.message)) {
        return {
          success: false,
          message:
            error.message === "Unauthenticated"
              ? "Please log in to check in tickets."
              : error.message,
        };
      }
    }

    // Do not log raw ticket codes or credentials.
    console.error("Ticket check-in failed.");

    return {
      success: false,
      message: "Unable to validate this ticket. Please try again.",
    };
  }
};
