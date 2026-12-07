import { beforeEach, describe, expect, it, vi } from "vitest";

import { prisma } from "@/lib/db/prisma";
import { requireAuthenticatedUser } from "@/features/auth/security/authorization";
import { cancelBooking } from "@/features/bookings/services/cancel-booking.service";

vi.mock("@/features/auth/security/authorization", () => ({
  requireAuthenticatedUser: vi.fn(),
}));

vi.mock("@/lib/db/prisma", () => ({
  prisma: {
    $transaction: vi.fn(),
  },
}));

const mockedRequireAuthenticatedUser = vi.mocked(requireAuthenticatedUser);

const mockedTransaction = vi.mocked(prisma.$transaction);

const bookingFindFirst = vi.fn();
const bookingUpdate = vi.fn();
const ticketUpdateMany = vi.fn();

const transactionClient = {
  booking: {
    findFirst: bookingFindFirst,
    update: bookingUpdate,
  },

  ticket: {
    updateMany: ticketUpdateMany,
  },
};

describe("cancelBooking", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    mockedRequireAuthenticatedUser.mockResolvedValue({
      id: "3",
      name: "Swathi",
      email: "swathi@example.com",
      role: "USER",
    } as never);

    mockedTransaction.mockImplementation((async (
      callback: (transaction: typeof transactionClient) => Promise<unknown>,
    ) => {
      return callback(transactionClient);
    }) as never);
  });

  it("cancels the authenticated user's confirmed booking", async () => {
    bookingFindFirst.mockResolvedValue({
      id: 10,
      eventId: 5,
      quantity: 2,
      status: "CONFIRMED",
    });

    bookingUpdate.mockResolvedValue({
      id: 10,
      eventId: 5,
      quantity: 2,
      status: "CANCELLED",
      updatedAt: new Date(),
    });

    ticketUpdateMany.mockResolvedValue({
      count: 2,
    });

    const result = await cancelBooking(10);

    expect(bookingFindFirst).toHaveBeenCalledWith({
      where: {
        id: 10,
        userId: 3,
      },

      select: {
        id: true,
        eventId: true,
        quantity: true,
        status: true,
      },
    });

    expect(bookingUpdate).toHaveBeenCalledWith({
      where: {
        id: 10,
      },

      data: {
        status: "CANCELLED",
      },

      select: {
        id: true,
        eventId: true,
        quantity: true,
        status: true,
        updatedAt: true,
      },
    });

    expect(ticketUpdateMany).toHaveBeenCalledWith({
      where: {
        bookingId: 10,
        status: "ACTIVE",
      },

      data: {
        status: "CANCELLED",
      },
    });

    expect(result.status).toBe("CANCELLED");
  });

  it("rejects a booking not owned by the authenticated user", async () => {
    bookingFindFirst.mockResolvedValue(null);

    await expect(cancelBooking(99)).rejects.toThrow(
      "Booking not found or access denied.",
    );

    expect(bookingUpdate).not.toHaveBeenCalled();
    expect(ticketUpdateMany).not.toHaveBeenCalled();
  });

  it("rejects an already cancelled booking", async () => {
    bookingFindFirst.mockResolvedValue({
      id: 10,
      eventId: 5,
      quantity: 2,
      status: "CANCELLED",
    });

    await expect(cancelBooking(10)).rejects.toThrow(
      "Only confirmed bookings can be cancelled.",
    );

    expect(bookingUpdate).not.toHaveBeenCalled();
    expect(ticketUpdateMany).not.toHaveBeenCalled();
  });

  it("rejects an invalid booking ID", async () => {
    await expect(cancelBooking(0)).rejects.toThrow("Invalid booking.");

    expect(mockedRequireAuthenticatedUser).not.toHaveBeenCalled();

    expect(mockedTransaction).not.toHaveBeenCalled();
  });

  it("rejects an invalid authenticated user ID", async () => {
    mockedRequireAuthenticatedUser.mockResolvedValue({
      id: "invalid",
      name: "Swathi",
      email: "swathi@example.com",
      role: "USER",
    } as never);

    await expect(cancelBooking(10)).rejects.toThrow(
      "Invalid authenticated user.",
    );

    expect(mockedTransaction).not.toHaveBeenCalled();
  });

  it("rolls back when ticket cancellation fails", async () => {
    bookingFindFirst.mockResolvedValue({
      id: 10,
      eventId: 5,
      quantity: 2,
      status: "CONFIRMED",
    });

    bookingUpdate.mockResolvedValue({
      id: 10,
      eventId: 5,
      quantity: 2,
      status: "CANCELLED",
      updatedAt: new Date(),
    });

    ticketUpdateMany.mockRejectedValue(new Error("Ticket update failed"));

    await expect(cancelBooking(10)).rejects.toThrow("Ticket update failed");

    expect(bookingUpdate).toHaveBeenCalled();
    expect(ticketUpdateMany).toHaveBeenCalled();
  });
});
