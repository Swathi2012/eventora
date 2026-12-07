import { beforeEach, describe, expect, it, vi } from "vitest";

import { prisma } from "@/lib/db/prisma";
import { requireRole } from "@/features/auth/security/authorization";
import { getAllBookings } from "@/features/bookings/services/get-all-bookings.service";

vi.mock("@/features/auth/security/authorization", () => ({
  requireRole: vi.fn(),
}));

vi.mock("@/lib/db/prisma", () => ({
  prisma: {
    booking: {
      findMany: vi.fn(),
    },
  },
}));

const mockedRequireRole = vi.mocked(requireRole);

const mockedFindMany = vi.mocked(prisma.booking.findMany);

describe("getAllBookings", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("allows ADMIN to retrieve all bookings", async () => {
    mockedRequireRole.mockResolvedValue({
      id: 1,
      name: "Admin",
      email: "admin@example.com",
      role: "ADMIN",
    });

    mockedFindMany.mockResolvedValue([]);

    const result = await getAllBookings();

    expect(mockedRequireRole).toHaveBeenCalledWith(["ADMIN"]);

    expect(mockedFindMany).toHaveBeenCalledWith({
      select: {
        id: true,
        quantity: true,
        status: true,
        bookedAt: true,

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
            status: true,
            venue: true,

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
            status: true,
          },
        },
      },

      orderBy: {
        bookedAt: "desc",
      },
    });

    expect(result).toEqual([]);
  });

  it("does not query bookings when ADMIN authorization fails", async () => {
    mockedRequireRole.mockRejectedValue(new Error("Forbidden"));

    await expect(getAllBookings()).rejects.toThrow("Forbidden");

    expect(mockedFindMany).not.toHaveBeenCalled();
  });
});
