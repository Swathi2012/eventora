import { redirect } from "next/navigation";
import { connection } from "next/server";

import { getAllCheckInStats } from "@/features/tickets/services/get-all-check-in-stats.service";

export const instant = false;

const AdminCheckInsPage = async () => {
  await connection();

  let reports;

  try {
    reports = await getAllCheckInStats();
  } catch (error) {
    if (
      error instanceof Error &&
      (error.message === "Forbidden" || error.message === "Unauthenticated")
    ) {
      redirect("/access-denied");
    }

    throw error;
  }

  const totals = reports.reduce(
    (summary, report) => {
      summary.capacity += report.capacity;
      summary.confirmedSeats += report.confirmedSeats;
      summary.activeTickets += report.activeTickets;
      summary.usedTickets += report.usedTickets;
      summary.cancelledTickets += report.cancelledTickets;

      return summary;
    },
    {
      capacity: 0,
      confirmedSeats: 0,
      activeTickets: 0,
      usedTickets: 0,
      cancelledTickets: 0,
    },
  );

  return (
    <main className="mx-auto max-w-7xl px-6 py-12">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">
          Check-in Management
        </h1>

        <p className="mt-2 text-gray-600">
          View ticket and check-in activity across Eventora.
        </p>
      </div>

      {/* Overall summary */}
      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <SummaryCard label="Event Capacity" value={totals.capacity} />

        <SummaryCard label="Confirmed Seats" value={totals.confirmedSeats} />

        <SummaryCard label="Active Tickets" value={totals.activeTickets} />

        <SummaryCard label="Checked In" value={totals.usedTickets} />

        <SummaryCard
          label="Cancelled Tickets"
          value={totals.cancelledTickets}
        />
      </div>

      {/* Event report */}
      {reports.length === 0 ? (
        <div className="rounded-xl border border-gray-200 bg-white p-8 text-center shadow-sm">
          <h2 className="text-xl font-semibold text-gray-900">
            No check-in data found
          </h2>

          <p className="mt-2 text-gray-600">
            Eventora does not have any event ticket data yet.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50">
                <th className="px-4 py-3">Event</th>

                <th className="px-4 py-3">Organizer</th>

                <th className="px-4 py-3">Event Status</th>

                <th className="px-4 py-3">Capacity</th>

                <th className="px-4 py-3">Confirmed Seats</th>

                <th className="px-4 py-3">Active</th>

                <th className="px-4 py-3">Checked In</th>

                <th className="px-4 py-3">Cancelled</th>

                <th className="px-4 py-3">Check-in Rate</th>
              </tr>
            </thead>

            <tbody>
              {reports.map((report) => {
                const processedTickets =
                  report.activeTickets + report.usedTickets;

                const checkInRate =
                  processedTickets === 0
                    ? 0
                    : Math.round((report.usedTickets / processedTickets) * 100);

                return (
                  <tr key={report.eventId} className="border-b border-gray-100">
                    <td className="px-4 py-4">
                      <div className="font-medium text-gray-900">
                        {report.title}
                      </div>

                      <div className="mt-1 text-sm text-gray-500">
                        Event #{report.eventId}
                      </div>
                    </td>

                    <td className="px-4 py-4">{report.organizationName}</td>

                    <td className="px-4 py-4">
                      <span
                        className={getEventStatusClassName(report.eventStatus)}
                      >
                        {report.eventStatus}
                      </span>
                    </td>

                    <td className="px-4 py-4">{report.capacity}</td>

                    <td className="px-4 py-4">{report.confirmedSeats}</td>

                    <td className="px-4 py-4">{report.activeTickets}</td>

                    <td className="px-4 py-4">
                      <span className="font-semibold text-green-700">
                        {report.usedTickets}
                      </span>
                    </td>

                    <td className="px-4 py-4">{report.cancelledTickets}</td>

                    <td className="px-4 py-4">{checkInRate}%</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
};

type SummaryCardProps = {
  label: string;
  value: number;
};

const SummaryCard = ({ label, value }: SummaryCardProps) => {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <p className="text-sm font-medium text-gray-500">{label}</p>

      <p className="mt-2 text-3xl font-bold text-gray-900">{value}</p>
    </div>
  );
};

const getEventStatusClassName = (
  status: "DRAFT" | "PUBLISHED" | "COMPLETED" | "CANCELLED",
) => {
  switch (status) {
    case "PUBLISHED":
      return "rounded-full bg-green-100 px-3 py-1 text-sm font-medium text-green-700";

    case "COMPLETED":
      return "rounded-full bg-blue-100 px-3 py-1 text-sm font-medium text-blue-700";

    case "CANCELLED":
      return "rounded-full bg-red-100 px-3 py-1 text-sm font-medium text-red-700";

    default:
      return "rounded-full bg-gray-100 px-3 py-1 text-sm font-medium text-gray-700";
  }
};

export default AdminCheckInsPage;
