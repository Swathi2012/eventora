"use client";

import { useActionState } from "react";

import {
  cancelBookingAction,
  type CancelBookingActionState,
} from "@/features/bookings/actions/cancel-booking.action";

type CancelBookingFormProps = {
  bookingId: number;
};

const initialState: CancelBookingActionState = {
  success: false,
  message: "",
};

const CancelBookingForm = ({ bookingId }: CancelBookingFormProps) => {
  const [state, formAction, isPending] = useActionState(
    cancelBookingAction,
    initialState,
  );

  return (
    <div className="space-y-3">
      <form action={formAction}>
        <input type="hidden" name="bookingId" value={bookingId} />

        <button
          type="submit"
          disabled={isPending}
          className="rounded-md border border-red-300 px-4 py-2 font-medium text-red-700 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending ? "Cancelling..." : "Cancel Booking"}
        </button>
      </form>

      {state.message && (
        <p
          role="status"
          className={
            state.success
              ? "text-sm font-medium text-green-600"
              : "text-sm font-medium text-red-600"
          }
        >
          {state.message}
        </p>
      )}
    </div>
  );
};

export default CancelBookingForm;
