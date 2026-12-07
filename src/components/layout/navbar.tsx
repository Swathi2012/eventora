import Link from "next/link";
import { connection } from "next/server";

import { auth, signOut } from "@/auth";
import MobileNav from "@/components/layout/mobile-nav";
import { getCurrentUser } from "@/features/users/services/get-current-user.service";

type NavLink = {
  label: string;
  href: string;
};

const linkStyle =
  "rounded-xl px-3 py-2 text-sm font-semibold text-slate-700 transition-all duration-200 hover:bg-violet-100 hover:text-violet-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-600";

const Navbar = async () => {
  await connection();

  const session = await auth();

  const user = session?.user ? await getCurrentUser() : null;

  const role = user?.role;

  const dashboardPath =
    role === "ADMIN"
      ? "/admin/dashboard"
      : role === "ORGANIZER"
        ? "/organizer/dashboard"
        : "/dashboard";

  const links: NavLink[] = [
    { label: "Home", href: "/" },
    { label: "Events", href: "/events" },
  ];

  if (user) {
    links.push({
      label: "Dashboard",
      href: dashboardPath,
    });

    if (role === "USER") {
      links.push({
        label: "My Bookings",
        href: "/my-bookings",
      });
    }

    if (role === "ORGANIZER") {
      links.push(
        {
          label: "My Events",
          href: "/organizer/events",
        },
        {
          label: "Create Event",
          href: "/organizer/events/new",
        },
        {
          label: "My Bookings",
          href: "/my-bookings",
        },
      );
    }

    if (role === "ADMIN") {
      links.push(
        {
          label: "Users",
          href: "/admin/users",
        },
        {
          label: "Manage Events",
          href: "/admin/events",
        },
        {
          label: "Bookings",
          href: "/admin/bookings",
        },
        {
          label: "Check-ins",
          href: "/admin/check-ins",
        },
      );
    }

    links.push({
      label: "Profile",
      href: "/profile",
    });
  } else {
    links.push(
      { label: "Login", href: "/login" },
      { label: "Register", href: "/register" },
    );
  }

  async function logout() {
    "use server";

    await signOut({
      redirectTo: "/login",
    });
  }

  return (
    <header className="sticky top-0 z-50 border-b border-violet-100 bg-white/95 shadow-sm backdrop-blur-xl">
      <nav
        aria-label="Main navigation"
        className="relative mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6"
      >
        {/* Eventora branding */}
        <Link href="/" className="group flex shrink-0 items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 via-fuchsia-500 to-pink-500 text-xl font-bold text-white shadow-lg shadow-violet-200 transition-transform group-hover:rotate-6">
            E
          </div>

          <span className="bg-gradient-to-r from-violet-700 via-fuchsia-600 to-pink-500 bg-clip-text text-2xl font-extrabold tracking-tight text-transparent">
            Eventora
          </span>
        </Link>

        {/* Desktop navigation */}
        <div className="hidden flex-wrap items-center justify-end gap-1 lg:flex">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className={linkStyle}>
              {link.label}
            </Link>
          ))}

          {user && (
            <form action={logout} className="ml-2">
              <button
                type="submit"
                className="rounded-xl bg-gradient-to-r from-violet-600 to-pink-500 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-violet-200 transition hover:-translate-y-0.5 hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-600"
              >
                Logout
              </button>
            </form>
          )}
        </div>

        {/* Mobile and tablet navigation */}
        <div className="flex items-center gap-3 lg:hidden">
          <MobileNav links={links} />

          {user && (
            <form action={logout}>
              <button
                type="submit"
                className="rounded-xl bg-gradient-to-r from-violet-600 to-pink-500 px-3 py-2.5 text-sm font-semibold text-white shadow-md"
              >
                Logout
              </button>
            </form>
          )}
        </div>
      </nav>
    </header>
  );
};

export default Navbar;
