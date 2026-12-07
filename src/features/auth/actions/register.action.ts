"use server";

import { ZodError } from "zod";

import { registerUser } from "@/features/auth/services/register.service";
import { checkRegisterRateLimit } from "@/lib/security/register-rate-limit";

export type RegisterActionState = {
  success: boolean;
  message: string;
};

type RegisterActionInput = {
  name: string;
  email: string;
  password: string;
};

export const registerAction = async (
  input: RegisterActionInput,
): Promise<RegisterActionState> => {
  try {
    // Apply rate limiting before registration.
    await checkRegisterRateLimit();

    // Existing registration service handles validation,
    // password hashing, duplicate email, and persistence.
    await registerUser({
      name: input.name,
      email: input.email,
      password: input.password,
    });

    return {
      success: true,
      message: "Account created successfully.",
    };
  } catch (error) {
    if (error instanceof ZodError) {
      return {
        success: false,
        message: error.issues[0]?.message ?? "Please check your details.",
      };
    }

    if (
      error instanceof Error &&
      error.message === "Too many requests. Please try again later."
    ) {
      return {
        success: false,
        message: error.message,
      };
    }

    // Avoid logging passwords or full registration input.
    console.error("Registration failed.");

    return {
      success: false,
      message: "Unable to create account.",
    };
  }
};
