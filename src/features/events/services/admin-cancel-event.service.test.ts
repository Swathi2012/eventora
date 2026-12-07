import { beforeEach, describe, expect, it, vi } from "vitest";

import { prisma } from "@/lib/db/prisma";
import { requireRole } from "@/features/auth/security/authorization";
import { adminCancelEvent } from "@/features/events/services/admin-cancel-event.service";

vi.mock("@/lib/db/prisma", () => ({
  prisma: {
    event: {
      findUnique: vi.fn(),
      update: vi.fn(),
    },
  },
}));

vi.mock("@/features/auth/security/authorization", () => ({
  requireRole: vi.fn(),
}));

const mockedRequireRole = vi.mocked(requireRole);
const mockedFindUnique = vi.mocked(prisma.event.findUnique);
const mockedUpdate = vi.mocked(prisma.event.update);

describe("adminCancelEvent", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    mockedRequireRole.mockResolvedValue({
      id: 3,
      name: "Admin",
      email: "admin@example.com",
      role: "ADMIN",
    });
  });

  it("allows ADMIN to cancel a DRAFT event", async () => {
    mockedFindUnique.mockResolvedValue({
      id: 1,
      status: "DRAFT",
    } as never);

    mockedUpdate.mockResolvedValue({
      id: 1,
      title: "Eventora Meetup",
      status: "CANCELLED",
      organizerId: 1,
      updatedAt: new Date(),
    } as never);

    const result = await adminCancelEvent(1);

    expect(mockedRequireRole).toHaveBeenCalledWith(["ADMIN"]);

    expect(mockedUpdate).toHaveBeenCalledWith({
      where: {
        id: 1,
      },
      data: {
        status: "CANCELLED",
      },
      select: {
        id: true,
        title: true,
        status: true,
        organizerId: true,
        updatedAt: true,
      },
    });

    expect(result.status).toBe("CANCELLED");
  });

  it("allows ADMIN to cancel a PUBLISHED event", async () => {
    mockedFindUnique.mockResolvedValue({
      id: 2,
      status: "PUBLISHED",
    } as never);

    mockedUpdate.mockResolvedValue({
      id: 2,
      title: "Published Event",
      status: "CANCELLED",
      organizerId: 1,
      updatedAt: new Date(),
    } as never);

    const result = await adminCancelEvent(2);

    expect(result.status).toBe("CANCELLED");
  });

  it("rejects cancellation of a COMPLETED event", async () => {
    mockedFindUnique.mockResolvedValue({
      id: 3,
      status: "COMPLETED",
    } as never);

    await expect(adminCancelEvent(3)).rejects.toThrow(
      "Completed or cancelled events cannot be cancelled.",
    );

    expect(mockedUpdate).not.toHaveBeenCalled();
  });

  it("rejects cancellation of an already CANCELLED event", async () => {
    mockedFindUnique.mockResolvedValue({
      id: 4,
      status: "CANCELLED",
    } as never);

    await expect(adminCancelEvent(4)).rejects.toThrow(
      "Completed or cancelled events cannot be cancelled.",
    );

    expect(mockedUpdate).not.toHaveBeenCalled();
  });

  it("rejects an event that does not exist", async () => {
    mockedFindUnique.mockResolvedValue(null);

    await expect(adminCancelEvent(999)).rejects.toThrow("Event not found.");

    expect(mockedUpdate).not.toHaveBeenCalled();
  });

  it("rejects an invalid event ID", async () => {
    await expect(adminCancelEvent(0)).rejects.toThrow("Invalid event.");

    expect(mockedFindUnique).not.toHaveBeenCalled();
    expect(mockedUpdate).not.toHaveBeenCalled();
  });

  it("rejects cancellation when ADMIN authorization fails", async () => {
    mockedRequireRole.mockRejectedValue(new Error("Forbidden"));

    await expect(adminCancelEvent(1)).rejects.toThrow("Forbidden");

    expect(mockedFindUnique).not.toHaveBeenCalled();
    expect(mockedUpdate).not.toHaveBeenCalled();
  });
});
