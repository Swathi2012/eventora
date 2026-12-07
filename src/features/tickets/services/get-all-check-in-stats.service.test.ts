import { beforeEach, describe, expect, it, vi } from "vitest";

import { prisma } from "@/lib/db/prisma";
import { requireRole } from "@/features/auth/security/authorization";
import { getAllCheckInStats } from "@/features/tickets/services/get-all-check-in-stats.service";

vi.mock("@/features/auth/security/authorization", () => ({
  requireRole: vi.fn(),
}));

vi.mock("@/lib/db/prisma", () => ({
  prisma: {
    event: {
      findMany: vi.fn(),
    },
  },
}));

const mockedRequireRole = vi.mocked(requireRole);

const mockedFindMany = vi.mocked(prisma.event.findMany);

describe("getAllCheckInStats", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns check-in reporting for ADMIN", async () => {
    mockedRequireRole.mockResolvedValue({
      id: 1,
      name: "Admin",
      email: "admin@example.com",
      role: "ADMIN",
    });

    mockedFindMany.mockResolvedValue([
      {
        id: 5,
        title: "Eventora Conference",
        status: "PUBLISHED",
        capacity: 100,

        organizer: {
          organizationName: "Swan Events",
        },

        booking: [
          {
            status: "CONFIRMED",
            quantity: 3,

            ticket: [
              {
                status: "ACTIVE",
              },
              {
                status: "USED",
              },
              {
                status: "USED",
              },
            ],
          },

          {
            status: "CANCELLED",
            quantity: 2,

            ticket: [
              {
                status: "CANCELLED",
              },
              {
                status: "CANCELLED",
              },
            ],
          },
        ],
      },
    ] as never);

    const result = await getAllCheckInStats();

    expect(mockedRequireRole).toHaveBeenCalledWith(["ADMIN"]);

    expect(result).toHaveLength(1);

    expect(result[0]).toEqual({
      eventId: 5,
      title: "Eventora Conference",
      eventStatus: "PUBLISHED",
      organizationName: "Swan Events",
      capacity: 100,

      // Only CONFIRMED booking quantity counts.
      confirmedSeats: 3,

      activeTickets: 1,
      usedTickets: 2,
      cancelledTickets: 2,
    });
  });

  it("does not load reports when ADMIN authorization fails", async () => {
    mockedRequireRole.mockRejectedValue(new Error("Forbidden"));

    await expect(getAllCheckInStats()).rejects.toThrow("Forbidden");

    expect(mockedFindMany).not.toHaveBeenCalled();
  });

  it("returns an empty report when there are no events", async () => {
    mockedRequireRole.mockResolvedValue({
      id: 1,
      name: "Admin",
      email: "admin@example.com",
      role: "ADMIN",
    });

    mockedFindMany.mockResolvedValue([]);

    const result = await getAllCheckInStats();

    expect(result).toEqual([]);
  });
});
