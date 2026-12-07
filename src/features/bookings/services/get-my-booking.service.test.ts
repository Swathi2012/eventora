import { beforeEach, describe, expect, it, vi } from "vitest";

import { prisma } from "@/lib/db/prisma";
import { requireAuthenticatedUser } from "@/features/auth/security/authorization";
import { getMyBooking } from "@/features/bookings/services/get-my-booking.service";

vi.mock("@/features/auth/security/authorization", () => ({
  requireAuthenticatedUser: vi.fn(),
}));

vi.mock("@/lib/db/prisma", () => ({
  prisma: {
    booking: {
      findFirst: vi.fn(),
    },
  },
}));

const mockedRequireAuthenticatedUser = vi.mocked(requireAuthenticatedUser);

const mockedFindFirst = vi.mocked(prisma.booking.findFirst);

describe("getMyBooking", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    mockedRequireAuthenticatedUser.mockResolvedValue({
      id: "3",
      name: "Swathi",
      email: "swathi@example.com",
      role: "USER",
    } as never);
  });

  it("returns a booking owned by the authenticated user", async () => {
    mockedFindFirst.mockResolvedValue({
      id: 10,
      quantity: 2,
      status: "CONFIRMED",
      bookedAt: new Date(),
      createdAt: new Date(),

      event: {
        id: 5,
        title: "Eventora Conference",
        description: "Technology conference.",
        venue: "Chennai",
        startDateTime: new Date(),
        endDateTime: new Date(),

        category: {
          name: "Technology",
        },

        organizer: {
          organizationName: "Swan Events",
        },
      },

      ticket: [
        {
          id: 1,
          ticketCode: "EVT-ONE",
          status: "ACTIVE",
          issuedAt: new Date(),
        },
        {
          id: 2,
          ticketCode: "EVT-TWO",
          status: "ACTIVE",
          issuedAt: new Date(),
        },
      ],
    } as never);

    const booking = await getMyBooking(10);

    expect(mockedFindFirst).toHaveBeenCalledWith({
      where: {
        id: 10,
        userId: 3,
      },

      select: {
        id: true,
        quantity: true,
        status: true,
        bookedAt: true,
        createdAt: true,

        event: {
          select: {
            id: true,
            title: true,
            description: true,
            venue: true,
            startDateTime: true,
            endDateTime: true,

            category: {
              select: {
                name: true,
              },
            },

            organizer: {
              select: {
                organizationName: true,
              },
            },
          },
        },

        ticket: {
          select: {
            id: true,
            ticketCode: true,
            status: true,
            issuedAt: true,
          },

          orderBy: {
            id: "asc",
          },
        },
      },
    });

    expect(booking.id).toBe(10);
    expect(booking.ticket).toHaveLength(2);
  });

  it("rejects a booking not owned by the authenticated user", async () => {
    mockedFindFirst.mockResolvedValue(null);

    await expect(getMyBooking(20)).rejects.toThrow(
      "Booking not found or access denied.",
    );
  });

  it("rejects an invalid booking ID", async () => {
    await expect(getMyBooking(0)).rejects.toThrow("Invalid booking.");

    expect(mockedRequireAuthenticatedUser).not.toHaveBeenCalled();

    expect(mockedFindFirst).not.toHaveBeenCalled();
  });

  it("rejects a negative booking ID", async () => {
    await expect(getMyBooking(-1)).rejects.toThrow("Invalid booking.");

    expect(mockedFindFirst).not.toHaveBeenCalled();
  });

  it("rejects an invalid authenticated user ID", async () => {
    mockedRequireAuthenticatedUser.mockResolvedValue({
      id: "invalid",
      name: "Swathi",
      email: "swathi@example.com",
      role: "USER",
    } as never);

    await expect(getMyBooking(10)).rejects.toThrow(
      "Invalid authenticated user.",
    );

    expect(mockedFindFirst).not.toHaveBeenCalled();
  });
});
