import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";

import CheckInTicketForm from "@/features/tickets/components/check-in-ticket-form";
import { getOwnedEvent } from "@/features/events/services/get-owned-event.service";
import { getCheckInStats } from "@/features/tickets/services/get-check-in-stats.service";

export const instant = false;

type CheckInPageProps = {
  params: Promise<{
    eventId: string;
  }>;
};

const CheckInPage = async ({ params }: CheckInPageProps) => {
  await connection();

  const { eventId } = await params;

  const parsedEventId = Number(eventId);

  if (!Number.isInteger(parsedEventId) || parsedEventId <= 0) {
    redirect("/organizer/events");
  }

  let event;
  let stats;

  try {
    event = await getOwnedEvent(parsedEventId);

    stats = await getCheckInStats(parsedEventId);
  } catch (error) {
    if (
      error instanceof Error &&
      (error.message === "Forbidden" ||
        error.message === "Unauthenticated" ||
        error.message === "Event not found or access denied." ||
        error.message === "Invalid event.")
    ) {
      redirect("/access-denied");
    }

    throw error;
  }

  return (
    <main className="mx-auto max-w-6xl px-6 py-12">
      {/* Navigation */}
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
        <h1 className="text-3xl font-bold text-gray-900">Event Check-in</h1>

        <p className="mt-2 text-gray-600">{event.title}</p>

        <div className="mt-4 flex flex-wrap gap-3">
          <span className="rounded-full bg-gray-100 px-3 py-1 text-sm font-medium text-gray-700">
            {event.status}
          </span>

          <span className="rounded-full bg-blue-50 px-3 py-1 text-sm font-medium text-blue-700">
            {event.venue}
          </span>
        </div>
      </div>

      {/* Check-in statistics */}
      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard label="Event Capacity" value={stats.event.capacity} />

        <StatCard label="Confirmed Seats" value={stats.confirmedSeats} />

        <StatCard label="Remaining Capacity" value={stats.remainingCapacity} />

        <StatCard label="Active Tickets" value={stats.activeTickets} />

        <StatCard label="Checked In" value={stats.usedTickets} />

        <StatCard label="Cancelled Tickets" value={stats.cancelledTickets} />
      </div>

      {/* Validation form */}
      <CheckInTicketForm eventId={event.id} />

      {/* Useful links */}
      <div className="mt-8 flex flex-wrap gap-4">
        <Link
          href={`/organizer/events/${event.id}/bookings`}
          className="font-medium text-blue-600 hover:text-blue-800"
        >
          View Event Bookings
        </Link>

        {event.status !== "COMPLETED" && event.status !== "CANCELLED" && (
          <Link
            href={`/organizer/events/${event.id}/edit`}
            className="font-medium text-blue-600 hover:text-blue-800"
          >
            Edit Event
          </Link>
        )}
      </div>
    </main>
  );
};

type StatCardProps = {
  label: string;
  value: number;
};

const StatCard = ({ label, value }: StatCardProps) => {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <p className="text-sm font-medium text-gray-500">{label}</p>

      <p className="mt-2 text-3xl font-bold text-gray-900">{value}</p>
    </div>
  );
};

export default CheckInPage;
