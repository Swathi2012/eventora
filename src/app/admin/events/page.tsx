import { redirect } from "next/navigation";
import { connection } from "next/server";

import AdminCancelEventForm from "@/features/events/components/admin-cancel-event-form";
import { getAllEvents } from "@/features/events/services/get-all-events.service";

export const instant = false;

const AdminEventsPage = async () => {
  await connection();

  let events;

  try {
    events = await getAllEvents();
  } catch (error) {
    if (
      error instanceof Error &&
      (error.message === "Forbidden" || error.message === "Unauthenticated")
    ) {
      redirect("/access-denied");
    }

    throw error;
  }

  return (
    <main className="mx-auto max-w-7xl px-6 py-12">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Event Management</h1>

        <p className="mt-2 text-gray-600">
          View and manage all Eventora events.
        </p>
      </div>

      {events.length === 0 ? (
        <div className="rounded-xl border border-gray-200 bg-white p-8 text-center shadow-sm">
          <h2 className="text-xl font-semibold text-gray-900">
            No events found
          </h2>

          <p className="mt-2 text-gray-600">
            Eventora does not have any events yet.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50">
                <th className="px-4 py-3">Event</th>
                <th className="px-4 py-3">Organizer</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Start</th>
                <th className="px-4 py-3">Capacity</th>
                <th className="px-4 py-3">Actions</th>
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

                const canCancel =
                  event.status === "DRAFT" || event.status === "PUBLISHED";

                return (
                  <tr key={event.id} className="border-b border-gray-100">
                    <td className="px-4 py-4">
                      <div className="font-medium text-gray-900">
                        {event.title}
                      </div>

                      <div className="mt-1 text-sm text-gray-500">
                        {event.venue}
                      </div>
                    </td>

                    <td className="px-4 py-4">
                      <div className="font-medium text-gray-900">
                        {event.organizer.organizationName}
                      </div>

                      <div className="mt-1 text-sm text-gray-500">
                        {event.organizer.user.email}
                      </div>
                    </td>

                    <td className="px-4 py-4">{event.category.name}</td>

                    <td className="px-4 py-4">
                      <span className={getStatusClassName(event.status)}>
                        {event.status}
                      </span>
                    </td>

                    <td className="px-4 py-4">{startDate}</td>

                    <td className="px-4 py-4">{event.capacity}</td>

                    <td className="px-4 py-4">
                      {canCancel ? (
                        <AdminCancelEventForm eventId={event.id} />
                      ) : (
                        <span className="text-sm text-gray-400">Read only</span>
                      )}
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

export default AdminEventsPage;
