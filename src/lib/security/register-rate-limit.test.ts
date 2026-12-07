import { beforeEach, describe, expect, it, vi } from "vitest";

import { headers } from "next/headers";

import { checkRateLimit } from "@/lib/security/rate-limit";
import { getClientIdentifier } from "@/lib/security/get-client-identifier";
import { checkRegisterRateLimit } from "@/lib/security/register-rate-limit";

vi.mock("server-only", () => ({}));

vi.mock("next/headers", () => ({
  headers: vi.fn(),
}));

vi.mock("@/lib/security/rate-limit", () => ({
  checkRateLimit: vi.fn(),
}));

vi.mock("@/lib/security/get-client-identifier", () => ({
  getClientIdentifier: vi.fn(),
}));

const mockedHeaders = vi.mocked(headers);
const mockedRateLimit = vi.mocked(checkRateLimit);
const mockedIdentifier = vi.mocked(getClientIdentifier);

describe("checkRegisterRateLimit", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    mockedHeaders.mockResolvedValue(
      new Headers({
        "x-forwarded-for": "203.0.113.10",
      }) as never,
    );

    mockedIdentifier.mockReturnValue("hashed-client-identifier");

    mockedRateLimit.mockResolvedValue({
      success: true,
    } as never);
  });

  it("applies registration rate limiting", async () => {
    await checkRegisterRateLimit();

    expect(mockedHeaders).toHaveBeenCalledOnce();
    expect(mockedIdentifier).toHaveBeenCalledOnce();

    const request = mockedIdentifier.mock.calls[0][0];

    expect(request.headers.get("x-forwarded-for")).toBe("203.0.113.10");

    expect(mockedRateLimit).toHaveBeenCalledWith(
      "register",
      "hashed-client-identifier",
    );
  });

  it("rejects requests exceeding the limit", async () => {
    mockedRateLimit.mockRejectedValue(
      new Error("Too many requests. Please try again later."),
    );

    await expect(checkRegisterRateLimit()).rejects.toThrow(
      "Too many requests. Please try again later.",
    );
  });

  it("rejects missing client identification", async () => {
    mockedIdentifier.mockImplementation(() => {
      throw new Error("Unable to identify the client.");
    });

    await expect(checkRegisterRateLimit()).rejects.toThrow(
      "Unable to identify the client.",
    );

    expect(mockedRateLimit).not.toHaveBeenCalled();
  });
});
