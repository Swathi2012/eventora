"use server";

import { revalidatePath } from "next/cache";
import { ZodError } from "zod";

import { createBooking } from "@/features/bookings/services/create-booking.service";
import { requireAuthenticatedUser } from "@/features/auth/security/authorization";
import { checkRateLimit } from "@/lib/security/rate-limit";

export type CreateBookingActionState = {
  success: boolean;
  message: string;
};

export const createBookingAction = async (
  _previousState: CreateBookingActionState,
  formData: FormData,
): Promise<CreateBookingActionState> => {
  try {
    // 1. Authenticate the user.
    const sessionUser = await requireAuthenticatedUser();

    const userId = Number(sessionUser.id);

    if (!Number.isInteger(userId) || userId <= 0) {
      throw new Error("Invalid authenticated user.");
    }

    // 2. Apply Redis rate limiting.
    // Maximum 10 booking attempts per minute per user.
    await checkRateLimit("booking", String(userId));

    // 3. Collect browser input.
    const input = {
      eventId: formData.get("eventId"),
      quantity: formData.get("quantity"),
    };

    // 4. Existing transaction-safe booking service.
    const result = await createBooking(input);

    // 5. Refresh affected pages.
    revalidatePath(`/events/${result.booking.eventId}`);
    revalidatePath("/my-bookings");

    return {
      success: true,
      message: `Booking confirmed. ${result.ticketCount} ticket${
        result.ticketCount === 1 ? "" : "s"
      } created successfully.`,
    };
  } catch (error) {
    if (error instanceof ZodError) {
      return {
        success: false,
        message:
          error.issues[0]?.message ??
          "Please check your booking information.",
      };
    }

    if (error instanceof Error) {
      const safeMessages = [
        "Unauthenticated",
        "Invalid authenticated user.",
        "Too many requests. Please try again later.",
        "Event not found.",
        "This event is not available for booking.",
        "You already have a booking for this event.",
        "This event is sold out.",
      ];

      if (safeMessages.includes(error.message)) {
        return {
          success: false,
          message:
            error.message === "Unauthenticated"
              ? "Please log in to book this event."
              : error.message,
        };
      }

      if (error.message.startsWith("Only ")) {
        return {
          success: false,
          message: error.message,
        };
      }
    }

    console.error("Failed to create booking:", error);

    return {
      success: false,
      message:
        "Unable to complete your booking. Please try again.",
    };
  }
};
