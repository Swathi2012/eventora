import { beforeEach, describe, expect, it, vi } from "vitest";

import { prisma } from "@/lib/db/prisma";

import { getEventAvailability } from "@/features/bookings/services/get-event-availability.service";

vi.mock("@/lib/db/prisma", () => ({
  prisma: {
    event: {
      findUnique: vi.fn(),
    },
    booking: {
      aggregate: vi.fn(),
    },
  },
}));

const mockedEventFindUnique = vi.mocked(prisma.event.findUnique);

const mockedBookingAggregate = vi.mocked(prisma.booking.aggregate);

describe("getEventAvailability", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("calculates remaining capacity correctly", async () => {
    mockedEventFindUnique.mockResolvedValue({
      id: 1,
      title: "Eventora Tech Conference",
      status: "PUBLISHED",
      capacity: 100,
      startDateTime: new Date(),
      endDateTime: new Date(),
    } as never);

    mockedBookingAggregate.mockResolvedValue({
      _sum: {
        quantity: 25,
      },
    } as never);

    const result = await getEventAvailability(1);

    expect(result.capacity).toBe(100);
    expect(result.confirmedQuantity).toBe(25);
    expect(result.remainingCapacity).toBe(75);
    expect(result.soldOut).toBe(false);
  });

  it("returns full capacity when there are no confirmed bookings", async () => {
    mockedEventFindUnique.mockResolvedValue({
      id: 1,
      title: "Eventora Tech Conference",
      status: "PUBLISHED",
      capacity: 100,
      startDateTime: new Date(),
      endDateTime: new Date(),
    } as never);

    mockedBookingAggregate.mockResolvedValue({
      _sum: {
        quantity: null,
      },
    } as never);

    const result = await getEventAvailability(1);

    expect(result.confirmedQuantity).toBe(0);
    expect(result.remainingCapacity).toBe(100);
    expect(result.soldOut).toBe(false);
  });

  it("marks an event as sold out", async () => {
    mockedEventFindUnique.mockResolvedValue({
      id: 1,
      title: "Eventora Tech Conference",
      status: "PUBLISHED",
      capacity: 100,
      startDateTime: new Date(),
      endDateTime: new Date(),
    } as never);

    mockedBookingAggregate.mockResolvedValue({
      _sum: {
        quantity: 100,
      },
    } as never);

    const result = await getEventAvailability(1);

    expect(result.remainingCapacity).toBe(0);
    expect(result.soldOut).toBe(true);
  });

  it("queries only CONFIRMED bookings", async () => {
    mockedEventFindUnique.mockResolvedValue({
      id: 1,
      title: "Eventora Tech Conference",
      status: "PUBLISHED",
      capacity: 100,
      startDateTime: new Date(),
      endDateTime: new Date(),
    } as never);

    mockedBookingAggregate.mockResolvedValue({
      _sum: {
        quantity: 10,
      },
    } as never);

    await getEventAvailability(1);

    expect(mockedBookingAggregate).toHaveBeenCalledWith({
      where: {
        eventId: 1,
        status: "CONFIRMED",
      },
      _sum: {
        quantity: true,
      },
    });
  });

  it("rejects a non-PUBLISHED event", async () => {
    mockedEventFindUnique.mockResolvedValue({
      id: 1,
      title: "Draft Event",
      status: "DRAFT",
      capacity: 100,
      startDateTime: new Date(),
      endDateTime: new Date(),
    } as never);

    await expect(getEventAvailability(1)).rejects.toThrow(
      "This event is not available for booking.",
    );

    expect(mockedBookingAggregate).not.toHaveBeenCalled();
  });

  it("rejects an event that does not exist", async () => {
    mockedEventFindUnique.mockResolvedValue(null);

    await expect(getEventAvailability(999)).rejects.toThrow("Event not found.");

    expect(mockedBookingAggregate).not.toHaveBeenCalled();
  });

  it("rejects an invalid event ID", async () => {
    await expect(getEventAvailability(0)).rejects.toThrow("Invalid event.");

    expect(mockedEventFindUnique).not.toHaveBeenCalled();
  });
});
