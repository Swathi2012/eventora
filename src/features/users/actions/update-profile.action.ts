"use server";

import { revalidatePath } from "next/cache";
import { ZodError } from "zod";

import { updateProfile } from "@/features/users/services/update-profile.service";

export type UpdateProfileActionState = {
  success: boolean;
  message: string;
};

export const updateProfileAction = async (
  _previousState: UpdateProfileActionState,
  formData: FormData,
): Promise<UpdateProfileActionState> => {
  try {
    const input = {
      name: formData.get("name"),
      email: formData.get("email"),
    };

    await updateProfile(input);

    revalidatePath("/profile");

    return {
      success: true,
      message: "Profile updated successfully.",
    };
  } catch (error) {
    if (error instanceof ZodError) {
      return {
        success: false,
        message:
          error.issues[0]?.message ?? "Invalid profile information.",
      };
    }

    if (
      error instanceof Error &&
      error.message === "An account with this email already exists."
    ) {
      return {
        success: false,
        message: error.message,
      };
    }

    console.error("Failed to update profile:", error);

    return {
      success: false,
      message: "Unable to update your profile. Please try again.",
    };
  }
};
