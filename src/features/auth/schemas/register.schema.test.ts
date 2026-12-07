import { describe, expect, it } from "vitest";

import { registerSchema } from "@/features/auth/schemas/register.schema";

describe("registerSchema", () => {
  it("accepts valid registration data", () => {
    const result = registerSchema.safeParse({
      name: "Swathi",
      email: "swathi@example.com",
      password: "Swathi123",
    });

    expect(result.success).toBe(true);
  });

  it("converts email to lowercase", () => {
    const result = registerSchema.parse({
      name: "Swathi",
      email: "SWATHI@EXAMPLE.COM",
      password: "Swathi123",
    });

    expect(result.email).toBe("swathi@example.com");
  });

  it("rejects an invalid email", () => {
    const result = registerSchema.safeParse({
      name: "Swathi",
      email: "invalid-email",
      password: "Swathi123",
    });

    expect(result.success).toBe(false);
  });

  it("rejects a short password", () => {
    const result = registerSchema.safeParse({
      name: "Swathi",
      email: "swathi@example.com",
      password: "Swa1",
    });

    expect(result.success).toBe(false);
  });

  it("rejects a password without uppercase letter", () => {
    const result = registerSchema.safeParse({
      name: "Swathi",
      email: "swathi@example.com",
      password: "swathi123",
    });

    expect(result.success).toBe(false);
  });

  it("rejects a password without lowercase letter", () => {
    const result = registerSchema.safeParse({
      name: "Swathi",
      email: "swathi@example.com",
      password: "SWATHI123",
    });

    expect(result.success).toBe(false);
  });

  it("rejects a password without a number", () => {
    const result = registerSchema.safeParse({
      name: "Swathi",
      email: "swathi@example.com",
      password: "SwathiPassword",
    });

    expect(result.success).toBe(false);
  });

  it("rejects a name shorter than 2 characters", () => {
    const result = registerSchema.safeParse({
      name: "S",
      email: "swathi@example.com",
      password: "Swathi123",
    });

    expect(result.success).toBe(false);
  });
});
