"use client";

import { useActionState } from "react";

import {
  changeEventStatusAction,
  type ChangeEventStatusActionState,
} from "@/features/events/actions/change-event-status.action";

type EventStatus = "DRAFT" | "PUBLISHED" | "COMPLETED" | "CANCELLED";

type EventStatusActionsProps = {
  eventId: number;
  currentStatus: EventStatus;
};

const initialState: ChangeEventStatusActionState = {
  success: false,
  message: "",
};

const EventStatusActions = ({
  eventId,
  currentStatus,
}: EventStatusActionsProps) => {
  const [state, formAction, isPending] = useActionState(
    changeEventStatusAction,
    initialState,
  );

  const availableStatuses: EventStatus[] =
    currentStatus === "DRAFT"
      ? ["PUBLISHED", "CANCELLED"]
      : currentStatus === "PUBLISHED"
        ? ["COMPLETED", "CANCELLED"]
        : [];

  if (availableStatuses.length === 0) {
    return <span className="text-sm text-gray-500">No actions</span>;
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        {availableStatuses.map((status) => (
          <form key={status} action={formAction}>
            <input type="hidden" name="eventId" value={eventId} />

            <input type="hidden" name="status" value={status} />

            <button
              type="submit"
              disabled={isPending}
              className={
                status === "CANCELLED"
                  ? "rounded-md border border-red-300 px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
                  : "rounded-md bg-gray-900 px-3 py-2 text-sm font-medium text-white hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-60"
              }
            >
              {isPending ? "Updating..." : getButtonLabel(status)}
            </button>
          </form>
        ))}
      </div>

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

const getButtonLabel = (status: EventStatus) => {
  switch (status) {
    case "PUBLISHED":
      return "Publish";

    case "COMPLETED":
      return "Complete";

    case "CANCELLED":
      return "Cancel";

    default:
      return status;
  }
};

export default EventStatusActions;
