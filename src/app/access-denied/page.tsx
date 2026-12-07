import Link from "next/link";

const AccessDeniedPage = () => {
  return (
    <main className="mx-auto flex min-h-[70vh] max-w-3xl items-center justify-center px-6 py-12">
      <div className="w-full rounded-xl border border-gray-200 bg-white p-8 text-center shadow-sm">
        <p className="text-sm font-semibold uppercase tracking-wide text-red-600">
          Access Denied
        </p>

        <h1 className="mt-2 text-3xl font-bold text-gray-900">
          You don&apos;t have permission to view this page.
        </h1>

        <p className="mt-4 text-gray-600">
          This area of Eventora is available only to authorized administrators.
        </p>

        <div className="mt-8 flex justify-center gap-3">
          <Link
            href="/profile"
            className="rounded-md bg-gray-900 px-4 py-2 font-medium text-white hover:bg-gray-800"
          >
            Go to My Profile
          </Link>

          <Link
            href="/"
            className="rounded-md border border-gray-300 px-4 py-2 font-medium text-gray-700 hover:bg-gray-50"
          >
            Go Home
          </Link>
        </div>
      </div>
    </main>
  );
};

export default AccessDeniedPage;
