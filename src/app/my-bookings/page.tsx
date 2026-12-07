import Link from "next/link";
import { connection } from "next/server";
import { redirect } from "next/navigation";

import { getMyBookings } from "@/features/bookings/services/get-my-bookings.service";

export const instant = false;

const MyBookingsPage = async () => {
  await connection();

  let bookings;

  try {
    bookings = await getMyBookings();
  } catch (error) {
    if (error instanceof Error && error.message === "Unauthenticated") {
      redirect("/login");
    }

    throw error;
  }

  return (
    <main className="mx-auto max-w-6xl px-6 py-12">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">My Bookings</h1>

        <p className="mt-2 text-gray-600">
          View your Eventora bookings and tickets.
        </p>
      </div>

      {bookings.length === 0 ? (
        <div className="rounded-xl border border-gray-200 bg-white p-8 text-center shadow-sm">
          <h2 className="text-xl font-semibold text-gray-900">
            No bookings yet
          </h2>

          <p className="mt-2 text-gray-600">
            Discover an event and make your first booking.
          </p>

          <Link
            href="/events"
            className="mt-6 inline-block rounded-md bg-gray-900 px-4 py-2 font-medium text-white hover:bg-gray-800"
          >
            Browse Events
          </Link>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50">
                <th className="px-4 py-3">Event</th>

                <th className="px-4 py-3">Date</th>

                <th className="px-4 py-3">Tickets</th>

                <th className="px-4 py-3">Status</th>

                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>

            <tbody>
              {bookings.map((booking) => {
                const eventDate = new Intl.DateTimeFormat("en-IN", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                }).format(booking.event.startDateTime);

                return (
                  <tr key={booking.id} className="border-b border-gray-100">
                    <td className="px-4 py-4">
                      <div className="font-medium text-gray-900">
                        {booking.event.title}
                      </div>

                      <div className="mt-1 text-sm text-gray-500">
                        {booking.event.venue}
                      </div>

                      <div className="mt-1 text-xs text-gray-500">
                        {booking.event.category.name}
                      </div>
                    </td>

                    <td className="px-4 py-4">{eventDate}</td>

                    <td className="px-4 py-4">{booking.quantity}</td>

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

                    <td className="px-4 py-4">
                      <Link
                        href={`/my-bookings/${booking.id}`}
                        className="font-medium text-blue-600 hover:text-blue-800"
                      >
                        View Details
                      </Link>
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

export default MyBookingsPage;
