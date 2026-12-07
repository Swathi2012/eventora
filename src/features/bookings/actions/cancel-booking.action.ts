"use server";

import { revalidatePath } from "next/cache";

import { cancelBooking } from "@/features/bookings/services/cancel-booking.service";

export type CancelBookingActionState = {
  success: boolean;
  message: string;
};

export const cancelBookingAction = async (
  _previousState: CancelBookingActionState,
  formData: FormData,
): Promise<CancelBookingActionState> => {
  try {
    const bookingId = Number(formData.get("bookingId"));

    const booking = await cancelBooking(bookingId);

    revalidatePath("/my-bookings");
    revalidatePath(`/my-bookings/${booking.id}`);
    revalidatePath(`/events/${booking.eventId}`);
    revalidatePath("/events");

    return {
      success: true,
      message: "Booking cancelled successfully.",
    };
  } catch (error) {
    if (error instanceof Error) {
      const safeMessages = [
        "Invalid booking.",
        "Invalid authenticated user.",
        "Booking not found or access denied.",
        "Only confirmed bookings can be cancelled.",
      ];

      if (safeMessages.includes(error.message)) {
        return {
          success: false,
          message: error.message,
        };
      }
    }

    console.error("Failed to cancel booking:", error);

    return {
      success: false,
      message: "Unable to cancel your booking. Please try again.",
    };
  }
};
