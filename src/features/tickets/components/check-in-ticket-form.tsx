"use client";

import { useActionState } from "react";

import {
  checkInTicketAction,
  type CheckInTicketActionState,
} from "@/features/tickets/actions/check-in-ticket.action";

type CheckInTicketFormProps = {
  eventId: number;
};

const initialState: CheckInTicketActionState = {
  success: false,
  message: "",
};

const CheckInTicketForm = ({ eventId }: CheckInTicketFormProps) => {
  const [state, formAction, isPending] = useActionState(
    checkInTicketAction,
    initialState,
  );

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
      <h2 className="text-xl font-semibold text-gray-900">Validate Ticket</h2>

      <p className="mt-2 text-sm text-gray-600">
        Enter the attendee&apos;s Eventora ticket code.
      </p>

      <form action={formAction} className="mt-6 space-y-5">
        <input type="hidden" name="eventId" value={eventId} />

        <div>
          <label
            htmlFor="ticketCode"
            className="block text-sm font-medium text-gray-700"
          >
            Ticket Code
          </label>

          <input
            id="ticketCode"
            name="ticketCode"
            type="text"
            required
            maxLength={100}
            disabled={isPending}
            placeholder="EVT-XXXXXXXX"
            autoComplete="off"
            className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 font-mono text-gray-900 disabled:bg-gray-100"
          />
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="rounded-md bg-gray-900 px-5 py-2.5 font-medium text-white hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending ? "Checking..." : "Check In"}
        </button>
      </form>

      {state.message && (
        <div
          className={
            state.success
              ? "mt-6 rounded-lg border border-green-200 bg-green-50 p-4"
              : "mt-6 rounded-lg border border-red-200 bg-red-50 p-4"
          }
        >
          <p
            className={
              state.success
                ? "font-medium text-green-700"
                : "font-medium text-red-700"
            }
          >
            {state.message}
          </p>

          {state.success && state.attendeeName && (
            <div className="mt-3 space-y-1 text-sm text-green-800">
              <p>
                Attendee: <strong>{state.attendeeName}</strong>
              </p>

              {state.ticketCode && (
                <p>
                  Ticket: <span className="font-mono">{state.ticketCode}</span>
                </p>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default CheckInTicketForm;
