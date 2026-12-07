"use client";

import Link from "next/link";
import { useEffect } from "react";

type OrganizerDashboardErrorProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function OrganizerDashboardError({
  error,
  reset,
}: OrganizerDashboardErrorProps) {
  useEffect(() => {
    console.error("Organizer dashboard rendering failed", {
      digest: error.digest,
    });
  }, [error]);

  return (
    <main className="flex min-h-[75vh] items-center justify-center bg-gradient-to-br from-violet-50 via-white to-pink-50 px-6 py-12">
      <div className="w-full max-w-lg rounded-3xl border border-violet-100 bg-white p-10 text-center shadow-xl">
        {/* Error Icon */}
        <div
          aria-hidden="true"
          className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-violet-500 to-pink-500 text-4xl font-bold text-white"
        >
          !
        </div>

        <h1 className="mt-7 text-3xl font-extrabold text-slate-900">
          Unable to Load Organizer Dashboard
        </h1>

        <p className="mt-4 text-slate-600">
          We couldn&apos;t load your event information. Please try again.
        </p>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={reset}
            className="rounded-xl bg-gradient-to-r from-violet-600 to-pink-500 px-6 py-3 font-semibold text-white transition hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-600"
          >
            Try Again
          </button>

          <Link
            href="/"
            className="rounded-xl border border-violet-200 px-6 py-3 font-semibold text-violet-700 transition hover:bg-violet-50"
          >
            Go Home
          </Link>
        </div>
      </div>
    </main>
  );
}
