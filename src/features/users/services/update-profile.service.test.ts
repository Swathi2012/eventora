import { beforeEach, describe, expect, it, vi } from "vitest";

import { prisma } from "@/lib/db/prisma";
import { requireAuthenticatedUser } from "@/features/auth/security/authorization";
import { updateProfile } from "@/features/users/services/update-profile.service";

vi.mock("@/lib/db/prisma", () => ({
  prisma: {
    user: {
      findFirst: vi.fn(),
      update: vi.fn(),
    },
  },
}));

vi.mock("@/features/auth/security/authorization", () => ({
  requireAuthenticatedUser: vi.fn(),
}));

const mockedRequireAuthenticatedUser = vi.mocked(requireAuthenticatedUser);

const mockedFindFirst = vi.mocked(prisma.user.findFirst);

const mockedUpdate = vi.mocked(prisma.user.update);

describe("updateProfile", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    mockedRequireAuthenticatedUser.mockResolvedValue({
      id: "1",
      name: "Swathi",
      email: "swathi@example.com",
      role: "USER",
    } as never);
  });

  it("updates the authenticated user's name and email", async () => {
    mockedFindFirst.mockResolvedValue(null);

    mockedUpdate.mockResolvedValue({
      id: 1,
      name: "Swathi S",
      email: "swathis@example.com",
      role: "USER",
      createdAt: new Date(),
      updatedAt: new Date(),
    } as never);

    const result = await updateProfile({
      name: "Swathi S",
      email: "swathis@example.com",
    });

    expect(mockedFindFirst).toHaveBeenCalledWith({
      where: {
        email: "swathis@example.com",
        NOT: {
          id: 1,
        },
      },
    });

    expect(mockedUpdate).toHaveBeenCalledWith({
      where: {
        id: 1,
      },
      data: {
        name: "Swathi S",
        email: "swathis@example.com",
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    expect(result.name).toBe("Swathi S");
    expect(result.email).toBe("swathis@example.com");
  });

  it("rejects an email already used by another user", async () => {
    mockedFindFirst.mockResolvedValue({
      id: 2,
      name: "Another User",
      email: "existing@example.com",
      role: "USER",
    } as never);

    await expect(
      updateProfile({
        name: "Swathi",
        email: "existing@example.com",
      }),
    ).rejects.toThrow("An account with this email already exists.");

    expect(mockedUpdate).not.toHaveBeenCalled();
  });

  it("allows the user to keep their current email", async () => {
    mockedFindFirst.mockResolvedValue(null);

    mockedUpdate.mockResolvedValue({
      id: 1,
      name: "Swathi Updated",
      email: "swathi@example.com",
      role: "USER",
      createdAt: new Date(),
      updatedAt: new Date(),
    } as never);

    const result = await updateProfile({
      name: "Swathi Updated",
      email: "swathi@example.com",
    });

    expect(result.email).toBe("swathi@example.com");

    expect(mockedUpdate).toHaveBeenCalled();
  });

  it("rejects an invalid name", async () => {
    await expect(
      updateProfile({
        name: "S",
        email: "swathi@example.com",
      }),
    ).rejects.toThrow();

    expect(mockedRequireAuthenticatedUser).not.toHaveBeenCalled();

    expect(mockedUpdate).not.toHaveBeenCalled();
  });

  it("rejects an invalid email", async () => {
    await expect(
      updateProfile({
        name: "Swathi",
        email: "not-an-email",
      }),
    ).rejects.toThrow();

    expect(mockedRequireAuthenticatedUser).not.toHaveBeenCalled();

    expect(mockedUpdate).not.toHaveBeenCalled();
  });

  it("rejects an invalid authenticated user ID", async () => {
    mockedRequireAuthenticatedUser.mockResolvedValue({
      id: "invalid",
      name: "Swathi",
      email: "swathi@example.com",
      role: "USER",
    } as never);

    await expect(
      updateProfile({
        name: "Swathi",
        email: "swathi@example.com",
      }),
    ).rejects.toThrow("Invalid authenticated user.");

    expect(mockedFindFirst).not.toHaveBeenCalled();
    expect(mockedUpdate).not.toHaveBeenCalled();
  });

  it("updates only name and email, never role or passwordHash", async () => {
    mockedFindFirst.mockResolvedValue(null);

    mockedUpdate.mockResolvedValue({
      id: 1,
      name: "Swathi S",
      email: "swathi@example.com",
      role: "USER",
      createdAt: new Date(),
      updatedAt: new Date(),
    } as never);

    await updateProfile({
      name: "Swathi S",
      email: "swathi@example.com",
    });

    expect(mockedUpdate).toHaveBeenCalledWith(
      expect.objectContaining({
        data: {
          name: "Swathi S",
          email: "swathi@example.com",
        },
      }),
    );

    const updateCall = mockedUpdate.mock.calls[0][0];

    expect(updateCall.data).not.toHaveProperty("role");
    expect(updateCall.data).not.toHaveProperty("passwordHash");
  });
});
