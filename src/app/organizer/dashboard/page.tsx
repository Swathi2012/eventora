import Link from "next/link";
import { connection } from "next/server";
import { redirect } from "next/navigation";

import { getOrganizerDashboard } from "@/features/events/services/get-organizer-dashboard.service";

export const instant = false;

const OrganizerDashboardPage = async () => {
  await connection();

  let dashboard;

  try {
    dashboard = await getOrganizerDashboard();
  } catch (error) {
    if (error instanceof Error && error.message === "Unauthenticated") {
      redirect("/login");
    }

    if (error instanceof Error && error.message === "Forbidden") {
      redirect("/access-denied");
    }

    throw error;
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-violet-50 via-white to-pink-50 px-6 py-12">
      <div className="mx-auto max-w-7xl">
        {/* Welcome Banner */}
        <section className="rounded-3xl bg-gradient-to-r from-violet-700 via-fuchsia-600 to-pink-500 p-10 text-white shadow-xl shadow-violet-200">
          <p className="text-sm font-semibold uppercase tracking-widest text-violet-100">
            Organizer Dashboard
          </p>

          <h1 className="mt-3 text-4xl font-extrabold">
            Welcome, {dashboard.organizationName}! 🎉
          </h1>

          <p className="mt-4 max-w-2xl text-lg text-violet-100">
            Create memorable experiences, manage your events, and track attendee
            check-ins.
          </p>

          <Link
            href="/organizer/events/new"
            className="mt-7 inline-block rounded-xl bg-white px-6 py-3 font-semibold text-violet-700 shadow-md transition hover:-translate-y-1 hover:shadow-xl"
          >
            + Create New Event
          </Link>
        </section>

        {/* Statistics */}
        <section className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <StatCard
            title="Total Events"
            value={dashboard.totalEvents}
            icon="🎫"
            gradient="from-violet-500 to-indigo-600"
          />

          <StatCard
            title="Published Events"
            value={dashboard.publishedEvents}
            icon="🌍"
            gradient="from-pink-500 to-rose-600"
          />

          <StatCard
            title="Confirmed Bookings"
            value={dashboard.confirmedBookings}
            icon="🎟️"
            gradient="from-cyan-500 to-blue-600"
          />

          <StatCard
            title="Booked Seats"
            value={dashboard.bookedSeats}
            icon="👥"
            gradient="from-amber-400 to-orange-500"
          />

          <StatCard
            title="Checked-in Tickets"
            value={dashboard.checkedInTickets}
            icon="✅"
            gradient="from-emerald-500 to-teal-600"
          />
        </section>

        {/* Recent Events */}
        <section className="mt-12">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <h2 className="text-2xl font-bold text-slate-900">
              My Recent Events
            </h2>

            <Link
              href="/organizer/events"
              className="font-semibold text-violet-700 hover:text-pink-600"
            >
              View All Events →
            </Link>
          </div>

          {dashboard.recentEvents.length === 0 ? (
            <div className="rounded-3xl border border-violet-100 bg-white p-10 text-center shadow-sm">
              <div className="text-5xl">🎉</div>

              <h3 className="mt-4 text-xl font-bold text-slate-900">
                No events created yet
              </h3>

              <p className="mt-2 text-slate-600">
                Your next amazing event starts here.
              </p>

              <Link
                href="/organizer/events/new"
                className="mt-6 inline-block rounded-xl bg-gradient-to-r from-violet-600 to-pink-500 px-6 py-3 font-semibold text-white"
              >
                Create Your First Event
              </Link>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2">
              {dashboard.recentEvents.map((event) => (
                <article
                  key={event.id}
                  className="rounded-3xl border border-violet-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className={getStatusStyle(event.status)}>
                      {event.status}
                    </span>

                    <span className="text-sm text-slate-500">
                      Capacity: {event.capacity}
                    </span>
                  </div>

                  <h3 className="mt-5 text-xl font-bold text-slate-900">
                    {event.title}
                  </h3>

                  <p className="mt-3 text-sm text-slate-600">
                    📍 {event.venue}
                  </p>

                  <p className="mt-2 text-sm text-slate-600">
                    📅{" "}
                    {new Intl.DateTimeFormat("en-IN", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    }).format(event.startDateTime)}
                  </p>

                  <div className="mt-6 flex flex-wrap gap-4">
                    <Link
                      href={`/organizer/events/${event.id}/bookings`}
                      className="font-semibold text-violet-700 hover:text-pink-600"
                    >
                      Bookings →
                    </Link>

                    <Link
                      href={`/organizer/events/${event.id}/check-in`}
                      className="font-semibold text-violet-700 hover:text-pink-600"
                    >
                      Check-in →
                    </Link>

                    {event.status !== "COMPLETED" &&
                      event.status !== "CANCELLED" && (
                        <Link
                          href={`/organizer/events/${event.id}/edit`}
                          className="font-semibold text-violet-700 hover:text-pink-600"
                        >
                          Edit →
                        </Link>
                      )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Quick Actions */}
        <section className="mt-12">
          <h2 className="mb-6 text-2xl font-bold text-slate-900">
            Quick Actions
          </h2>

          <div className="grid gap-5 md:grid-cols-3">
            <QuickAction
              href="/organizer/events/new"
              icon="➕"
              title="Create Event"
              description="Plan your next event."
            />

            <QuickAction
              href="/organizer/events"
              icon="🎫"
              title="Manage Events"
              description="Edit events and manage their status."
            />

            <QuickAction
              href="/profile"
              icon="👤"
              title="My Profile"
              description="Manage your account information."
            />
          </div>
        </section>
      </div>
    </main>
  );
};

type StatCardProps = {
  title: string;
  value: number;
  icon: string;
  gradient: string;
};

const StatCard = ({ title, value, icon, gradient }: StatCardProps) => (
  <div
    className={`rounded-3xl bg-gradient-to-br ${gradient} p-7 text-white shadow-lg`}
  >
    <div className="flex items-center justify-between">
      <span className="text-4xl">{icon}</span>

      <span className="text-4xl font-extrabold">{value}</span>
    </div>

    <p className="mt-6 text-lg font-semibold">{title}</p>
  </div>
);

type QuickActionProps = {
  href: string;
  icon: string;
  title: string;
  description: string;
};

const QuickAction = ({ href, icon, title, description }: QuickActionProps) => (
  <Link
    href={href}
    className="group rounded-3xl border border-violet-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-violet-300 hover:shadow-xl"
  >
    <span className="text-4xl">{icon}</span>

    <h3 className="mt-4 text-lg font-bold text-slate-900 group-hover:text-violet-700">
      {title}
    </h3>

    <p className="mt-2 text-sm text-slate-600">{description}</p>
  </Link>
);

const getStatusStyle = (
  status: "DRAFT" | "PUBLISHED" | "COMPLETED" | "CANCELLED",
) => {
  switch (status) {
    case "PUBLISHED":
      return "rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700";

    case "COMPLETED":
      return "rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-700";

    case "CANCELLED":
      return "rounded-full bg-red-100 px-3 py-1 text-xs font-semibold text-red-700";

    default:
      return "rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-700";
  }
};

export default OrganizerDashboardPage;
