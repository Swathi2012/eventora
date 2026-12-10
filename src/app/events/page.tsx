import Link from "next/link";
import { connection } from "next/server";

import { getPublishedEvents } from "@/features/events/services/get-published-events.service";

export const instant = false;

const EventsPage = async () => {
  await connection();

  const events = await getPublishedEvents();

  return (
    <main className="mx-auto max-w-7xl px-6 py-12">
      <div className="mb-10">
        <h1 className="text-4xl font-bold text-gray-900">
          Explore Events
        </h1>

        <p className="mt-3 text-gray-600">
          Discover upcoming events and book your tickets.
        </p>
      </div>

      {events.length === 0 ? (
        <div className="rounded-2xl border border-gray-200 bg-white p-10 text-center shadow-sm">
          <h2 className="text-xl font-semibold text-gray-900">
            No events available
          </h2>

          <p className="mt-2 text-gray-600">
            There are no published events right now.
            Check back soon!
          </p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {events.map((event) => (
            <article
              key={event.id}
              className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition hover:shadow-lg"
            >
              <div className="bg-gradient-to-r from-violet-600 to-pink-500 p-6 text-white">
                <p className="text-sm font-medium">
                  {event.category.name}
                </p>

                <h2 className="mt-3 text-2xl font-bold">
                  {event.title}
                </h2>
              </div>

              <div className="space-y-4 p-6">
                <p className="line-clamp-3 text-gray-600">
                  {event.description}
                </p>

                <div className="space-y-2 text-sm text-gray-600">
                  <p>
                    <span className="font-semibold">
                      Venue:
                    </span>{" "}
                    {event.venue}
                  </p>

                  <p>
                    <span className="font-semibold">
                      Date:
                    </span>{" "}
                    {new Intl.DateTimeFormat("en-IN", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    }).format(event.startDateTime)}
                  </p>

                  <p>
                    <span className="font-semibold">
                      Organizer:
                    </span>{" "}
                    {event.organizer.organizationName}
                  </p>

                  <p>
                    <span className="font-semibold">
                      Capacity:
                    </span>{" "}
                    {event.capacity}
                  </p>
                </div>

                <Link
                  href={`/events/${event.id}`}
                  className="block rounded-xl bg-violet-600 px-5 py-3 text-center font-semibold text-white transition hover:bg-violet-700"
                >
                  View Event
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
};

export default EventsPage;
