import { beforeEach, describe, expect, it, vi } from "vitest";

import { prisma } from "@/lib/db/prisma";
import { requireAuthenticatedUser } from "@/features/auth/security/authorization";
import { createBooking } from "@/features/bookings/services/create-booking.service";

vi.mock("node:crypto", () => ({
  randomUUID: vi.fn().mockReturnValue("test-ticket-code"),
}));

vi.mock("@/features/auth/security/authorization", () => ({
  requireAuthenticatedUser: vi.fn(),
}));

vi.mock("@/lib/db/prisma", () => ({
  prisma: {
    $transaction: vi.fn(),
  },
}));

const mockedRequireAuthenticatedUser = vi.mocked(requireAuthenticatedUser);

/*
 * Prisma $transaction has multiple overloads.
 * For this unit test we intentionally simplify its mock type.
 */
type TransactionCallback = (
  transaction: typeof transactionClient,
) => Promise<unknown>;

type TransactionMock = {
  mockImplementation: (
    implementation: (callback: TransactionCallback) => Promise<unknown>,
  ) => void;
};

const mockedTransaction = vi.mocked(
  prisma.$transaction,
) as unknown as TransactionMock;

const queryRaw = vi.fn();
const bookingFindUnique = vi.fn();
const bookingAggregate = vi.fn();
const bookingCreate = vi.fn();
const ticketCreateMany = vi.fn();

const transactionClient = {
  $queryRaw: queryRaw,

  booking: {
    findUnique: bookingFindUnique,
    aggregate: bookingAggregate,
    create: bookingCreate,
  },

  ticket: {
    createMany: ticketCreateMany,
  },
};

describe("createBooking", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    mockedRequireAuthenticatedUser.mockResolvedValue({
      id: "3",
      name: "Swathi",
      email: "swathi@example.com",
      role: "USER",
    } as never);

    /*
     * Execute the interactive transaction callback using
     * our mocked transaction client.
     */
    mockedTransaction.mockImplementation(
      async (
        callback: (transaction: typeof transactionClient) => Promise<unknown>,
      ) => {
        return callback(transactionClient);
      },
    );

    /*
     * Default event:
     * capacity = 100
     * already booked = 20
     * remaining = 80
     */
    queryRaw.mockResolvedValue([
      {
        id: 5,
        status: "PUBLISHED",
        capacity: 100,
      },
    ]);

    bookingFindUnique.mockResolvedValue(null);

    bookingAggregate.mockResolvedValue({
      _sum: {
        quantity: 20,
      },
    });

    bookingCreate.mockResolvedValue({
      id: 10,
      userId: 3,
      eventId: 5,
      quantity: 2,
      status: "CONFIRMED",
      bookedAt: new Date(),
      createdAt: new Date(),
    });

    ticketCreateMany.mockResolvedValue({
      count: 2,
    });
  });

  it("creates a confirmed booking and tickets", async () => {
    const result = await createBooking({
      eventId: 5,
      quantity: 2,
    });

    expect(mockedRequireAuthenticatedUser).toHaveBeenCalledOnce();

    expect(bookingFindUnique).toHaveBeenCalledWith({
      where: {
        userId_eventId: {
          userId: 3,
          eventId: 5,
        },
      },

      select: {
        id: true,
        status: true,
      },
    });

    expect(bookingAggregate).toHaveBeenCalledWith({
      where: {
        eventId: 5,
        status: "CONFIRMED",
      },

      _sum: {
        quantity: true,
      },
    });

    expect(bookingCreate).toHaveBeenCalledWith({
      data: {
        userId: 3,
        eventId: 5,
        quantity: 2,
        status: "CONFIRMED",
      },

      select: {
        id: true,
        userId: true,
        eventId: true,
        quantity: true,
        status: true,
        bookedAt: true,
        createdAt: true,
      },
    });

    expect(ticketCreateMany).toHaveBeenCalledOnce();

    const ticketCreateCall = ticketCreateMany.mock.calls[0][0];

    expect(ticketCreateCall.data).toHaveLength(2);

    expect(ticketCreateCall.data[0]).toEqual({
      bookingId: 10,
      ticketCode: "EVT-TEST-TICKET-CODE",
      status: "ACTIVE",
    });

    expect(result.booking.status).toBe("CONFIRMED");

    expect(result.ticketCount).toBe(2);

    expect(result.remainingCapacity).toBe(78);
  });

  it("creates one ticket for each booked seat", async () => {
    bookingCreate.mockResolvedValue({
      id: 11,
      userId: 3,
      eventId: 5,
      quantity: 4,
      status: "CONFIRMED",
      bookedAt: new Date(),
      createdAt: new Date(),
    });

    ticketCreateMany.mockResolvedValue({
      count: 4,
    });

    const result = await createBooking({
      eventId: 5,
      quantity: 4,
    });

    const createManyInput = ticketCreateMany.mock.calls[0][0];

    expect(createManyInput.data).toHaveLength(4);

    expect(result.ticketCount).toBe(4);
  });

  it("rejects an event that does not exist", async () => {
    queryRaw.mockResolvedValue([]);

    await expect(
      createBooking({
        eventId: 999,
        quantity: 1,
      }),
    ).rejects.toThrow("Event not found.");

    expect(bookingCreate).not.toHaveBeenCalled();

    expect(ticketCreateMany).not.toHaveBeenCalled();
  });

  it("rejects a non-published event", async () => {
    queryRaw.mockResolvedValue([
      {
        id: 5,
        status: "DRAFT",
        capacity: 100,
      },
    ]);

    await expect(
      createBooking({
        eventId: 5,
        quantity: 1,
      }),
    ).rejects.toThrow("This event is not available for booking.");

    expect(bookingCreate).not.toHaveBeenCalled();
  });

  it("rejects a duplicate booking", async () => {
    bookingFindUnique.mockResolvedValue({
      id: 20,
      status: "CONFIRMED",
    });

    await expect(
      createBooking({
        eventId: 5,
        quantity: 1,
      }),
    ).rejects.toThrow("You already have a booking for this event.");

    expect(bookingAggregate).not.toHaveBeenCalled();

    expect(bookingCreate).not.toHaveBeenCalled();
  });

  it("rejects a sold-out event", async () => {
    bookingAggregate.mockResolvedValue({
      _sum: {
        quantity: 100,
      },
    });

    await expect(
      createBooking({
        eventId: 5,
        quantity: 1,
      }),
    ).rejects.toThrow("This event is sold out.");

    expect(bookingCreate).not.toHaveBeenCalled();
  });

  it("rejects quantity greater than remaining capacity", async () => {
    queryRaw.mockResolvedValue([
      {
        id: 5,
        status: "PUBLISHED",
        capacity: 25,
      },
    ]);

    bookingAggregate.mockResolvedValue({
      _sum: {
        quantity: 20,
      },
    });

    await expect(
      createBooking({
        eventId: 5,
        quantity: 6,
      }),
    ).rejects.toThrow("Only 5 tickets remaining.");

    expect(bookingCreate).not.toHaveBeenCalled();
  });

  it("rejects an invalid authenticated user ID", async () => {
    mockedRequireAuthenticatedUser.mockResolvedValue({
      id: "invalid",
      name: "Swathi",
      email: "swathi@example.com",
      role: "USER",
    } as never);

    await expect(
      createBooking({
        eventId: 5,
        quantity: 1,
      }),
    ).rejects.toThrow("Invalid authenticated user.");

    expect(mockedTransaction).not.toHaveBeenCalled();
  });

  it("rejects invalid quantity before authentication", async () => {
    await expect(
      createBooking({
        eventId: 5,
        quantity: 11,
      }),
    ).rejects.toThrow();

    expect(mockedRequireAuthenticatedUser).not.toHaveBeenCalled();

    expect(mockedTransaction).not.toHaveBeenCalled();
  });

  it("propagates ticket creation failure from the transaction", async () => {
    ticketCreateMany.mockRejectedValue(new Error("Ticket creation failed"));

    await expect(
      createBooking({
        eventId: 5,
        quantity: 2,
      }),
    ).rejects.toThrow("Ticket creation failed");

    expect(bookingCreate).toHaveBeenCalled();

    expect(ticketCreateMany).toHaveBeenCalled();
  });
});
