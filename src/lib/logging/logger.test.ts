import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { logger } from "@/lib/logging/logger";

vi.mock("server-only", () => ({}));

describe("Eventora Logger", () => {
  let infoSpy: ReturnType<typeof vi.spyOn>;
  let warnSpy: ReturnType<typeof vi.spyOn>;
  let errorSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    infoSpy = vi.spyOn(console, "info").mockImplementation(() => {});

    warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});

    errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("logs structured information", () => {
    logger("info", "AUTH_FAILURE");

    expect(infoSpy).toHaveBeenCalledOnce();

    const output = JSON.parse(infoSpy.mock.calls[0][0] as string);

    expect(output.level).toBe("info");
    expect(output.event).toBe("AUTH_FAILURE");
    expect(output.application).toBe("Eventora");
    expect(output.timestamp).toBeDefined();
  });

  it("logs warnings", () => {
    logger("warn", "RATE_LIMIT_EXCEEDED");

    expect(warnSpy).toHaveBeenCalledOnce();
  });

  it("logs errors", () => {
    logger("error", "DATABASE_FAILURE");

    expect(errorSpy).toHaveBeenCalledOnce();
  });

  it("does not include sensitive information", () => {
    logger("warn", "AUTH_FAILURE");

    const output = warnSpy.mock.calls[0][0] as string;

    expect(output).not.toContain("password");
    expect(output).not.toContain("token");
    expect(output).not.toContain("ticketCode");
  });
});
