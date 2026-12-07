const DashboardLoading = () => {
  return (
    <main
      role="status"
      aria-label="Loading dashboard"
      className="min-h-screen bg-gradient-to-br from-violet-50 via-white to-pink-50 px-6 py-12"
    >
      <div className="mx-auto max-w-7xl animate-pulse">
        {/* Welcome banner skeleton */}
        <div className="h-64 rounded-3xl bg-violet-200" />

        {/* Statistics skeleton */}
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <div className="h-40 rounded-3xl bg-violet-200" />
          <div className="h-40 rounded-3xl bg-pink-200" />
          <div className="h-40 rounded-3xl bg-cyan-200" />
        </div>

        {/* Upcoming events skeleton */}
        <div className="mt-12">
          <div className="mb-6 h-8 w-64 rounded-lg bg-violet-200" />

          <div className="grid gap-6 md:grid-cols-2">
            <div className="h-52 rounded-3xl bg-white shadow-sm" />
            <div className="h-52 rounded-3xl bg-white shadow-sm" />
          </div>
        </div>
      </div>

      <span className="sr-only">Loading your Eventora dashboard...</span>
    </main>
  );
};

export default DashboardLoading;
