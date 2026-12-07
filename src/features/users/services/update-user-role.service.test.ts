import { beforeEach, describe, expect, it, vi } from "vitest";

import { prisma } from "@/lib/db/prisma";
import { requireRole } from "@/features/auth/security/authorization";
import { updateUserRole } from "@/features/users/services/update-user-role.service";

vi.mock("@/lib/db/prisma", () => ({
  prisma: {
    user: {
      findUnique: vi.fn(),
      update: vi.fn(),
    },
  },
}));

vi.mock("@/features/auth/security/authorization", () => ({
  requireRole: vi.fn(),
}));

const mockedRequireRole = vi.mocked(requireRole);
const mockedFindUnique = vi.mocked(prisma.user.findUnique);
const mockedUpdate = vi.mocked(prisma.user.update);

describe("updateUserRole", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("allows an ADMIN to change another user's role", async () => {
    mockedRequireRole.mockResolvedValue({
      id: 1,
      name: "Admin",
      email: "admin@example.com",
      role: "ADMIN",
    });

    mockedFindUnique.mockResolvedValue({
      id: 2,
    } as never);

    mockedUpdate.mockResolvedValue({
      id: 2,
      name: "User",
      email: "user@example.com",
      role: "ORGANIZER",
      createdAt: new Date(),
      updatedAt: new Date(),
    } as never);

    const result = await updateUserRole({
      userId: 2,
      role: "ORGANIZER",
    });

    expect(mockedRequireRole).toHaveBeenCalledWith(["ADMIN"]);

    expect(mockedUpdate).toHaveBeenCalledWith({
      where: {
        id: 2,
      },
      data: {
        role: "ORGANIZER",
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

    expect(result.role).toBe("ORGANIZER");
  });

  it("prevents an ADMIN from changing their own role", async () => {
    mockedRequireRole.mockResolvedValue({
      id: 1,
      name: "Admin",
      email: "admin@example.com",
      role: "ADMIN",
    });

    await expect(
      updateUserRole({
        userId: 1,
        role: "USER",
      }),
    ).rejects.toThrow("You cannot change your own role.");

    expect(mockedUpdate).not.toHaveBeenCalled();
  });

  it("rejects a user that does not exist", async () => {
    mockedRequireRole.mockResolvedValue({
      id: 1,
      name: "Admin",
      email: "admin@example.com",
      role: "ADMIN",
    });

    mockedFindUnique.mockResolvedValue(null);

    await expect(
      updateUserRole({
        userId: 999,
        role: "ORGANIZER",
      }),
    ).rejects.toThrow("User not found.");

    expect(mockedUpdate).not.toHaveBeenCalled();
  });

  it("rejects an invalid user ID", async () => {
    await expect(
      updateUserRole({
        userId: -1,
        role: "USER",
      }),
    ).rejects.toThrow();

    expect(mockedRequireRole).not.toHaveBeenCalled();
    expect(mockedUpdate).not.toHaveBeenCalled();
  });

  it("rejects an invalid role", async () => {
    await expect(
      updateUserRole({
        userId: 2,
        role: "SUPERADMIN",
      } as never),
    ).rejects.toThrow();

    expect(mockedRequireRole).not.toHaveBeenCalled();
    expect(mockedUpdate).not.toHaveBeenCalled();
  });

  it("rejects the operation when authorization fails", async () => {
    mockedRequireRole.mockRejectedValue(new Error("Forbidden"));

    await expect(
      updateUserRole({
        userId: 2,
        role: "ADMIN",
      }),
    ).rejects.toThrow("Forbidden");

    expect(mockedFindUnique).not.toHaveBeenCalled();
    expect(mockedUpdate).not.toHaveBeenCalled();
  });
});
