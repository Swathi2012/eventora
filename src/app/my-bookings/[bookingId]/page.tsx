import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";

import CancelBookingForm from "@/features/bookings/components/cancel-booking-form";
import { getMyBooking } from "@/features/bookings/services/get-my-booking.service";

export const instant = false;

type BookingDetailsPageProps = {
  params: Promise<{
    bookingId: string;
  }>;
};

const BookingDetailsPage = async ({ params }: BookingDetailsPageProps) => {
  await connection();

  const { bookingId } = await params;

  const parsedBookingId = Number(bookingId);

  if (!Number.isInteger(parsedBookingId) || parsedBookingId <= 0) {
    redirect("/my-bookings");
  }

  let booking;

  try {
    booking = await getMyBooking(parsedBookingId);
  } catch (error) {
    if (error instanceof Error && error.message === "Unauthenticated") {
      redirect("/login");
    }

    if (
      error instanceof Error &&
      (error.message === "Invalid booking." ||
        error.message === "Booking not found or access denied.")
    ) {
      redirect("/access-denied");
    }

    throw error;
  }

  const startDate = new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(booking.event.startDateTime);

  const endDate = new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(booking.event.endDateTime);

  const bookedDate = new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(booking.bookedAt);

  return (
    <main className="mx-auto max-w-4xl px-6 py-12">
      <div className="mb-6">
        <Link
          href="/my-bookings"
          className="text-sm font-medium text-gray-600 hover:text-gray-900"
        >
          ← Back to My Bookings
        </Link>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-8 shadow-sm">
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-gray-500">
              Booking #{booking.id}
            </p>

            <h1 className="mt-1 text-3xl font-bold text-gray-900">
              {booking.event.title}
            </h1>

            <p className="mt-2 text-gray-600">{booking.event.category.name}</p>
          </div>

          <span
            className={
              booking.status === "CONFIRMED"
                ? "rounded-full bg-green-100 px-3 py-1 text-sm font-medium text-green-700"
                : "rounded-full bg-red-100 px-3 py-1 text-sm font-medium text-red-700"
            }
          >
            {booking.status}
          </span>
        </div>

        {/* Booking details */}
        <div className="mt-8 grid gap-6 border-t border-gray-200 pt-8 md:grid-cols-2">
          <Detail label="Quantity" value={String(booking.quantity)} />

          <Detail label="Booked On" value={bookedDate} />

          <Detail label="Starts" value={startDate} />

          <Detail label="Ends" value={endDate} />

          <Detail label="Venue" value={booking.event.venue} />

          <Detail
            label="Organizer"
            value={booking.event.organizer.organizationName}
          />
        </div>

        {/* Cancel booking */}
        {booking.status === "CONFIRMED" && (
          <div className="mt-10 border-t border-gray-200 pt-8">
            <h2 className="text-xl font-semibold text-gray-900">
              Manage Booking
            </h2>

            <p className="mt-2 text-gray-600">
              Cancelling this booking will also cancel all active tickets
              associated with it.
            </p>

            <div className="mt-5">
              <CancelBookingForm bookingId={booking.id} />
            </div>
          </div>
        )}

        {/* Cancelled notice */}
        {booking.status === "CANCELLED" && (
          <div className="mt-10 rounded-lg border border-red-200 bg-red-50 p-4">
            <p className="font-medium text-red-700">
              This booking has been cancelled.
            </p>
          </div>
        )}

        {/* Tickets */}
        <div className="mt-10 border-t border-gray-200 pt-8">
          <h2 className="text-2xl font-semibold text-gray-900">Tickets</h2>

          <p className="mt-2 text-gray-600">
            Tickets generated for this booking.
          </p>

          {booking.ticket.length === 0 ? (
            <p className="mt-6 text-sm text-gray-500">
              No tickets found for this booking.
            </p>
          ) : (
            <div className="mt-6 space-y-4">
              {booking.ticket.map((ticket) => (
                <div
                  key={ticket.id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-gray-200 p-4"
                >
                  <div>
                    <p className="text-sm text-gray-500">Ticket Code</p>

                    <p className="mt-1 break-all font-mono font-semibold text-gray-900">
                      {ticket.ticketCode}
                    </p>
                  </div>

                  <span className={getTicketStatusClassName(ticket.status)}>
                    {ticket.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  );
};

type DetailProps = {
  label: string;
  value: string;
};

const Detail = ({ label, value }: DetailProps) => {
  return (
    <div>
      <p className="text-sm font-medium text-gray-500">{label}</p>

      <p className="mt-1 text-lg text-gray-900">{value}</p>
    </div>
  );
};

const getTicketStatusClassName = (status: "ACTIVE" | "CANCELLED" | "USED") => {
  switch (status) {
    case "ACTIVE":
      return "rounded-full bg-green-100 px-3 py-1 text-sm font-medium text-green-700";

    case "USED":
      return "rounded-full bg-blue-100 px-3 py-1 text-sm font-medium text-blue-700";

    case "CANCELLED":
      return "rounded-full bg-red-100 px-3 py-1 text-sm font-medium text-red-700";
  }
};

export default BookingDetailsPage;
