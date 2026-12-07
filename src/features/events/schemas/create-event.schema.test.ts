import { describe, expect, it } from "vitest";

import { createEventSchema } from "@/features/events/schemas/create-event.schema";

const validEvent = {
  title: "Chennai Tech Meetup",
  description: "A community meetup for developers to learn and connect.",
  venue: "Chennai Trade Centre",
  startDateTime: "2026-12-05T10:00",
  endDateTime: "2026-12-05T13:00",
  capacity: "100",
  categoryId: "1",
};

describe("createEventSchema", () => {
  it("accepts valid event data", () => {
    const result = createEventSchema.safeParse(validEvent);

    expect(result.success).toBe(true);
  });

  it("rejects a title shorter than 3 characters", () => {
    const result = createEventSchema.safeParse({
      ...validEvent,
      title: "Hi",
    });

    expect(result.success).toBe(false);
  });

  it("rejects a short description", () => {
    const result = createEventSchema.safeParse({
      ...validEvent,
      description: "Short",
    });

    expect(result.success).toBe(false);
  });

  it("rejects zero capacity", () => {
    const result = createEventSchema.safeParse({
      ...validEvent,
      capacity: "0",
    });

    expect(result.success).toBe(false);
  });

  it("rejects negative capacity", () => {
    const result = createEventSchema.safeParse({
      ...validEvent,
      capacity: "-10",
    });

    expect(result.success).toBe(false);
  });

  it("rejects an invalid category ID", () => {
    const result = createEventSchema.safeParse({
      ...validEvent,
      categoryId: "0",
    });

    expect(result.success).toBe(false);
  });

  it("rejects an end time before the start time", () => {
    const result = createEventSchema.safeParse({
      ...validEvent,
      startDateTime: "2026-12-05T13:00",
      endDateTime: "2026-12-05T10:00",
    });

    expect(result.success).toBe(false);
  });

  it("coerces capacity and category ID to numbers", () => {
    const result = createEventSchema.parse(validEvent);

    expect(result.capacity).toBe(100);
    expect(result.categoryId).toBe(1);
  });
});
