import { beforeEach, describe, expect, it, vi } from "vitest";

import { prisma } from "@/lib/db/prisma";
import { hashPassword } from "@/features/auth/security/password";
import { registerUser } from "@/features/auth/services/register.service";

vi.mock("@/lib/db/prisma", () => ({
  prisma: {
    user: {
      findUnique: vi.fn(),
      create: vi.fn(),
    },
  },
}));

vi.mock("@/features/auth/security/password", () => ({
  hashPassword: vi.fn(),
}));

const createdUser = {
  id: 1,
  name: "Swathi",
  email: "swathi@example.com",
  role: "USER" as const,
  createdAt: new Date(),
};

const mockedFindUnique = vi.mocked(prisma.user.findUnique);

const mockedCreate = vi.mocked(prisma.user.create) as unknown as {
  mockResolvedValue: (value: typeof createdUser) => void;
  mock: {
    calls: unknown[][];
  };
};

const mockedHashPassword = vi.mocked(hashPassword);

describe("registerUser", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("creates a new USER with a hashed password", async () => {
    mockedFindUnique.mockResolvedValue(null);
    mockedHashPassword.mockResolvedValue("$argon2id$test-hash");
    mockedCreate.mockResolvedValue(createdUser);

    const result = await registerUser({
      name: "Swathi",
      email: "SWATHI@EXAMPLE.COM",
      password: "Swathi123",
    });

    expect(mockedFindUnique).toHaveBeenCalledWith({
      where: {
        email: "swathi@example.com",
      },
    });

    expect(mockedHashPassword).toHaveBeenCalledWith("Swathi123");

    expect(mockedCreate).toHaveBeenCalledWith({
      data: {
        name: "Swathi",
        email: "swathi@example.com",
        passwordHash: "$argon2id$test-hash",
        role: "USER",
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
      },
    });

    expect(result).toEqual(createdUser);
    expect(result).not.toHaveProperty("passwordHash");
  });

  it("rejects registration when the email already exists", async () => {
    mockedFindUnique.mockResolvedValue({
      id: 1,
      name: "Existing User",
      email: "swathi@example.com",
      passwordHash: "$argon2id$existing-hash",
      role: "USER",
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    await expect(
      registerUser({
        name: "Swathi",
        email: "swathi@example.com",
        password: "Swathi123",
      }),
    ).rejects.toThrow("An account with this email already exists.");

    expect(mockedHashPassword).not.toHaveBeenCalled();
    expect(mockedCreate).not.toHaveBeenCalled();
  });
});
