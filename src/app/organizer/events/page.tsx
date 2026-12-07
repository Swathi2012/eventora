import Link from "next/link";
import { connection } from "next/server";
import { redirect } from "next/navigation";

import EventStatusActions from "@/features/events/components/event-status-actions";
import { getMyEvents } from "@/features/events/services/get-my-events.service";

export const instant = false;

const OrganizerEventsPage = async () => {
  await connection();

  let events;

  try {
    events = await getMyEvents();
  } catch (error) {
    if (
      error instanceof Error &&
      (error.message === "Forbidden" || error.message === "Unauthenticated")
    ) {
      redirect("/access-denied");
    }

    if (
      error instanceof Error &&
      error.message === "Organizer profile not found."
    ) {
      return (
        <main className="mx-auto max-w-5xl px-6 py-12">
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-8">
            <h1 className="text-2xl font-bold text-gray-900">
              Organizer Profile Required
            </h1>

            <p className="mt-3 text-gray-700">
              An organizer profile is required to manage events.
            </p>
          </div>
        </main>
      );
    }

    throw error;
  }

  return (
    <main className="mx-auto max-w-7xl px-6 py-12">
      {/* Header */}
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">My Events</h1>

          <p className="mt-2 text-gray-600">
            Create and manage your Eventora events.
          </p>
        </div>

        <Link
          href="/organizer/events/new"
          className="rounded-md bg-gray-900 px-4 py-2 font-medium text-white hover:bg-gray-800"
        >
          Create Event
        </Link>
      </div>

      {/* Empty state */}
      {events.length === 0 ? (
        <div className="rounded-xl border border-gray-200 bg-white p-8 text-center shadow-sm">
          <h2 className="text-xl font-semibold text-gray-900">No events yet</h2>

          <p className="mt-2 text-gray-600">
            Create your first Eventora event.
          </p>

          <Link
            href="/organizer/events/new"
            className="mt-6 inline-block rounded-md bg-gray-900 px-4 py-2 font-medium text-white hover:bg-gray-800"
          >
            Create Event
          </Link>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50">
                <th className="px-4 py-3">Event</th>

                <th className="px-4 py-3">Category</th>

                <th className="px-4 py-3">Status</th>

                <th className="px-4 py-3">Start</th>

                <th className="px-4 py-3">Capacity</th>

                <th className="px-4 py-3">Edit</th>

                <th className="px-4 py-3">Status Actions</th>
              </tr>
            </thead>

            <tbody>
              {events.map((event) => {
                const startDate = new Intl.DateTimeFormat("en-IN", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                }).format(event.startDateTime);

                const terminalStatus =
                  event.status === "COMPLETED" || event.status === "CANCELLED";

                return (
                  <tr key={event.id} className="border-b border-gray-100">
                    {/* Event */}
                    <td className="px-4 py-4">
                      <div className="font-medium text-gray-900">
                        {event.title}
                      </div>

                      <div className="mt-1 text-sm text-gray-500">
                        {event.venue}
                      </div>
                    </td>

                    {/* Category */}
                    <td className="px-4 py-4">{event.category.name}</td>

                    {/* Current Status */}
                    <td className="px-4 py-4">
                      <span className={getStatusClassName(event.status)}>
                        {event.status}
                      </span>
                    </td>

                    {/* Start */}
                    <td className="px-4 py-4">{startDate}</td>

                    {/* Capacity */}
                    <td className="px-4 py-4">{event.capacity}</td>

                    {/* Edit */}
                    <td className="px-4 py-4">
                      {!terminalStatus ? (
                        <Link
                          href={`/organizer/events/${event.id}/edit`}
                          className="font-medium text-blue-600 hover:text-blue-800"
                        >
                          Edit
                        </Link>
                      ) : (
                        <span className="text-sm text-gray-400">Read only</span>
                      )}
                    </td>

                    {/* Lifecycle actions */}
                    <td className="px-4 py-4">
                      <EventStatusActions
                        eventId={event.id}
                        currentStatus={event.status}
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
};

const getStatusClassName = (
  status: "DRAFT" | "PUBLISHED" | "COMPLETED" | "CANCELLED",
) => {
  switch (status) {
    case "PUBLISHED":
      return "rounded-full bg-green-100 px-3 py-1 text-sm font-medium text-green-700";

    case "COMPLETED":
      return "rounded-full bg-blue-100 px-3 py-1 text-sm font-medium text-blue-700";

    case "CANCELLED":
      return "rounded-full bg-red-100 px-3 py-1 text-sm font-medium text-red-700";

    default:
      return "rounded-full bg-gray-100 px-3 py-1 text-sm font-medium text-gray-700";
  }
};

export default OrganizerEventsPage;
