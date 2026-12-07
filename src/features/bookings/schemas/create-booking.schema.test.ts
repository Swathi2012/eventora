import { describe, expect, it } from "vitest";

import { createBookingSchema } from "@/features/bookings/schemas/create-booking.schema";

describe("createBookingSchema", () => {
  it("accepts a valid booking", () => {
    const result = createBookingSchema.safeParse({
      eventId: "1",
      quantity: "2",
    });

    expect(result.success).toBe(true);
  });

  it("converts form values to numbers", () => {
    const result = createBookingSchema.parse({
      eventId: "3",
      quantity: "5",
    });

    expect(result.eventId).toBe(3);
    expect(result.quantity).toBe(5);
  });

  it("accepts minimum quantity 1", () => {
    const result = createBookingSchema.safeParse({
      eventId: 1,
      quantity: 1,
    });

    expect(result.success).toBe(true);
  });

  it("accepts maximum quantity 10", () => {
    const result = createBookingSchema.safeParse({
      eventId: 1,
      quantity: 10,
    });

    expect(result.success).toBe(true);
  });

  it("rejects quantity 0", () => {
    const result = createBookingSchema.safeParse({
      eventId: 1,
      quantity: 0,
    });

    expect(result.success).toBe(false);
  });

  it("rejects negative quantity", () => {
    const result = createBookingSchema.safeParse({
      eventId: 1,
      quantity: -1,
    });

    expect(result.success).toBe(false);
  });

  it("rejects quantity greater than 10", () => {
    const result = createBookingSchema.safeParse({
      eventId: 1,
      quantity: 11,
    });

    expect(result.success).toBe(false);
  });

  it("rejects fractional quantity", () => {
    const result = createBookingSchema.safeParse({
      eventId: 1,
      quantity: 2.5,
    });

    expect(result.success).toBe(false);
  });

  it("rejects event ID 0", () => {
    const result = createBookingSchema.safeParse({
      eventId: 0,
      quantity: 1,
    });

    expect(result.success).toBe(false);
  });

  it("rejects negative event ID", () => {
    const result = createBookingSchema.safeParse({
      eventId: -1,
      quantity: 1,
    });

    expect(result.success).toBe(false);
  });
});
