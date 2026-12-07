import { beforeEach, describe, expect, it, vi } from "vitest";

import { auth } from "@/auth";
import { prisma } from "@/lib/db/prisma";

import {
  requireAuthenticatedUser,
  requireRole,
} from "@/features/auth/security/authorization";

vi.mock("@/auth", () => ({
  auth: vi.fn(),
}));

vi.mock("@/lib/db/prisma", () => ({
  prisma: {
    user: {
      findUnique: vi.fn(),
    },
  },
}));

const createSession = (role: "USER" | "ORGANIZER" | "ADMIN") => ({
  user: {
    id: "1",
    name: "Swathi",
    email: "swathi@example.com",
    role,
  },
  expires: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
});

const createDatabaseUser = (role: "USER" | "ORGANIZER" | "ADMIN") => ({
  id: 1,
  name: "Swathi",
  email: "swathi@example.com",
  role,
});

const mockedAuth = vi.mocked(auth);

const mockedFindUnique = vi.mocked(prisma.user.findUnique);

describe("authorization", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns the authenticated user", async () => {
    mockedAuth.mockResolvedValue(createSession("USER") as never);

    const user = await requireAuthenticatedUser();

    expect(user.id).toBe("1");
    expect(user.role).toBe("USER");
  });

  it("rejects an unauthenticated request", async () => {
    mockedAuth.mockResolvedValue(null as never);

    await expect(requireAuthenticatedUser()).rejects.toThrow("Unauthenticated");
  });

  it("allows an ADMIN to access an ADMIN operation", async () => {
    mockedAuth.mockResolvedValue(createSession("ADMIN") as never);

    mockedFindUnique.mockResolvedValue(createDatabaseUser("ADMIN") as never);

    const user = await requireRole(["ADMIN"]);

    expect(user.role).toBe("ADMIN");

    expect(mockedFindUnique).toHaveBeenCalledWith({
      where: {
        id: 1,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
      },
    });
  });

  it("allows an ORGANIZER when ORGANIZER or ADMIN is allowed", async () => {
    mockedAuth.mockResolvedValue(createSession("ORGANIZER") as never);

    mockedFindUnique.mockResolvedValue(
      createDatabaseUser("ORGANIZER") as never,
    );

    const user = await requireRole(["ORGANIZER", "ADMIN"]);

    expect(user.role).toBe("ORGANIZER");
  });

  it("rejects a USER from an ADMIN operation", async () => {
    mockedAuth.mockResolvedValue(createSession("USER") as never);

    mockedFindUnique.mockResolvedValue(createDatabaseUser("USER") as never);

    await expect(requireRole(["ADMIN"])).rejects.toThrow("Forbidden");
  });
});
