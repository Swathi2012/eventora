import { beforeEach, describe, expect, it, vi } from "vitest";

import { prisma } from "@/lib/db/prisma";
import { getOwnedEvent } from "@/features/events/services/get-owned-event.service";
import { changeEventStatus } from "@/features/events/services/change-event-status.service";

vi.mock("@/lib/db/prisma", () => ({
  prisma: {
    event: {
      update: vi.fn(),
    },
  },
}));

vi.mock("@/features/events/services/get-owned-event.service", () => ({
  getOwnedEvent: vi.fn(),
}));

const mockedGetOwnedEvent = vi.mocked(getOwnedEvent);
const mockedUpdate = vi.mocked(prisma.event.update);

const createEvent = (
  status: "DRAFT" | "PUBLISHED" | "COMPLETED" | "CANCELLED",
) =>
  ({
    id: 1,
    title: "Chennai Meetup",
    description: "Developer community meetup.",
    venue: "Chennai",
    startDateTime: new Date("2026-12-05T10:00:00"),
    endDateTime: new Date("2026-12-05T13:00:00"),
    capacity: 100,
    status,
    categoryId: 1,
    organizerId: 10,
    createdAt: new Date(),
    updatedAt: new Date(),
    category: {
      id: 1,
      name: "Technology",
    },
  }) as never;

describe("changeEventStatus", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("allows DRAFT to PUBLISHED", async () => {
    mockedGetOwnedEvent.mockResolvedValue(createEvent("DRAFT"));

    mockedUpdate.mockResolvedValue({
      id: 1,
      title: "Chennai Meetup",
      status: "PUBLISHED",
      organizerId: 10,
      updatedAt: new Date(),
    } as never);

    const result = await changeEventStatus({
      eventId: 1,
      status: "PUBLISHED",
    });

    expect(result.status).toBe("PUBLISHED");

    expect(mockedUpdate).toHaveBeenCalledWith({
      where: {
        id: 1,
      },
      data: {
        status: "PUBLISHED",
      },
      select: {
        id: true,
        title: true,
        status: true,
        organizerId: true,
        updatedAt: true,
      },
    });
  });

  it("allows DRAFT to CANCELLED", async () => {
    mockedGetOwnedEvent.mockResolvedValue(createEvent("DRAFT"));

    mockedUpdate.mockResolvedValue({
      id: 1,
      title: "Chennai Meetup",
      status: "CANCELLED",
      organizerId: 10,
      updatedAt: new Date(),
    } as never);

    const result = await changeEventStatus({
      eventId: 1,
      status: "CANCELLED",
    });

    expect(result.status).toBe("CANCELLED");
  });

  it("allows PUBLISHED to COMPLETED", async () => {
    mockedGetOwnedEvent.mockResolvedValue(createEvent("PUBLISHED"));

    mockedUpdate.mockResolvedValue({
      id: 1,
      title: "Chennai Meetup",
      status: "COMPLETED",
      organizerId: 10,
      updatedAt: new Date(),
    } as never);

    const result = await changeEventStatus({
      eventId: 1,
      status: "COMPLETED",
    });

    expect(result.status).toBe("COMPLETED");
  });

  it("allows PUBLISHED to CANCELLED", async () => {
    mockedGetOwnedEvent.mockResolvedValue(createEvent("PUBLISHED"));

    mockedUpdate.mockResolvedValue({
      id: 1,
      title: "Chennai Meetup",
      status: "CANCELLED",
      organizerId: 10,
      updatedAt: new Date(),
    } as never);

    const result = await changeEventStatus({
      eventId: 1,
      status: "CANCELLED",
    });

    expect(result.status).toBe("CANCELLED");
  });

  it("rejects DRAFT to COMPLETED", async () => {
    mockedGetOwnedEvent.mockResolvedValue(createEvent("DRAFT"));

    await expect(
      changeEventStatus({
        eventId: 1,
        status: "COMPLETED",
      }),
    ).rejects.toThrow("Cannot change event status from DRAFT to COMPLETED.");

    expect(mockedUpdate).not.toHaveBeenCalled();
  });

  it("rejects transitions from COMPLETED", async () => {
    mockedGetOwnedEvent.mockResolvedValue(createEvent("COMPLETED"));

    await expect(
      changeEventStatus({
        eventId: 1,
        status: "CANCELLED",
      }),
    ).rejects.toThrow(
      "Cannot change event status from COMPLETED to CANCELLED.",
    );

    expect(mockedUpdate).not.toHaveBeenCalled();
  });

  it("rejects transitions from CANCELLED", async () => {
    mockedGetOwnedEvent.mockResolvedValue(createEvent("CANCELLED"));

    await expect(
      changeEventStatus({
        eventId: 1,
        status: "PUBLISHED",
      }),
    ).rejects.toThrow();

    expect(mockedUpdate).not.toHaveBeenCalled();
  });

  it("rejects an invalid target status", async () => {
    await expect(
      changeEventStatus({
        eventId: 1,
        status: "DRAFT",
      }),
    ).rejects.toThrow();

    expect(mockedGetOwnedEvent).not.toHaveBeenCalled();
    expect(mockedUpdate).not.toHaveBeenCalled();
  });
});
