import { beforeEach, describe, expect, it, vi } from "vitest";

import { prisma } from "@/lib/db/prisma";
import { getOwnedEvent } from "@/features/events/services/get-owned-event.service";
import { getEventBookings } from "@/features/bookings/services/get-event-bookings.service";

vi.mock("@/lib/db/prisma", () => ({
  prisma: {
    booking: {
      findMany: vi.fn(),
    },
  },
}));

vi.mock("@/features/events/services/get-owned-event.service", () => ({
  getOwnedEvent: vi.fn(),
}));

const mockedGetOwnedEvent = vi.mocked(getOwnedEvent);
const mockedFindMany = vi.mocked(prisma.booking.findMany);

describe("getEventBookings", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns bookings for an event owned by the organizer", async () => {
    mockedGetOwnedEvent.mockResolvedValue({
      id: 5,
      title: "Eventora Conference",
      description: "Technology conference.",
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

    mockedFindMany.mockResolvedValue([
      {
        id: 20,
        quantity: 2,
        status: "CONFIRMED",
        bookedAt: new Date(),

        user: {
          id: 3,
          name: "Swathi",
          email: "swathi@example.com",
        },

        ticket: [
          {
            id: 1,
            ticketCode: "EVT-ONE",
            status: "ACTIVE",
          },
          {
            id: 2,
            ticketCode: "EVT-TWO",
            status: "ACTIVE",
          },
        ],
      },
    ] as never);

    const result = await getEventBookings(5);

    expect(mockedGetOwnedEvent).toHaveBeenCalledWith(5);

    expect(mockedFindMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          eventId: 5,
        },
      }),
    );

    expect(result.event.id).toBe(5);
    expect(result.bookings).toHaveLength(1);
  });

  it("propagates ownership denial", async () => {
    mockedGetOwnedEvent.mockRejectedValue(
      new Error("Event not found or access denied."),
    );

    await expect(getEventBookings(5)).rejects.toThrow(
      "Event not found or access denied.",
    );

    expect(mockedFindMany).not.toHaveBeenCalled();
  });

  it("rejects an invalid event ID", async () => {
    await expect(getEventBookings(0)).rejects.toThrow("Invalid event.");

    expect(mockedGetOwnedEvent).not.toHaveBeenCalled();
    expect(mockedFindMany).not.toHaveBeenCalled();
  });
});
