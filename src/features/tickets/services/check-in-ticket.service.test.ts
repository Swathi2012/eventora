import { beforeEach, describe, expect, it, vi } from "vitest";

import { prisma } from "@/lib/db/prisma";
import { getTicketForCheckIn } from "@/features/tickets/services/get-ticket-for-check-in.service";
import { checkInTicket } from "@/features/tickets/services/check-in-ticket.service";

vi.mock("@/lib/db/prisma", () => ({
  prisma: {
    ticket: {
      updateMany: vi.fn(),
      findUnique: vi.fn(),
    },
  },
}));

vi.mock("@/features/tickets/services/get-ticket-for-check-in.service", () => ({
  getTicketForCheckIn: vi.fn(),
}));

const mockedGetTicket = vi.mocked(getTicketForCheckIn);

const mockedUpdateMany = vi.mocked(prisma.ticket.updateMany);

const mockedFindUnique = vi.mocked(prisma.ticket.findUnique);

const createTicket = (
  ticketStatus: "ACTIVE" | "USED" | "CANCELLED",
  bookingStatus: "CONFIRMED" | "CANCELLED" = "CONFIRMED",
) =>
  ({
    id: 20,
    ticketCode: "EVT-ABC123",
    status: ticketStatus,
    issuedAt: new Date(),

    booking: {
      id: 30,
      status: bookingStatus,
      quantity: 1,

      user: {
        id: 3,
        name: "Swathi",
        email: "swathi@example.com",
      },

      event: {
        id: 5,
        title: "Eventora Conference",
        organizerId: 10,
      },
    },
  }) as never;

describe("checkInTicket", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("changes an ACTIVE ticket to USED", async () => {
    mockedGetTicket.mockResolvedValue(createTicket("ACTIVE"));

    mockedUpdateMany.mockResolvedValue({
      count: 1,
    });

    mockedFindUnique.mockResolvedValue({
      id: 20,
      ticketCode: "EVT-ABC123",
      status: "USED",
      issuedAt: new Date(),

      booking: {
        id: 30,
        quantity: 1,

        user: {
          id: 3,
          name: "Swathi",
          email: "swathi@example.com",
        },

        event: {
          id: 5,
          title: "Eventora Conference",
        },
      },
    } as never);

    const result = await checkInTicket({
      eventId: 5,
      ticketCode: "EVT-ABC123",
    });

    expect(mockedUpdateMany).toHaveBeenCalledWith({
      where: {
        id: 20,
        status: "ACTIVE",
      },

      data: {
        status: "USED",
      },
    });

    expect(result.status).toBe("USED");
  });

  it("rejects a cancelled booking", async () => {
    mockedGetTicket.mockResolvedValue(createTicket("ACTIVE", "CANCELLED"));

    await expect(
      checkInTicket({
        eventId: 5,
        ticketCode: "EVT-ABC123",
      }),
    ).rejects.toThrow("This booking has been cancelled.");

    expect(mockedUpdateMany).not.toHaveBeenCalled();
  });

  it("rejects a cancelled ticket", async () => {
    mockedGetTicket.mockResolvedValue(createTicket("CANCELLED"));

    await expect(
      checkInTicket({
        eventId: 5,
        ticketCode: "EVT-ABC123",
      }),
    ).rejects.toThrow("Cancelled tickets cannot be used.");

    expect(mockedUpdateMany).not.toHaveBeenCalled();
  });

  it("rejects an already-used ticket", async () => {
    mockedGetTicket.mockResolvedValue(createTicket("USED"));

    await expect(
      checkInTicket({
        eventId: 5,
        ticketCode: "EVT-ABC123",
      }),
    ).rejects.toThrow("Ticket has already been used.");

    expect(mockedUpdateMany).not.toHaveBeenCalled();
  });

  it("rejects a concurrent duplicate check-in", async () => {
    /*
     * Initial lookup saw ACTIVE, but another request
     * changed the row before our conditional update.
     */
    mockedGetTicket.mockResolvedValue(createTicket("ACTIVE"));

    mockedUpdateMany.mockResolvedValue({
      count: 0,
    });

    await expect(
      checkInTicket({
        eventId: 5,
        ticketCode: "EVT-ABC123",
      }),
    ).rejects.toThrow("Ticket has already been used.");

    expect(mockedFindUnique).not.toHaveBeenCalled();
  });

  it("rejects invalid input before ticket lookup", async () => {
    await expect(
      checkInTicket({
        eventId: 0,
        ticketCode: "",
      }),
    ).rejects.toThrow();

    expect(mockedGetTicket).not.toHaveBeenCalled();

    expect(mockedUpdateMany).not.toHaveBeenCalled();
  });

  it("rejects when the updated ticket cannot be retrieved", async () => {
    mockedGetTicket.mockResolvedValue(createTicket("ACTIVE"));

    mockedUpdateMany.mockResolvedValue({
      count: 1,
    });

    mockedFindUnique.mockResolvedValue(null);

    await expect(
      checkInTicket({
        eventId: 5,
        ticketCode: "EVT-ABC123",
      }),
    ).rejects.toThrow("Unable to retrieve checked-in ticket.");
  });
});
