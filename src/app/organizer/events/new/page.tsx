import { redirect } from "next/navigation";
import { connection } from "next/server";

import CreateEventForm from "@/features/events/components/create-event-form";
import { getCategories } from "@/features/events/services/get-categories.service";
import { getCurrentOrganizer } from "@/features/events/services/get-current-organizer.service";

export const instant = false;

const NewEventPage = async () => {
  // This page depends on authentication and database data.
  // Force the work below to happen at request time.
  await connection();

  try {
    // Verify ORGANIZER / ADMIN access and organizer profile.
    await getCurrentOrganizer();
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
        <main className="mx-auto max-w-3xl px-6 py-12">
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-8">
            <h1 className="text-2xl font-bold text-gray-900">
              Organizer Profile Required
            </h1>

            <p className="mt-3 text-gray-700">
              Your account has organizer access, but an organizer profile has
              not been created yet.
            </p>
          </div>
        </main>
      );
    }

    // Unknown/database errors should not be silently treated
    // as authorization failures.
    throw error;
  }

  const categories = await getCategories();

  return (
    <main className="mx-auto max-w-3xl px-6 py-12">
      <div className="rounded-xl border border-gray-200 bg-white p-8 shadow-sm">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Create Event</h1>

          <p className="mt-2 text-gray-600">
            Create a new Eventora event. Your event will initially be saved as a
            draft.
          </p>
        </div>

        <CreateEventForm
          categories={categories.map((category) => ({
            id: category.id,
            name: category.name,
          }))}
        />
      </div>
    </main>
  );
};

export default NewEventPage;
