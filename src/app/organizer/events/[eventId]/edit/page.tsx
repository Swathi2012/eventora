import Link from "next/link";
import { connection } from "next/server";
import { redirect } from "next/navigation";

import EditEventForm from "@/features/events/components/edit-event-form";
import { getCategories } from "@/features/events/services/get-categories.service";
import { getOwnedEvent } from "@/features/events/services/get-owned-event.service";

export const instant = false;

type EditEventPageProps = {
  params: Promise<{
    eventId: string;
  }>;
};

const formatDateTimeForInput = (date: Date) => {
  const year = date.getFullYear();

  const month = String(date.getMonth() + 1).padStart(2, "0");

  const day = String(date.getDate()).padStart(2, "0");

  const hours = String(date.getHours()).padStart(2, "0");

  const minutes = String(date.getMinutes()).padStart(2, "0");

  return `${year}-${month}-${day}T${hours}:${minutes}`;
};

const EditEventPage = async ({ params }: EditEventPageProps) => {
  // Authentication and database queries must happen
  // at request time.
  await connection();

  const { eventId } = await params;

  const parsedEventId = Number(eventId);

  // Reject invalid event IDs.
  if (!Number.isInteger(parsedEventId) || parsedEventId <= 0) {
    redirect("/organizer/events");
  }

  let event;

  try {
    // This also verifies organizer ownership.
    event = await getOwnedEvent(parsedEventId);
  } catch (error) {
    if (
      error instanceof Error &&
      (error.message === "Forbidden" ||
        error.message === "Unauthenticated" ||
        error.message === "Event not found or access denied.")
    ) {
      redirect("/access-denied");
    }

    throw error;
  }

  // Terminal events cannot be edited.
  if (event.status === "COMPLETED" || event.status === "CANCELLED") {
    return (
      <main className="mx-auto max-w-3xl px-6 py-12">
        <div className="rounded-xl border border-gray-200 bg-white p-8 shadow-sm">
          <h1 className="text-3xl font-bold text-gray-900">
            Event is read-only
          </h1>

          <p className="mt-3 text-gray-600">
            Completed or cancelled events cannot be edited.
          </p>

          <Link
            href="/organizer/events"
            className="mt-6 inline-block rounded-md bg-gray-900 px-4 py-2 font-medium text-white hover:bg-gray-800"
          >
            Back to My Events
          </Link>
        </div>
      </main>
    );
  }

  const categories = await getCategories();

  return (
    <main className="mx-auto max-w-3xl px-6 py-12">
      <div className="rounded-xl border border-gray-200 bg-white p-8 shadow-sm">
        {/* Page Header */}
        <div className="mb-8">
          <div className="mb-4">
            <Link
              href="/organizer/events"
              className="text-sm font-medium text-gray-600 hover:text-gray-900"
            >
              ← Back to My Events
            </Link>
          </div>

          <h1 className="text-3xl font-bold text-gray-900">Edit Event</h1>

          <p className="mt-2 text-gray-600">
            Update your Eventora event information.
          </p>

          {/* Current Status */}
          <div className="mt-4">
            <span className={getStatusClassName(event.status)}>
              {event.status}
            </span>
          </div>
        </div>

        {/* Edit Form */}
        <EditEventForm
          event={{
            id: event.id,
            title: event.title,
            description: event.description,
            venue: event.venue,

            startDateTime: formatDateTimeForInput(event.startDateTime),

            endDateTime: formatDateTimeForInput(event.endDateTime),

            capacity: event.capacity,

            categoryId: event.categoryId,
          }}
          categories={categories.map((category) => ({
            id: category.id,
            name: category.name,
          }))}
        />
      </div>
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

export default EditEventPage;
