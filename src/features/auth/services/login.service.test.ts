import { beforeEach, describe, expect, it, vi } from "vitest";

import { prisma } from "@/lib/db/prisma";
import { verifyPassword } from "@/features/auth/security/password";
import { loginUser } from "@/features/auth/services/login.service";

vi.mock("@/lib/db/prisma", () => ({
  prisma: {
    user: {
      findUnique: vi.fn(),
    },
  },
}));

vi.mock("@/features/auth/security/password", () => ({
  verifyPassword: vi.fn(),
}));

const mockedFindUnique = vi.mocked(prisma.user.findUnique);
const mockedVerifyPassword = vi.mocked(verifyPassword);

const testUser = {
  id: 1,
  name: "Swathi",
  email: "swathi@example.com",
  passwordHash: "$argon2id$test-hash",
  role: "USER" as const,
  createdAt: new Date(),
  updatedAt: new Date(),
};

describe("loginUser", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns safe user data when credentials are correct", async () => {
    mockedFindUnique.mockResolvedValue(testUser);
    mockedVerifyPassword.mockResolvedValue(true);

    const result = await loginUser({
      email: "swathi@example.com",
      password: "Swathi123",
    });

    expect(result).toEqual({
      id: 1,
      name: "Swathi",
      email: "swathi@example.com",
      role: "USER",
    });

    expect(result).not.toHaveProperty("passwordHash");
  });

  it("rejects an incorrect password", async () => {
    mockedFindUnique.mockResolvedValue(testUser);
    mockedVerifyPassword.mockResolvedValue(false);

    await expect(
      loginUser({
        email: "swathi@example.com",
        password: "WrongPassword123",
      }),
    ).rejects.toThrow("Invalid email or password.");
  });

  it("rejects an unknown email with the same generic error", async () => {
    mockedFindUnique.mockResolvedValue(null);

    await expect(
      loginUser({
        email: "unknown@example.com",
        password: "Swathi123",
      }),
    ).rejects.toThrow("Invalid email or password.");
  });
});
