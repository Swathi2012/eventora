import Link from "next/link";
import { connection } from "next/server";
import { redirect } from "next/navigation";

import { getAdminDashboard } from "@/features/admin/services/get-admin-dashboard.service";

export const instant = false;

const AdminDashboardPage = async () => {
  await connection();

  let dashboard;

  try {
    dashboard = await getAdminDashboard();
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
            Eventora Administration
          </p>

          <h1 className="mt-3 text-4xl font-extrabold">Admin Dashboard 🛡️</h1>

          <p className="mt-4 max-w-2xl text-lg text-violet-100">
            Manage users, monitor events, track bookings, and oversee check-in
            activity across Eventora.
          </p>

          <Link
            href="/admin/events"
            className="mt-7 inline-block rounded-xl bg-white px-6 py-3 font-semibold text-violet-700 shadow-md transition hover:-translate-y-1 hover:shadow-xl"
          >
            Manage Events →
          </Link>
        </section>

        {/* Statistics */}
        <section className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Total Users"
            value={dashboard.totalUsers}
            icon="👥"
            gradient="from-violet-500 to-indigo-600"
          />

          <StatCard
            title="Total Organizers"
            value={dashboard.totalOrganizers}
            icon="🏢"
            gradient="from-fuchsia-500 to-pink-600"
          />

          <StatCard
            title="Total Events"
            value={dashboard.totalEvents}
            icon="🎫"
            gradient="from-cyan-500 to-blue-600"
          />

          <StatCard
            title="Published Events"
            value={dashboard.publishedEvents}
            icon="🌍"
            gradient="from-emerald-500 to-teal-600"
          />

          <StatCard
            title="Total Bookings"
            value={dashboard.totalBookings}
            icon="🎟️"
            gradient="from-amber-400 to-orange-500"
          />

          <StatCard
            title="Confirmed Bookings"
            value={dashboard.confirmedBookings}
            icon="✅"
            gradient="from-rose-500 to-pink-600"
          />

          <StatCard
            title="Total Tickets"
            value={dashboard.totalTickets}
            icon="🎟"
            gradient="from-indigo-500 to-violet-600"
          />

          <StatCard
            title="Checked-in Tickets"
            value={dashboard.checkedInTickets}
            icon="🎉"
            gradient="from-sky-500 to-cyan-600"
          />
        </section>

        {/* Management Shortcuts */}
        <section className="mt-12">
          <h2 className="mb-6 text-2xl font-bold text-slate-900">
            Management Center
          </h2>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            <QuickAction
              href="/admin/users"
              icon="👥"
              title="Manage Users"
              description="View users and manage account roles."
            />

            <QuickAction
              href="/admin/events"
              icon="🎫"
              title="Manage Events"
              description="Monitor and manage Eventora events."
            />

            <QuickAction
              href="/admin/bookings"
              icon="🎟️"
              title="Bookings"
              description="Review booking activity across events."
            />

            <QuickAction
              href="/admin/check-ins"
              icon="✅"
              title="Check-in Reports"
              description="Track ticket validation and attendance."
            />
          </div>
        </section>

        {/* Admin Information */}
        <section className="mt-12 rounded-3xl border border-violet-100 bg-white p-8 shadow-sm">
          <h2 className="text-2xl font-bold text-slate-900">
            Eventora Overview
          </h2>

          <p className="mt-3 text-slate-600">
            Your dashboard provides a live overview of Eventora activity. Use
            the management tools to monitor users, events, bookings, and
            attendance.
          </p>

          <div className="mt-6 flex flex-wrap gap-4">
            <Link
              href="/admin/users"
              className="rounded-xl bg-gradient-to-r from-violet-600 to-pink-500 px-5 py-3 font-semibold text-white shadow-md transition hover:shadow-lg"
            >
              Manage Users
            </Link>

            <Link
              href="/admin/check-ins"
              className="rounded-xl border border-violet-200 bg-violet-50 px-5 py-3 font-semibold text-violet-700 transition hover:bg-violet-100"
            >
              View Check-in Reports
            </Link>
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
      className={`rounded-3xl bg-gradient-to-br ${gradient} p-7 text-white shadow-lg transition hover:-translate-y-1 hover:shadow-xl`}
    >
      <div className="flex items-center justify-between gap-4">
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

export default AdminDashboardPage;
