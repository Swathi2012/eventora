"use client";

import { useActionState } from "react";

import {
  createBookingAction,
  type CreateBookingActionState,
} from "@/features/bookings/actions/create-booking.action";

type BookEventFormProps = {
  eventId: number;
  remainingCapacity: number;
};

const initialState: CreateBookingActionState = {
  success: false,
  message: "",
};

const BookEventForm = ({ eventId, remainingCapacity }: BookEventFormProps) => {
  const [state, formAction, isPending] = useActionState(
    createBookingAction,
    initialState,
  );

  const soldOut = remainingCapacity <= 0;

  const maximumQuantity = Math.min(remainingCapacity, 10);

  return (
    <div className="rounded-xl border border-gray-200 bg-gray-50 p-6">
      <h2 className="text-xl font-semibold text-gray-900">Book this Event</h2>

      <p className="mt-2 text-sm text-gray-600">
        {soldOut
          ? "This event is currently sold out."
          : `${remainingCapacity} ${
              remainingCapacity === 1 ? "seat" : "seats"
            } remaining`}
      </p>

      {!soldOut && (
        <form action={formAction} className="mt-6 space-y-4">
          <input type="hidden" name="eventId" value={eventId} />

          <div>
            <label
              htmlFor="quantity"
              className="block text-sm font-medium text-gray-700"
            >
              Number of tickets
            </label>

            <select
              id="quantity"
              name="quantity"
              defaultValue="1"
              disabled={isPending}
              className="mt-1 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-gray-900 disabled:bg-gray-100"
            >
              {Array.from(
                { length: maximumQuantity },
                (_, index) => index + 1,
              ).map((quantity) => (
                <option key={quantity} value={quantity}>
                  {quantity}
                </option>
              ))}
            </select>
          </div>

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

          <button
            type="submit"
            disabled={isPending}
            className="rounded-md bg-gray-900 px-5 py-2.5 font-medium text-white hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isPending ? "Booking..." : "Book Event"}
          </button>
        </form>
      )}
    </div>
  );
};

export default BookEventForm;
