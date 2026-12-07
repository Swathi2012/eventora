import { beforeEach, describe, expect, it, vi } from "vitest";

import { revalidatePath } from "next/cache";

import { requireAuthenticatedUser } from "@/features/auth/security/authorization";
import { createBooking } from "@/features/bookings/services/create-booking.service";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { createBookingAction } from "@/features/bookings/actions/create-booking.action";

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

vi.mock("@/features/auth/security/authorization", () => ({
  requireAuthenticatedUser: vi.fn(),
}));

vi.mock("@/features/bookings/services/create-booking.service", () => ({
  createBooking: vi.fn(),
}));

vi.mock("@/lib/security/rate-limit", () => ({
  checkRateLimit: vi.fn(),
}));

const mockedAuth = vi.mocked(requireAuthenticatedUser);
const mockedRateLimit = vi.mocked(checkRateLimit);
const mockedCreateBooking = vi.mocked(createBooking);
const mockedRevalidatePath = vi.mocked(revalidatePath);

const initialState = {
  success: false,
  message: "",
};

const createFormData = () => {
  const formData = new FormData();

  formData.set("eventId", "5");
  formData.set("quantity", "2");

  return formData;
};

describe("createBookingAction", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    mockedAuth.mockResolvedValue({
      id: "3",
      name: "Swathi",
      email: "swathi@example.com",
      role: "USER",
    } as never);

    mockedRateLimit.mockResolvedValue({
      success: true,
    } as never);

    mockedCreateBooking.mockResolvedValue({
      booking: {
        id: 10,
        eventId: 5,
        userId: 3,
        quantity: 2,
        status: "CONFIRMED",
        bookedAt: new Date(),
        createdAt: new Date(),
      },
      ticketCount: 2,
      remainingCapacity: 98,
    } as never);
  });

  it("checks rate limit before creating a booking", async () => {
    const result = await createBookingAction(initialState, createFormData());

    expect(mockedAuth).toHaveBeenCalledOnce();

    expect(mockedRateLimit).toHaveBeenCalledWith("booking", "3");

    expect(mockedCreateBooking).toHaveBeenCalledWith({
      eventId: "5",
      quantity: "2",
    });

    expect(result.success).toBe(true);
    expect(result.message).toContain("2 tickets created successfully");

    expect(mockedRevalidatePath).toHaveBeenCalledWith("/events/5");

    expect(mockedRevalidatePath).toHaveBeenCalledWith("/my-bookings");
  });

  it("rejects booking when rate limit is exceeded", async () => {
    mockedRateLimit.mockRejectedValue(
      new Error("Too many requests. Please try again later."),
    );

    const result = await createBookingAction(initialState, createFormData());

    expect(result.success).toBe(false);
    expect(result.message).toBe("Too many requests. Please try again later.");

    expect(mockedCreateBooking).not.toHaveBeenCalled();
    expect(mockedRevalidatePath).not.toHaveBeenCalled();
  });

  it("does not create booking when Redis is unavailable", async () => {
    mockedRateLimit.mockRejectedValue(new Error("Redis unavailable"));

    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    try {
      const result = await createBookingAction(initialState, createFormData());

      expect(result.success).toBe(false);
      expect(result.message).toBe(
        "Unable to complete your booking. Please try again.",
      );

      expect(mockedCreateBooking).not.toHaveBeenCalled();
      expect(mockedRevalidatePath).not.toHaveBeenCalled();
    } finally {
      consoleSpy.mockRestore();
    }
  });

  it("rejects unauthenticated booking requests", async () => {
    mockedAuth.mockRejectedValue(new Error("Unauthenticated"));

    const result = await createBookingAction(initialState, createFormData());

    expect(result.success).toBe(false);
    expect(result.message).toBe("Please log in to book this event.");

    expect(mockedRateLimit).not.toHaveBeenCalled();
    expect(mockedCreateBooking).not.toHaveBeenCalled();
  });

  it("rejects an invalid authenticated user ID", async () => {
    mockedAuth.mockResolvedValue({
      id: "invalid",
      name: "Swathi",
      email: "swathi@example.com",
      role: "USER",
    } as never);

    const result = await createBookingAction(initialState, createFormData());

    expect(result.success).toBe(false);
    expect(result.message).toBe("Invalid authenticated user.");

    expect(mockedRateLimit).not.toHaveBeenCalled();
    expect(mockedCreateBooking).not.toHaveBeenCalled();
  });
});
