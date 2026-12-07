import { prisma } from "@/lib/db/prisma";

import {
  registerSchema,
  type RegisterInput,
} from "@/features/auth/schemas/register.schema";

import { hashPassword } from "@/features/auth/security/password";

export const registerUser = async (input: RegisterInput) => {
  // Validate registration input
  const validatedInput = registerSchema.parse(input);

  // Check whether the email is already registered
  const existingUser = await prisma.user.findUnique({
    where: {
      email: validatedInput.email,
    },
  });

  if (existingUser) {
    throw new Error("An account with this email already exists.");
  }

  // Never store the plain-text password
  const passwordHash = await hashPassword(validatedInput.password);

  // Create the user
  const user = await prisma.user.create({
    data: {
      name: validatedInput.name,
      email: validatedInput.email,
      passwordHash,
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

  return user;
};
