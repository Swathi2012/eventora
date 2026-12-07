import { beforeEach, describe, expect, it, vi } from "vitest";

import { prisma } from "@/lib/db/prisma";
import { getPublishedEvent } from "@/features/events/services/get-published-event.service";

vi.mock("@/lib/db/prisma", () => ({
  prisma: {
    event: {
      findFirst: vi.fn(),
    },
  },
}));

const mockedFindFirst = vi.mocked(prisma.event.findFirst);

describe("getPublishedEvent", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns a PUBLISHED event", async () => {
    mockedFindFirst.mockResolvedValue({
      id: 1,
      title: "Eventora Tech Conference",
      description: "Technology conference for developers.",
      venue: "Chennai",
      startDateTime: new Date(),
      endDateTime: new Date(),
      capacity: 100,

      category: {
        id: 1,
        name: "Technology",
      },

      organizer: {
        organizationName: "Swan Events",
        bio: "Event organizer for Eventora",
      },
    } as never);

    const event = await getPublishedEvent(1);

    expect(mockedFindFirst).toHaveBeenCalledWith({
      where: {
        id: 1,
        status: "PUBLISHED",
      },

      select: {
        id: true,
        title: true,
        description: true,
        venue: true,
        startDateTime: true,
        endDateTime: true,
        capacity: true,

        category: {
          select: {
            id: true,
            name: true,
          },
        },

        organizer: {
          select: {
            organizationName: true,
            bio: true,
          },
        },
      },
    });

    expect(event.id).toBe(1);
  });

  it("rejects an event that is not publicly available", async () => {
    mockedFindFirst.mockResolvedValue(null);

    await expect(getPublishedEvent(2)).rejects.toThrow(
      "Published event not found.",
    );
  });

  it("rejects zero as an event ID", async () => {
    await expect(getPublishedEvent(0)).rejects.toThrow("Invalid event.");

    expect(mockedFindFirst).not.toHaveBeenCalled();
  });

  it("rejects a negative event ID", async () => {
    await expect(getPublishedEvent(-1)).rejects.toThrow("Invalid event.");

    expect(mockedFindFirst).not.toHaveBeenCalled();
  });
});
