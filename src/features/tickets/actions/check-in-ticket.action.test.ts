import { beforeEach, describe, expect, it, vi } from "vitest";

import { revalidatePath } from "next/cache";

import { requireAuthenticatedUser } from "@/features/auth/security/authorization";
import { checkInTicket } from "@/features/tickets/services/check-in-ticket.service";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { checkInTicketAction } from "@/features/tickets/actions/check-in-ticket.action";

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

vi.mock("@/features/auth/security/authorization", () => ({
  requireAuthenticatedUser: vi.fn(),
}));

vi.mock("@/features/tickets/services/check-in-ticket.service", () => ({
  checkInTicket: vi.fn(),
}));

vi.mock("@/lib/security/rate-limit", () => ({
  checkRateLimit: vi.fn(),
}));

const mockedAuth = vi.mocked(requireAuthenticatedUser);
const mockedRateLimit = vi.mocked(checkRateLimit);
const mockedCheckIn = vi.mocked(checkInTicket);
const mockedRevalidatePath = vi.mocked(revalidatePath);

const initialState = {
  success: false,
  message: "",
};

const createFormData = () => {
  const formData = new FormData();

  formData.set("eventId", "5");
  formData.set("ticketCode", "EVT-ABC123");

  return formData;
};

describe("checkInTicketAction", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    mockedAuth.mockResolvedValue({
      id: "3",
      name: "Swathi",
      email: "swathi@example.com",
      role: "ORGANIZER",
    } as never);

    mockedRateLimit.mockResolvedValue({
      success: true,
    } as never);

    mockedCheckIn.mockResolvedValue({
      id: 20,
      ticketCode: "EVT-ABC123",
      status: "USED",
      issuedAt: new Date(),

      booking: {
        id: 30,
        quantity: 1,

        user: {
          id: 4,
          name: "Attendee",
          email: "attendee@example.com",
        },

        event: {
          id: 5,
          title: "Eventora Conference",
        },
      },
    } as never);
  });

  it("checks rate limit before checking in a ticket", async () => {
    const result = await checkInTicketAction(initialState, createFormData());

    expect(mockedAuth).toHaveBeenCalledOnce();

    expect(mockedRateLimit).toHaveBeenCalledWith("checkIn", "3");

    expect(mockedCheckIn).toHaveBeenCalledWith({
      eventId: "5",
      ticketCode: "EVT-ABC123",
    });

    expect(result.success).toBe(true);
    expect(result.message).toBe("Check-in successful.");
    expect(result.attendeeName).toBe("Attendee");

    expect(mockedRevalidatePath).toHaveBeenCalledWith(
      "/organizer/events/5/check-in",
    );
  });

  it("rejects check-in when rate limit is exceeded", async () => {
    mockedRateLimit.mockRejectedValue(
      new Error("Too many requests. Please try again later."),
    );

    const result = await checkInTicketAction(initialState, createFormData());

    expect(result.success).toBe(false);
    expect(result.message).toBe("Too many requests. Please try again later.");

    expect(mockedCheckIn).not.toHaveBeenCalled();
    expect(mockedRevalidatePath).not.toHaveBeenCalled();
  });

  it("does not check in when Redis is unavailable", async () => {
    mockedRateLimit.mockRejectedValue(new Error("Redis unavailable"));

    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    try {
      const result = await checkInTicketAction(initialState, createFormData());

      expect(result.success).toBe(false);
      expect(result.message).toBe(
        "Unable to validate this ticket. Please try again.",
      );

      expect(mockedCheckIn).not.toHaveBeenCalled();
      expect(mockedRevalidatePath).not.toHaveBeenCalled();
    } finally {
      consoleSpy.mockRestore();
    }
  });

  it("rejects unauthenticated check-in requests", async () => {
    mockedAuth.mockRejectedValue(new Error("Unauthenticated"));

    const result = await checkInTicketAction(initialState, createFormData());

    expect(result.success).toBe(false);
    expect(result.message).toBe("Please log in to check in tickets.");

    expect(mockedRateLimit).not.toHaveBeenCalled();
    expect(mockedCheckIn).not.toHaveBeenCalled();
  });
});
