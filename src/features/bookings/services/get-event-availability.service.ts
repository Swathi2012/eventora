import { prisma } from "@/lib/db/prisma";

export const getEventAvailability = async (
  eventId: number,
) => {
  if (!Number.isInteger(eventId) || eventId <= 0) {
    throw new Error("Invalid event.");
  }

  const event = await prisma.event.findUnique({
    where: {
      id: eventId,
    },
    select: {
      id: true,
      title: true,
      status: true,
      capacity: true,
      startDateTime: true,
      endDateTime: true,
    },
  });

  if (!event) {
    throw new Error("Event not found.");
  }

  if (event.status !== "PUBLISHED") {
    throw new Error("This event is not available for booking.");
  }

  const bookingTotals = await prisma.booking.aggregate({
    where: {
      eventId: event.id,
      status: "CONFIRMED",
    },
    _sum: {
      quantity: true,
    },
  });

  const confirmedQuantity =
    bookingTotals._sum.quantity ?? 0;

  const remainingCapacity = Math.max(
    event.capacity - confirmedQuantity,
    0,
  );

  return {
    eventId: event.id,
    title: event.title,
    capacity: event.capacity,
    confirmedQuantity,
    remainingCapacity,
    soldOut: remainingCapacity === 0,
  };
};