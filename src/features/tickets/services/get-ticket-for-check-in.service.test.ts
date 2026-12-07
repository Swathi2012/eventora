import { beforeEach, describe, expect, it, vi } from "vitest";

import { prisma } from "@/lib/db/prisma";
import { getOwnedEvent } from "@/features/events/services/get-owned-event.service";
import { getTicketForCheckIn } from "@/features/tickets/services/get-ticket-for-check-in.service";

vi.mock("@/lib/db/prisma", () => ({
  prisma: {
    ticket: {
      findFirst: vi.fn(),
    },
  },
}));

vi.mock("@/features/events/services/get-owned-event.service", () => ({
  getOwnedEvent: vi.fn(),
}));

const mockedGetOwnedEvent = vi.mocked(getOwnedEvent);

const mockedFindFirst = vi.mocked(prisma.ticket.findFirst);

describe("getTicketForCheckIn", () => {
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

  it("returns a ticket belonging to the owned event", async () => {
    mockedFindFirst.mockResolvedValue({
      id: 20,
      ticketCode: "EVT-ABC123",
      status: "ACTIVE",
      issuedAt: new Date(),

      booking: {
        id: 30,
        status: "CONFIRMED",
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
    } as never);

    const ticket = await getTicketForCheckIn(5, "EVT-ABC123");

    expect(mockedGetOwnedEvent).toHaveBeenCalledWith(5);

    expect(mockedFindFirst).toHaveBeenCalledWith({
      where: {
        ticketCode: "EVT-ABC123",

        booking: {
          eventId: 5,
        },
      },

      select: {
        id: true,
        ticketCode: true,
        status: true,
        issuedAt: true,

        booking: {
          select: {
            id: true,
            status: true,
            quantity: true,

            user: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },

            event: {
              select: {
                id: true,
                title: true,
                organizerId: true,
              },
            },
          },
        },
      },
    });

    expect(ticket.id).toBe(20);
    expect(ticket.status).toBe("ACTIVE");
  });

  it("trims the ticket code before lookup", async () => {
    mockedFindFirst.mockResolvedValue({
      id: 20,
      ticketCode: "EVT-ABC123",
      status: "ACTIVE",
    } as never);

    await getTicketForCheckIn(5, "  EVT-ABC123  ");

    expect(mockedFindFirst).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          ticketCode: "EVT-ABC123",

          booking: {
            eventId: 5,
          },
        },
      }),
    );
  });

  it("rejects a ticket that is not for the event", async () => {
    mockedFindFirst.mockResolvedValue(null);

    await expect(getTicketForCheckIn(5, "EVT-OTHER-EVENT")).rejects.toThrow(
      "Ticket not found for this event.",
    );
  });

  it("propagates organizer ownership denial", async () => {
    mockedGetOwnedEvent.mockRejectedValue(
      new Error("Event not found or access denied."),
    );

    await expect(getTicketForCheckIn(5, "EVT-ABC123")).rejects.toThrow(
      "Event not found or access denied.",
    );

    expect(mockedFindFirst).not.toHaveBeenCalled();
  });

  it("rejects an invalid event ID", async () => {
    await expect(getTicketForCheckIn(0, "EVT-ABC123")).rejects.toThrow(
      "Invalid event.",
    );

    expect(mockedGetOwnedEvent).not.toHaveBeenCalled();

    expect(mockedFindFirst).not.toHaveBeenCalled();
  });

  it("rejects an empty ticket code", async () => {
    await expect(getTicketForCheckIn(5, "   ")).rejects.toThrow(
      "Ticket code is required.",
    );

    expect(mockedGetOwnedEvent).not.toHaveBeenCalled();

    expect(mockedFindFirst).not.toHaveBeenCalled();
  });
});
