import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  limit: vi.fn(),
  redisConstructor: vi.fn(),
  ratelimitConstructor: vi.fn(),
  slidingWindow: vi.fn(),
}));

vi.mock("server-only", () => ({}));

vi.mock("@upstash/redis", () => ({
  Redis: class {
    constructor(options: unknown) {
      mocks.redisConstructor(options);
    }
  },
}));

vi.mock("@upstash/ratelimit", () => {
  class MockRatelimit {
    static slidingWindow = mocks.slidingWindow;

    limit = mocks.limit;

    constructor(options: unknown) {
      mocks.ratelimitConstructor(options);
    }
  }

  return {
    Ratelimit: MockRatelimit,
  };
});

describe("checkRateLimit", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    vi.stubEnv("UPSTASH_REDIS_REST_URL", "https://example.upstash.io");

    vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", "test-token");

    mocks.slidingWindow.mockReturnValue({
      type: "sliding-window",
    });
  });

  it("allows requests within the rate limit", async () => {
    mocks.limit.mockResolvedValue({
      success: true,
      limit: 10,
      remaining: 9,
      reset: Date.now() + 60000,
    });

    const { checkRateLimit } = await import("@/lib/security/rate-limit");

    const result = await checkRateLimit("booking", "user-3");

    expect(result.success).toBe(true);

    expect(mocks.limit).toHaveBeenCalledWith("user-3");
  });

  it("rejects requests exceeding the rate limit", async () => {
    mocks.limit.mockResolvedValue({
      success: false,
      limit: 10,
      remaining: 0,
      reset: Date.now() + 60000,
    });

    const { checkRateLimit } = await import("@/lib/security/rate-limit");

    await expect(checkRateLimit("booking", "user-3")).rejects.toThrow(
      "Too many requests. Please try again later.",
    );
  });

  it("propagates Redis failures", async () => {
    mocks.limit.mockRejectedValue(new Error("Redis unavailable"));

    const { checkRateLimit } = await import("@/lib/security/rate-limit");

    await expect(checkRateLimit("booking", "user-3")).rejects.toThrow(
      "Redis unavailable",
    );
  });

  it("configures separate limits for each operation", async () => {
    vi.resetModules();

    await import("@/lib/security/rate-limit");

    expect(mocks.slidingWindow).toHaveBeenCalledWith(5, "15 m");

    expect(mocks.slidingWindow).toHaveBeenCalledWith(3, "1 h");

    expect(mocks.slidingWindow).toHaveBeenCalledWith(10, "1 m");

    expect(mocks.slidingWindow).toHaveBeenCalledWith(20, "1 m");

    const prefixes = mocks.ratelimitConstructor.mock.calls.map((call) => {
      const options = call[0] as {
        prefix: string;
      };

      return options.prefix;
    });

    expect(prefixes).toContain("eventora:login");
    expect(prefixes).toContain("eventora:register");
    expect(prefixes).toContain("eventora:booking");
    expect(prefixes).toContain("eventora:check-in");
  });
});
