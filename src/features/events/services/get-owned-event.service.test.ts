import { beforeEach, describe, expect, it, vi } from "vitest";

import { prisma } from "@/lib/db/prisma";

import { getCurrentOrganizer } from "@/features/events/services/get-current-organizer.service";

import { getOwnedEvent } from "@/features/events/services/get-owned-event.service";

vi.mock("@/lib/db/prisma", () => ({
  prisma: {
    event: {
      findFirst: vi.fn(),
    },
  },
}));

vi.mock("@/features/events/services/get-current-organizer.service", () => ({
  getCurrentOrganizer: vi.fn(),
}));

const mockedGetCurrentOrganizer = vi.mocked(getCurrentOrganizer);

const mockedFindFirst = vi.mocked(prisma.event.findFirst);

describe("getOwnedEvent", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    mockedGetCurrentOrganizer.mockResolvedValue({
      id: 10,
      userId: 3,
      organizationName: "Swan Events",
      bio: null,
    });
  });

  it("returns an event owned by the current organizer", async () => {
    mockedFindFirst.mockResolvedValue({
      id: 1,
      title: "Chennai Tech Meetup",
      description: "Developer community meetup.",
      venue: "Chennai",
      startDateTime: new Date("2026-12-05T10:00:00"),
      endDateTime: new Date("2026-12-05T13:00:00"),
      capacity: 100,
      status: "DRAFT",
      categoryId: 1,
      organizerId: 10,
      createdAt: new Date(),
      updatedAt: new Date(),
      category: {
        id: 1,
        name: "Technology",
      },
    } as never);

    const event = await getOwnedEvent(1);

    expect(mockedFindFirst).toHaveBeenCalledWith({
      where: {
        id: 1,
        organizerId: 10,
      },
      select: {
        id: true,
        title: true,
        description: true,
        venue: true,
        startDateTime: true,
        endDateTime: true,
        capacity: true,
        status: true,
        categoryId: true,
        organizerId: true,
        createdAt: true,
        updatedAt: true,

        category: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    expect(event.id).toBe(1);
    expect(event.organizerId).toBe(10);
  });

  it("rejects an event not owned by the current organizer", async () => {
    mockedFindFirst.mockResolvedValue(null);

    await expect(getOwnedEvent(2)).rejects.toThrow(
      "Event not found or access denied.",
    );
  });

  it("rejects an invalid event ID", async () => {
    await expect(getOwnedEvent(0)).rejects.toThrow("Invalid event.");

    expect(mockedGetCurrentOrganizer).not.toHaveBeenCalled();

    expect(mockedFindFirst).not.toHaveBeenCalled();
  });

  it("rejects a negative event ID", async () => {
    await expect(getOwnedEvent(-1)).rejects.toThrow("Invalid event.");

    expect(mockedFindFirst).not.toHaveBeenCalled();
  });
});
