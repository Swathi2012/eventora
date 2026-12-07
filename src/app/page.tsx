import Link from "next/link";
import { connection } from "next/server";

import { auth } from "@/auth";
import { getPublishedEvents } from "@/features/events/services/get-published-events.service";

export const instant = false;

const HomePage = async () => {
  await connection();

  const [session, events] = await Promise.all([auth(), getPublishedEvents()]);

  const user = session?.user;

  const dashboardPath =
    user?.role === "ADMIN"
      ? "/admin/dashboard"
      : user?.role === "ORGANIZER"
        ? "/organizer/dashboard"
        : "/dashboard";

  const featuredEvents = events.slice(0, 6);

  return (
    <main className="min-h-screen bg-gradient-to-br from-violet-50 via-white to-pink-50">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-violet-700 via-fuchsia-600 to-pink-500 px-6 py-24 text-white">
        <div className="absolute -left-20 top-10 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
        <div className="absolute -right-20 bottom-0 h-80 w-80 rounded-full bg-cyan-300/20 blur-3xl" />

        <div className="relative mx-auto max-w-7xl text-center">
          <span className="inline-block rounded-full border border-white/30 bg-white/15 px-5 py-2 text-sm font-semibold backdrop-blur-sm">
            ✨ Discover. Connect. Celebrate.
          </span>

          <h1 className="mx-auto mt-8 max-w-4xl text-5xl font-extrabold leading-tight tracking-tight md:text-7xl">
            Discover Events.
            <br />
            Create Memories.
          </h1>

          <p className="mx-auto mt-7 max-w-2xl text-lg leading-8 text-violet-100 md:text-xl">
            Explore exciting experiences, connect with people, and book tickets
            for events you&apos;ll remember.
          </p>

          <div className="mt-10 flex flex-wrap justify-center gap-4">
            <Link
              href="/events"
              className="rounded-2xl bg-white px-8 py-4 font-bold text-violet-700 shadow-xl transition hover:-translate-y-1 hover:shadow-2xl"
            >
              Explore Events →
            </Link>

            <Link
              href={user ? dashboardPath : "/register"}
              className="rounded-2xl border border-white/40 bg-white/15 px-8 py-4 font-bold text-white backdrop-blur-sm transition hover:bg-white/25"
            >
              {user ? "My Dashboard" : "Get Started"}
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Events */}
      <section className="mx-auto max-w-7xl px-6 py-20">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-5">
          <div>
            <span className="text-sm font-bold uppercase tracking-widest text-violet-600">
              Explore Eventora
            </span>

            <h2 className="mt-3 text-4xl font-extrabold text-slate-900">
              Featured Events 🎉
            </h2>

            <p className="mt-3 text-slate-600">
              Find your next unforgettable experience.
            </p>
          </div>

          <Link
            href="/events"
            className="font-bold text-violet-700 transition hover:text-pink-600"
          >
            View All Events →
          </Link>
        </div>

        {featuredEvents.length === 0 ? (
          <div className="rounded-3xl border border-violet-100 bg-white p-12 text-center shadow-sm">
            <div className="text-5xl">🎫</div>

            <h3 className="mt-5 text-2xl font-bold text-slate-900">
              Exciting events are coming soon!
            </h3>

            <p className="mt-3 text-slate-600">
              Check back soon to discover new experiences.
            </p>
          </div>
        ) : (
          <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
            {featuredEvents.map((event) => {
              const eventDate = new Intl.DateTimeFormat("en-IN", {
                day: "2-digit",
                month: "short",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              }).format(event.startDateTime);

              return (
                <article
                  key={event.id}
                  className="group overflow-hidden rounded-3xl border border-violet-100 bg-white shadow-sm transition duration-300 hover:-translate-y-2 hover:shadow-xl"
                >
                  {/* Event Card Header */}
                  <div className="flex h-40 items-center justify-center bg-gradient-to-br from-violet-600 via-fuchsia-500 to-pink-500">
                    <span className="text-6xl transition-transform duration-300 group-hover:scale-110">
                      🎉
                    </span>
                  </div>

                  <div className="p-6">
                    <span className="rounded-full bg-violet-100 px-3 py-1 text-xs font-bold text-violet-700">
                      {event.category.name}
                    </span>

                    <h3 className="mt-5 text-xl font-extrabold text-slate-900">
                      {event.title}
                    </h3>

                    <p className="mt-3 line-clamp-3 text-sm leading-6 text-slate-600">
                      {event.description}
                    </p>

                    <div className="mt-6 space-y-3 text-sm text-slate-600">
                      <p>📅 {eventDate}</p>
                      <p>📍 {event.venue}</p>
                      <p>👥 {event.organizer.organizationName}</p>
                    </div>

                    <Link
                      href={`/events/${event.id}`}
                      className="mt-7 block rounded-xl bg-gradient-to-r from-violet-600 to-pink-500 px-5 py-3 text-center font-bold text-white shadow-md transition hover:shadow-lg"
                    >
                      View Event →
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Why Eventora */}
      <section className="bg-white px-6 py-20">
        <div className="mx-auto max-w-7xl">
          <div className="mb-12 text-center">
            <span className="text-sm font-bold uppercase tracking-widest text-violet-600">
              Why Choose Eventora?
            </span>

            <h2 className="mt-3 text-4xl font-extrabold text-slate-900">
              Everything You Need for Amazing Events
            </h2>
          </div>

          <div className="grid gap-7 md:grid-cols-3">
            <FeatureCard
              icon="🌟"
              title="Discover Events"
              description="Explore exciting events and find experiences that match your interests."
              gradient="from-violet-500 to-indigo-600"
            />

            <FeatureCard
              icon="🎟️"
              title="Easy Booking"
              description="Reserve your seats and manage your tickets in one convenient place."
              gradient="from-pink-500 to-rose-600"
            />

            <FeatureCard
              icon="✅"
              title="Seamless Check-in"
              description="Enjoy a simple ticket-validation experience when attending events."
              gradient="from-cyan-500 to-blue-600"
            />
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="px-6 py-20">
        <div className="mx-auto max-w-7xl overflow-hidden rounded-3xl bg-gradient-to-r from-violet-700 via-fuchsia-600 to-pink-500 px-8 py-16 text-center text-white shadow-xl">
          <h2 className="text-4xl font-extrabold">
            Your Next Experience Starts Here ✨
          </h2>

          <p className="mx-auto mt-5 max-w-2xl text-lg text-violet-100">
            Discover incredible events and make every experience memorable with
            Eventora.
          </p>

          <Link
            href={user ? "/events" : "/register"}
            className="mt-8 inline-block rounded-2xl bg-white px-8 py-4 font-bold text-violet-700 shadow-lg transition hover:-translate-y-1 hover:shadow-xl"
          >
            {user ? "Explore Events" : "Join Eventora"}
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-violet-100 bg-white px-6 py-8">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4">
          <Link
            href="/"
            className="bg-gradient-to-r from-violet-700 to-pink-500 bg-clip-text text-xl font-extrabold text-transparent"
          >
            Eventora
          </Link>

          <p className="text-sm text-slate-500">
            Discover events. Create memories.
          </p>

          <Link
            href="/events"
            className="text-sm font-semibold text-violet-700 hover:text-pink-600"
          >
            Browse Events
          </Link>
        </div>
      </footer>
    </main>
  );
};

type FeatureCardProps = {
  icon: string;
  title: string;
  description: string;
  gradient: string;
};

const FeatureCard = ({
  icon,
  title,
  description,
  gradient,
}: FeatureCardProps) => {
  return (
    <div className="rounded-3xl border border-violet-100 bg-white p-8 shadow-sm transition hover:-translate-y-1 hover:shadow-xl">
      <div
        className={`flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br ${gradient} text-3xl shadow-lg`}
      >
        {icon}
      </div>

      <h3 className="mt-6 text-xl font-extrabold text-slate-900">{title}</h3>

      <p className="mt-3 leading-7 text-slate-600">{description}</p>
    </div>
  );
};

export default HomePage;
