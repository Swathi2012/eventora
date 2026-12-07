"use client";

import { useActionState } from "react";

import {
  adminCancelEventAction,
  type AdminCancelEventActionState,
} from "@/features/events/actions/admin-cancel-event.action";

type AdminCancelEventFormProps = {
  eventId: number;
};

const initialState: AdminCancelEventActionState = {
  success: false,
  message: "",
};

const AdminCancelEventForm = ({ eventId }: AdminCancelEventFormProps) => {
  const [state, formAction, isPending] = useActionState(
    adminCancelEventAction,
    initialState,
  );

  return (
    <div className="space-y-2">
      <form action={formAction}>
        <input type="hidden" name="eventId" value={eventId} />

        <button
          type="submit"
          disabled={isPending}
          className="rounded-md border border-red-300 px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending ? "Cancelling..." : "Cancel Event"}
        </button>
      </form>

      {state.message && (
        <p
          role="status"
          className={
            state.success
              ? "text-xs font-medium text-green-600"
              : "text-xs font-medium text-red-600"
          }
        >
          {state.message}
        </p>
      )}
    </div>
  );
};

export default AdminCancelEventForm;
