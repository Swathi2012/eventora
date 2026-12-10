import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { getClientIdentifier } from "@/lib/security/get-client-identifier";

vi.mock("server-only", () => ({}));

describe("getClientIdentifier", () => {
  const secret = "test-secret-with-at-least-32-characters";

  beforeEach(() => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("VERCEL", "");
    vi.stubEnv("RAILWAY_ENVIRONMENT", "production");
    vi.stubEnv("AUTH_SECRET", secret);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("generates an identifier from Railway X-Real-IP", () => {
    const request = new Request("https://eventora.example", {
      headers: {
        "x-real-ip": "203.0.113.10",
      },
    });

    const result = getClientIdentifier(request);

    expect(result).toMatch(/^[a-f0-9]{64}$/);
    expect(result).not.toContain("203.0.113.10");
  });

  it("rejects missing client IP", () => {
    const request = new Request("https://eventora.example");

    expect(() => getClientIdentifier(request)).toThrow(
      "Unable to identify the client.",
    );
  });

  it("rejects invalid IP addresses", () => {
    const request = new Request("https://eventora.example", {
      headers: {
        "x-real-ip": "invalid-ip",
      },
    });

    expect(() => getClientIdentifier(request)).toThrow(
      "Invalid client IP address.",
    );
  });

  it("supports Vercel client identification", () => {
    vi.stubEnv("VERCEL", "1");
    vi.stubEnv("RAILWAY_ENVIRONMENT", "");

    const request = new Request("https://eventora.example", {
      headers: {
        "x-forwarded-for": "198.51.100.20",
      },
    });

    const result = getClientIdentifier(request);

    expect(result).toMatch(/^[a-f0-9]{64}$/);
  });

  it("rejects unsupported production environments", () => {
    vi.stubEnv("VERCEL", "");
    vi.stubEnv("RAILWAY_ENVIRONMENT", "");

    const request = new Request("https://eventora.example");

    expect(() => getClientIdentifier(request)).toThrow(
      "Trusted client identification is not configured.",
    );
  });
});
