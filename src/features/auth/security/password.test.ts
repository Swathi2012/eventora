import { describe, expect, it } from "vitest";

import {
  hashPassword,
  verifyPassword,
} from "@/features/auth/security/password";

describe("password security", () => {
  const password = "Swathi123";

  it("hashes a password using Argon2id", async () => {
    const hash = await hashPassword(password);

    expect(hash).not.toBe(password);
    expect(hash).toMatch(/^\$argon2id\$/);
  });

  it("verifies the correct password", async () => {
    const hash = await hashPassword(password);

    const result = await verifyPassword(hash, password);

    expect(result).toBe(true);
  });

  it("rejects an incorrect password", async () => {
    const hash = await hashPassword(password);

    const result = await verifyPassword(hash, "WrongPassword123");

    expect(result).toBe(false);
  });

  it("creates different hashes for the same password", async () => {
    const firstHash = await hashPassword(password);
    const secondHash = await hashPassword(password);

    expect(firstHash).not.toBe(secondHash);
  });
});
