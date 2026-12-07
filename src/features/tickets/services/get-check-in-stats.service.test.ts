import { beforeEach, describe, expect, it, vi } from "vitest";

import { prisma } from "@/lib/db/prisma";
import { getOwnedEvent } from "@/features/events/services/get-owned-event.service";
import { getCheckInStats } from "@/features/tickets/services/get-check-in-stats.service";

vi.mock("@/lib/db/prisma", () => ({
  prisma: {
    booking: {
      aggregate: vi.fn(),
    },

    ticket: {
      count: vi.fn(),
    },
  },
}));

vi.mock("@/features/events/services/get-owned-event.service", () => ({
  getOwnedEvent: vi.fn(),
}));

const mockedGetOwnedEvent = vi.mocked(getOwnedEvent);

const mockedBookingAggregate = vi.mocked(prisma.booking.aggregate);

const mockedTicketCount = vi.mocked(prisma.ticket.count);

describe("getCheckInStats", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    mockedGetOwnedEvent.mockResolvedValue({
      id: 5,
      title: "Eventora Conference",
      description: "Technology conference",
      venue: "Chennai",
      startDateTime: new Date(),
      endDateTime: new Date(),
      capacity: 100,
      status: "PUBLISHED",
      categoryId: 1,
      organizerId: 10,
      createdAt: new Date(),
      updatedAt: new Date(),

      category: {
        id: 1,
        name: "Technology",
      },
    } as never);
  });

  it("returns correct check-in statistics", async () => {
    mockedBookingAggregate.mockResolvedValue({
      _sum: {
        quantity: 50,
      },
    } as never);

    mockedTicketCount
      .mockResolvedValueOnce(30)
      .mockResolvedValueOnce(20)
      .mockResolvedValueOnce(5);

    const result = await getCheckInStats(5);

    expect(result.event.id).toBe(5);
    expect(result.event.capacity).toBe(100);

    expect(result.confirmedSeats).toBe(50);
    expect(result.remainingCapacity).toBe(50);

    expect(result.activeTickets).toBe(30);
    expect(result.usedTickets).toBe(20);
    expect(result.cancelledTickets).toBe(5);
  });

  it("counts only confirmed booking quantities", async () => {
    mockedBookingAggregate.mockResolvedValue({
      _sum: {
        quantity: 25,
      },
    } as never);

    mockedTicketCount.mockResolvedValue(0);

    await getCheckInStats(5);

    expect(mockedBookingAggregate).toHaveBeenCalledWith({
      where: {
        eventId: 5,
        status: "CONFIRMED",
      },

      _sum: {
        quantity: true,
      },
    });
  });

  it("returns zero confirmed seats when there are no confirmed bookings", async () => {
    mockedBookingAggregate.mockResolvedValue({
      _sum: {
        quantity: null,
      },
    } as never);

    mockedTicketCount.mockResolvedValue(0);

    const result = await getCheckInStats(5);

    expect(result.confirmedSeats).toBe(0);
    expect(result.remainingCapacity).toBe(100);
  });

  it("never returns negative remaining capacity", async () => {
    mockedBookingAggregate.mockResolvedValue({
      _sum: {
        quantity: 120,
      },
    } as never);

    mockedTicketCount.mockResolvedValue(0);

    const result = await getCheckInStats(5);

    expect(result.remainingCapacity).toBe(0);
  });

  it("propagates organizer ownership denial", async () => {
    mockedGetOwnedEvent.mockRejectedValue(
      new Error("Event not found or access denied."),
    );

    await expect(getCheckInStats(5)).rejects.toThrow(
      "Event not found or access denied.",
    );

    expect(mockedBookingAggregate).not.toHaveBeenCalled();

    expect(mockedTicketCount).not.toHaveBeenCalled();
  });

  it("rejects an invalid event ID", async () => {
    await expect(getCheckInStats(0)).rejects.toThrow("Invalid event.");

    expect(mockedGetOwnedEvent).not.toHaveBeenCalled();
  });
});
