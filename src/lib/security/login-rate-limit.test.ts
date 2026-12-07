import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { checkRateLimit } from "@/lib/security/rate-limit";
import { getClientIdentifier } from "@/lib/security/get-client-identifier";
import { checkLoginRateLimit } from "@/lib/security/login-rate-limit";

vi.mock("server-only", () => ({}));

vi.mock("@/lib/security/rate-limit", () => ({
  checkRateLimit: vi.fn(),
}));

vi.mock("@/lib/security/get-client-identifier", () => ({
  getClientIdentifier: vi.fn(),
}));

const mockedRateLimit = vi.mocked(checkRateLimit);
const mockedIdentifier = vi.mocked(getClientIdentifier);

describe("checkLoginRateLimit", () => {
  const request = new Request("https://eventora.example/login");

  beforeEach(() => {
    vi.clearAllMocks();

    mockedIdentifier.mockReturnValue("hashed-client-identifier");

    mockedRateLimit.mockResolvedValue({
      success: true,
    } as never);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("uses the trusted client identifier", async () => {
    await checkLoginRateLimit(request);

    expect(mockedIdentifier).toHaveBeenCalledWith(request);

    expect(mockedRateLimit).toHaveBeenCalledWith(
      "login",
      "hashed-client-identifier",
    );
  });

  it("rejects requests exceeding the rate limit", async () => {
    mockedRateLimit.mockRejectedValue(
      new Error("Too many requests. Please try again later."),
    );

    await expect(checkLoginRateLimit(request)).rejects.toThrow(
      "Too many requests. Please try again later.",
    );
  });

  it("rejects requests when client identification fails", async () => {
    mockedIdentifier.mockImplementation(() => {
      throw new Error("Unable to identify the client.");
    });

    await expect(checkLoginRateLimit(request)).rejects.toThrow(
      "Unable to identify the client.",
    );

    expect(mockedRateLimit).not.toHaveBeenCalled();
  });
});
