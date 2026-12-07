import { prisma } from "@/lib/db/prisma";

import {
  loginSchema,
  type LoginInput,
} from "@/features/auth/schemas/login.schema";

import { verifyPassword } from "@/features/auth/security/password";

const INVALID_CREDENTIALS_MESSAGE = "Invalid email or password.";

export const loginUser = async (input: LoginInput) => {
  const validatedInput = loginSchema.parse(input);

  const user = await prisma.user.findUnique({
    where: {
      email: validatedInput.email,
    },
  });

  if (!user) {
    throw new Error(INVALID_CREDENTIALS_MESSAGE);
  }

  const passwordMatches = await verifyPassword(
    user.passwordHash,
    validatedInput.password,
  );

  if (!passwordMatches) {
    throw new Error(INVALID_CREDENTIALS_MESSAGE);
  }

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  };
};
