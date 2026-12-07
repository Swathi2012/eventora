import { beforeEach, describe, expect, it, vi } from "vitest";

import { prisma } from "@/lib/db/prisma";
import { requireRole } from "@/features/auth/security/authorization";
import { getAdminDashboard } from "@/features/admin/services/get-admin-dashboard.service";

vi.mock("@/features/auth/security/authorization", () => ({
  requireRole: vi.fn(),
}));

vi.mock("@/lib/db/prisma", () => ({
  prisma: {
    user: { count: vi.fn() },
    organizer: { count: vi.fn() },
    event: { count: vi.fn() },
    booking: { count: vi.fn() },
    ticket: { count: vi.fn() },
  },
}));

const mockedRequireRole = vi.mocked(requireRole);

const mockedUserCount = vi.mocked(prisma.user.count);
const mockedOrganizerCount = vi.mocked(prisma.organizer.count);
const mockedEventCount = vi.mocked(prisma.event.count);
const mockedBookingCount = vi.mocked(prisma.booking.count);
const mockedTicketCount = vi.mocked(prisma.ticket.count);

describe("getAdminDashboard", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    mockedRequireRole.mockResolvedValue({
      id: 1,
      name: "Admin",
      email: "admin@example.com",
      role: "ADMIN",
    });

    mockedUserCount.mockResolvedValue(20);
    mockedOrganizerCount.mockResolvedValue(5);

    mockedEventCount.mockResolvedValueOnce(10).mockResolvedValueOnce(6);

    mockedBookingCount.mockResolvedValueOnce(15).mockResolvedValueOnce(12);

    mockedTicketCount.mockResolvedValueOnce(25).mockResolvedValueOnce(8);
  });

  it("returns global statistics for ADMIN", async () => {
    const result = await getAdminDashboard();

    expect(result).toEqual({
      totalUsers: 20,
      totalOrganizers: 5,
      totalEvents: 10,
      publishedEvents: 6,
      totalBookings: 15,
      confirmedBookings: 12,
      totalTickets: 25,
      checkedInTickets: 8,
    });

    expect(mockedRequireRole).toHaveBeenCalledWith(["ADMIN"]);
  });

  it("rejects unauthorized access", async () => {
    mockedRequireRole.mockRejectedValue(new Error("Forbidden"));

    await expect(getAdminDashboard()).rejects.toThrow("Forbidden");

    expect(mockedUserCount).not.toHaveBeenCalled();
    expect(mockedEventCount).not.toHaveBeenCalled();
    expect(mockedBookingCount).not.toHaveBeenCalled();
    expect(mockedTicketCount).not.toHaveBeenCalled();
  });

  it("returns zero statistics when database is empty", async () => {
    mockedUserCount.mockResolvedValue(0);
    mockedOrganizerCount.mockResolvedValue(0);
    mockedEventCount.mockReset().mockResolvedValue(0);
    mockedBookingCount.mockReset().mockResolvedValue(0);
    mockedTicketCount.mockReset().mockResolvedValue(0);

    const result = await getAdminDashboard();

    expect(result.totalUsers).toBe(0);
    expect(result.totalEvents).toBe(0);
    expect(result.totalBookings).toBe(0);
    expect(result.checkedInTickets).toBe(0);
  });
});
