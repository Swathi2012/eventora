import Link from "next/link";
import { connection } from "next/server";
import { redirect } from "next/navigation";

import { getUserDashboard } from "@/features/users/services/get-user-dashboard.service";
import { getCurrentUser } from "@/features/users/services/get-current-user.service";

export const instant = false;

const DashboardPage = async () => {
  await connection();

  let user;

  try {
    user = await getCurrentUser();
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "Unauthenticated"
    ) {
      redirect("/login");
    }

    throw error;
  }

  // Redirect users to their appropriate dashboard.
  if (user.role === "ADMIN") {
    redirect("/admin/dashboard");
  }

  if (user.role === "ORGANIZER") {
    redirect("/organizer/dashboard");
  }

  const dashboard = await getUserDashboard();

  return (
    <main className="min-h-screen bg-gradient-to-br from-violet-50 via-white to-pink-50 px-6 py-12">
      <div className="mx-auto max-w-7xl">
        {/* Welcome Section */}
        <div className="mb-10 rounded-3xl bg-gradient-to-r from-violet-700 via-fuchsia-600 to-pink-500 p-10 text-white shadow-xl shadow-violet-200">
          <p className="text-sm font-semibold uppercase tracking-widest text-violet-100">
            Your Eventora Dashboard
          </p>

          <h1 className="mt-3 text-4xl font-extrabold">
            Welcome back, {dashboard.name}! 👋
          </h1>

          <p className="mt-4 max-w-2xl text-lg text-violet-100">
            Discover amazing events, manage your bookings, and keep your tickets
            ready for unforgettable experiences.
          </p>

          <Link
            href="/events"
            className="mt-7 inline-block rounded-xl bg-white px-6 py-3 font-semibold text-violet-700 shadow-md transition hover:-translate-y-1 hover:shadow-xl"
          >
            Explore Events →
          </Link>
        </div>

        {/* Statistics */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <StatCard
            title="Total Bookings"
            value={dashboard.totalBookings}
            icon="🎟️"
            gradient="from-violet-500 to-indigo-600"
          />

          <StatCard
            title="Confirmed Bookings"
            value={dashboard.confirmedBookings}
            icon="✅"
            gradient="from-pink-500 to-rose-600"
          />

          <StatCard
            title="Active Tickets"
            value={dashboard.activeTickets}
            icon="🎫"
            gradient="from-cyan-500 to-blue-600"
          />
        </div>

        {/* Upcoming Events */}
        <section className="mt-12">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <h2 className="text-2xl font-bold text-slate-900">
              Your Upcoming Events
            </h2>

            <Link
              href="/my-bookings"
              className="font-semibold text-violet-700 hover:text-pink-600"
            >
              View All Bookings →
            </Link>
          </div>

          {dashboard.upcomingBookings.length === 0 ? (
            <div className="rounded-3xl border border-violet-100 bg-white p-10 text-center shadow-sm">
              <div className="text-5xl">🎉</div>

              <h3 className="mt-4 text-xl font-bold text-slate-900">
                No upcoming bookings yet
              </h3>

              <p className="mt-2 text-slate-600">
                Your next memorable experience is waiting.
              </p>

              <Link
                href="/events"
                className="mt-6 inline-block rounded-xl bg-gradient-to-r from-violet-600 to-pink-500 px-6 py-3 font-semibold text-white shadow-md transition hover:shadow-lg"
              >
                Discover Events
              </Link>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2">
              {dashboard.upcomingBookings.map((booking) => (
                <div
                  key={booking.id}
                  className="rounded-3xl border border-violet-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
                >
                  <div className="mb-4 flex items-center justify-between">
                    <span className="rounded-full bg-violet-100 px-3 py-1 text-xs font-semibold text-violet-700">
                      Upcoming
                    </span>

                    <span className="text-sm font-medium text-slate-500">
                      {booking.quantity} ticket(s)
                    </span>
                  </div>

                  <h3 className="text-xl font-bold text-slate-900">
                    {booking.event.title}
                  </h3>

                  <p className="mt-3 text-sm text-slate-600">
                    📍 {booking.event.venue}
                  </p>

                  <p className="mt-2 text-sm text-slate-600">
                    📅{" "}
                    {new Intl.DateTimeFormat("en-IN", {
                      day: "2-digit",
                      month: "long",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    }).format(booking.event.startDateTime)}
                  </p>

                  <Link
                    href={`/my-bookings/${booking.id}`}
                    className="mt-5 inline-block font-semibold text-violet-700 hover:text-pink-600"
                  >
                    View Tickets →
                  </Link>
                </div>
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
              href="/events"
              icon="🌟"
              title="Explore Events"
              description="Discover exciting experiences."
            />

            <QuickAction
              href="/my-bookings"
              icon="🎟️"
              title="My Bookings"
              description="Manage bookings and tickets."
            />

            <QuickAction
              href="/profile"
              icon="👤"
              title="My Profile"
              description="Update your account information."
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

const StatCard = ({ title, value, icon, gradient }: StatCardProps) => {
  return (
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
};

type QuickActionProps = {
  href: string;
  icon: string;
  title: string;
  description: string;
};

const QuickAction = ({ href, icon, title, description }: QuickActionProps) => {
  return (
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
};

export default DashboardPage;
