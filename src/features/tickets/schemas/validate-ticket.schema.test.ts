import { describe, expect, it } from "vitest";

import { validateTicketSchema } from "@/features/tickets/schemas/validate-ticket.schema";

describe("validateTicketSchema", () => {
  it("accepts valid ticket data", () => {
    const result = validateTicketSchema.safeParse({
      eventId: "5",
      ticketCode: "EVT-ABC123",
    });

    expect(result.success).toBe(true);
  });

  it("coerces eventId from string to number", () => {
    const result = validateTicketSchema.parse({
      eventId: "5",
      ticketCode: "EVT-ABC123",
    });

    expect(result.eventId).toBe(5);
  });

  it("trims the ticket code", () => {
    const result = validateTicketSchema.parse({
      eventId: 5,
      ticketCode: "  EVT-ABC123  ",
    });

    expect(result.ticketCode).toBe("EVT-ABC123");
  });

  it("rejects eventId 0", () => {
    const result = validateTicketSchema.safeParse({
      eventId: 0,
      ticketCode: "EVT-ABC123",
    });

    expect(result.success).toBe(false);
  });

  it("rejects a negative eventId", () => {
    const result = validateTicketSchema.safeParse({
      eventId: -1,
      ticketCode: "EVT-ABC123",
    });

    expect(result.success).toBe(false);
  });

  it("rejects a fractional eventId", () => {
    const result = validateTicketSchema.safeParse({
      eventId: 1.5,
      ticketCode: "EVT-ABC123",
    });

    expect(result.success).toBe(false);
  });

  it("rejects an empty ticket code", () => {
    const result = validateTicketSchema.safeParse({
      eventId: 5,
      ticketCode: "",
    });

    expect(result.success).toBe(false);
  });

  it("rejects a whitespace-only ticket code", () => {
    const result = validateTicketSchema.safeParse({
      eventId: 5,
      ticketCode: "   ",
    });

    expect(result.success).toBe(false);
  });

  it("rejects a ticket code longer than 100 characters", () => {
    const result = validateTicketSchema.safeParse({
      eventId: 5,
      ticketCode: "A".repeat(101),
    });

    expect(result.success).toBe(false);
  });
});
