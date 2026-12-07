import { describe, expect, it } from "vitest";

import { loginSchema } from "@/features/auth/schemas/login.schema";

describe("loginSchema", () => {
  it("accepts valid login data", () => {
    const result = loginSchema.safeParse({
      email: "swathi@example.com",
      password: "Swathi123",
    });

    expect(result.success).toBe(true);
  });

  it("converts email to lowercase", () => {
    const result = loginSchema.parse({
      email: "SWATHI@EXAMPLE.COM",
      password: "Swathi123",
    });

    expect(result.email).toBe("swathi@example.com");
  });

  it("rejects an invalid email", () => {
    const result = loginSchema.safeParse({
      email: "invalid-email",
      password: "Swathi123",
    });

    expect(result.success).toBe(false);
  });

  it("rejects an empty password", () => {
    const result = loginSchema.safeParse({
      email: "swathi@example.com",
      password: "",
    });

    expect(result.success).toBe(false);
  });

  it("rejects a password longer than 128 characters", () => {
    const result = loginSchema.safeParse({
      email: "swathi@example.com",
      password: "A".repeat(129),
    });

    expect(result.success).toBe(false);
  });
});
