import Link from "next/link";
import { connection } from "next/server";
import { redirect } from "next/navigation";

import { getEventBookings } from "@/features/bookings/services/get-event-bookings.service";

export const instant = false;

type EventBookingsPageProps = {
  params: Promise<{
    eventId: string;
  }>;
};

const EventBookingsPage = async ({
  params,
}: EventBookingsPageProps) => {
  await connection();

  const { eventId } = await params;

  const parsedEventId = Number(eventId);

  if (
    !Number.isInteger(parsedEventId) ||
    parsedEventId <= 0
  ) {
    redirect("/organizer/events");
  }

  let result;

  try {
    result = await getEventBookings(parsedEventId);
  } catch (error) {
    if (
      error instanceof Error &&
      (
        error.message === "Forbidden" ||
        error.message === "Unauthenticated" ||
        error.message ===
          "Event not found or access denied."
      )
    ) {
      redirect("/access-denied");
    }

    throw error;
  }

  const { event, bookings } = result;

  const confirmedBookings = bookings.filter(
    (booking) => booking.status === "CONFIRMED",
  );

  const confirmedSeats = confirmedBookings.reduce(
    (total, booking) => total + booking.quantity,
    0,
  );

  const remainingCapacity = Math.max(
    event.capacity - confirmedSeats,
    0,
  );

  return (
    <main className="mx-auto max-w-7xl px-6 py-12">
      <div className="mb-6">
        <Link
          href="/organizer/events"
          className="text-sm font-medium text-gray-600 hover:text-gray-900"
        >
          ← Back to My Events
        </Link>
      </div>

      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">
          Event Bookings
        </h1>

        <p className="mt-2 text-gray-600">
          {event.title}
        </p>
      </div>

      {/* Summary */}
      <div className="mb-8 grid gap-4 md:grid-cols-4">
        <SummaryCard
          label="Capacity"
          value={event.capacity}
        />

        <SummaryCard
          label="Confirmed Bookings"
          value={confirmedBookings.length}
        />

        <SummaryCard
          label="Booked Seats"
          value={confirmedSeats}
        />

        <SummaryCard
          label="Remaining Seats"
          value={remainingCapacity}
        />
      </div>

      {/* Bookings */}
      {bookings.length === 0 ? (
        <div className="rounded-xl border border-gray-200 bg-white p-8 text-center shadow-sm">
          <h2 className="text-xl font-semibold text-gray-900">
            No bookings yet
          </h2>

          <p className="mt-2 text-gray-600">
            No users have booked this event.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50">
                <th className="px-4 py-3">
                  User
                </th>

                <th className="px-4 py-3">
                  Quantity
                </th>

                <th className="px-4 py-3">
                  Booking Status
                </th>

                <th className="px-4 py-3">
                  Tickets
                </th>

                <th className="px-4 py-3">
                  Booked On
                </th>
              </tr>
            </thead>

            <tbody>
              {bookings.map((booking) => {
                const bookedOn =
                  new Intl.DateTimeFormat("en-IN", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  }).format(booking.bookedAt);

                const activeTickets =
                  booking.ticket.filter(
                    (ticket) =>
                      ticket.status === "ACTIVE",
                  ).length;

                return (
                  <tr
                    key={booking.id}
                    className="border-b border-gray-100"
                  >
                    <td className="px-4 py-4">
                      <div className="font-medium text-gray-900">
                        {booking.user.name}
                      </div>

                      <div className="mt-1 text-sm text-gray-500">
                        {booking.user.email}
                      </div>
                    </td>

                    <td className="px-4 py-4">
                      {booking.quantity}
                    </td>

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
                      {activeTickets} active /{" "}
                      {booking.ticket.length} total
                    </td>

                    <td className="px-4 py-4">
                      {bookedOn}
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

type SummaryCardProps = {
  label: string;
  value: number;
};

const SummaryCard = ({
  label,
  value,
}: SummaryCardProps) => {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <p className="text-sm font-medium text-gray-500">
        {label}
      </p>

      <p className="mt-2 text-2xl font-bold text-gray-900">
        {value}
      </p>
    </div>
  );
};

export default EventBookingsPage;