import { connection } from "next/server";
import { redirect } from "next/navigation";

import { getAllBookings } from "@/features/bookings/services/get-all-bookings.service";

export const instant = false;

const AdminBookingsPage = async () => {
  await connection();

  let bookings;

  try {
    bookings = await getAllBookings();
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
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Booking Management</h1>

        <p className="mt-2 text-gray-600">View bookings across Eventora.</p>
      </div>

      {bookings.length === 0 ? (
        <div className="rounded-xl border border-gray-200 bg-white p-8 text-center shadow-sm">
          <h2 className="text-xl font-semibold text-gray-900">
            No bookings found
          </h2>

          <p className="mt-2 text-gray-600">
            Eventora does not have any bookings yet.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50">
                <th className="px-4 py-3">User</th>

                <th className="px-4 py-3">Event</th>

                <th className="px-4 py-3">Organizer</th>

                <th className="px-4 py-3">Quantity</th>

                <th className="px-4 py-3">Status</th>

                <th className="px-4 py-3">Tickets</th>

                <th className="px-4 py-3">Booked On</th>
              </tr>
            </thead>

            <tbody>
              {bookings.map((booking) => {
                const bookedOn = new Intl.DateTimeFormat("en-IN", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                }).format(booking.bookedAt);

                const activeTickets = booking.ticket.filter(
                  (ticket) => ticket.status === "ACTIVE",
                ).length;

                return (
                  <tr key={booking.id} className="border-b border-gray-100">
                    {/* User */}
                    <td className="px-4 py-4">
                      <div className="font-medium text-gray-900">
                        {booking.user.name}
                      </div>

                      <div className="mt-1 text-sm text-gray-500">
                        {booking.user.email}
                      </div>
                    </td>

                    {/* Event */}
                    <td className="px-4 py-4">
                      <div className="font-medium text-gray-900">
                        {booking.event.title}
                      </div>

                      <div className="mt-1 text-sm text-gray-500">
                        {booking.event.venue}
                      </div>
                    </td>

                    {/* Organizer */}
                    <td className="px-4 py-4">
                      {booking.event.organizer.organizationName}
                    </td>

                    {/* Quantity */}
                    <td className="px-4 py-4">{booking.quantity}</td>

                    {/* Booking status */}
                    <td className="px-4 py-4">
                      <span
                        className={
                          booking.status === "CONFIRMED"
                            ? "rounded-full bg-green-100 px-3 py-1 text-sm font-medium text-green-700"
                            : "rounded-full bg-red-100 px-3 py-1 text-sm font-medium text-red-700"
                        }
                      >
                        {booking.status}
                      </span>
                    </td>

                    {/* Tickets */}
                    <td className="px-4 py-4">
                      {activeTickets} active / {booking.ticket.length} total
                    </td>

                    {/* Date */}
                    <td className="px-4 py-4">{bookedOn}</td>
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

export default AdminBookingsPage;
