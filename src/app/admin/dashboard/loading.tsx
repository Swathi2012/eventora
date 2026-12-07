const AdminDashboardLoading = () => {
  return (
    <main
      role="status"
      aria-label="Loading admin dashboard"
      className="min-h-screen bg-gradient-to-br from-violet-50 via-white to-pink-50 px-6 py-12"
    >
      <div className="mx-auto max-w-7xl animate-pulse">
        {/* Welcome banner skeleton */}
        <div className="h-64 rounded-3xl bg-gradient-to-r from-violet-200 via-fuchsia-200 to-pink-200" />

        {/* Statistics cards skeleton */}
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <div className="h-40 rounded-3xl bg-violet-200" />
          <div className="h-40 rounded-3xl bg-pink-200" />
          <div className="h-40 rounded-3xl bg-cyan-200" />
          <div className="h-40 rounded-3xl bg-emerald-200" />

          <div className="h-40 rounded-3xl bg-amber-200" />
          <div className="h-40 rounded-3xl bg-rose-200" />
          <div className="h-40 rounded-3xl bg-indigo-200" />
          <div className="h-40 rounded-3xl bg-sky-200" />
        </div>

        {/* Management center skeleton */}
        <div className="mt-12">
          <div className="mb-6 h-8 w-64 rounded-lg bg-violet-200" />

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            <div className="h-44 rounded-3xl bg-white shadow-sm" />
            <div className="h-44 rounded-3xl bg-white shadow-sm" />
            <div className="h-44 rounded-3xl bg-white shadow-sm" />
            <div className="h-44 rounded-3xl bg-white shadow-sm" />
          </div>
        </div>
      </div>

      <span className="sr-only">Loading Eventora admin dashboard...</span>
    </main>
  );
};

export default AdminDashboardLoading;
