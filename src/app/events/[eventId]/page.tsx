import Link from "next/link";
import { connection } from "next/server";
import { notFound } from "next/navigation";

import BookEventForm from "@/features/bookings/components/book-event-form";
import { getEventAvailability } from "@/features/bookings/services/get-event-availability.service";
import { getPublishedEvent } from "@/features/events/services/get-published-event.service";

export const instant = false;

type EventDetailsPageProps = {
  params: Promise<{
    eventId: string;
  }>;
};

const EventDetailsPage = async ({ params }: EventDetailsPageProps) => {
  await connection();

  const { eventId } = await params;

  const parsedEventId = Number(eventId);

  if (!Number.isInteger(parsedEventId) || parsedEventId <= 0) {
    notFound();
  }

  let event;

  try {
    event = await getPublishedEvent(parsedEventId);
  } catch (error) {
    if (
      error instanceof Error &&
      (error.message === "Published event not found." ||
        error.message === "Invalid event.")
    ) {
      notFound();
    }

    throw error;
  }

  const availability = await getEventAvailability(event.id);

  const startDate = new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(event.startDateTime);

  const endDate = new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(event.endDateTime);

  return (
    <main className="mx-auto max-w-4xl px-6 py-12">
      <div className="mb-6">
        <Link
          href="/events"
          className="text-sm font-medium text-gray-600 hover:text-gray-900"
        >
          ← Back to Events
        </Link>
      </div>

      <article className="rounded-xl border border-gray-200 bg-white p-8 shadow-sm">
        {/* Category */}
        <span className="rounded-full bg-blue-50 px-3 py-1 text-sm font-medium text-blue-700">
          {event.category.name}
        </span>

        {/* Event title */}
        <h1 className="mt-5 text-4xl font-bold text-gray-900">{event.title}</h1>

        {/* Description */}
        <p className="mt-5 whitespace-pre-line leading-7 text-gray-700">
          {event.description}
        </p>

        {/* Event details */}
        <div className="mt-10 grid gap-6 border-t border-gray-200 pt-8 md:grid-cols-2">
          <EventDetail label="Starts" value={startDate} />

          <EventDetail label="Ends" value={endDate} />

          <EventDetail label="Venue" value={event.venue} />

          <EventDetail label="Capacity" value={String(event.capacity)} />

          <EventDetail
            label="Available Seats"
            value={String(availability.remainingCapacity)}
          />

          <EventDetail
            label="Organizer"
            value={event.organizer.organizationName}
          />
        </div>

        {/* Organizer bio */}
        {event.organizer.bio && (
          <div className="mt-10 border-t border-gray-200 pt-8">
            <h2 className="text-xl font-semibold text-gray-900">
              About the Organizer
            </h2>

            <p className="mt-3 leading-7 text-gray-600">
              {event.organizer.bio}
            </p>
          </div>
        )}

        {/* Booking */}
        <div className="mt-10 border-t border-gray-200 pt-8">
          <BookEventForm
            eventId={event.id}
            remainingCapacity={availability.remainingCapacity}
          />
        </div>
      </article>
    </main>
  );
};

type EventDetailProps = {
  label: string;
  value: string;
};

const EventDetail = ({ label, value }: EventDetailProps) => {
  return (
    <div>
      <p className="text-sm font-medium text-gray-500">{label}</p>

      <p className="mt-1 text-lg text-gray-900">{value}</p>
    </div>
  );
};

export default EventDetailsPage;
