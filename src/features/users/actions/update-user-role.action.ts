"use server";

import { revalidatePath } from "next/cache";
import { ZodError } from "zod";

import { updateUserRole } from "@/features/users/services/update-user-role.service";

export type UpdateUserRoleActionState = {
  success: boolean;
  message: string;
};

export const updateUserRoleAction = async (
  _previousState: UpdateUserRoleActionState,
  formData: FormData,
): Promise<UpdateUserRoleActionState> => {
  try {
    const input = {
      userId: formData.get("userId"),
      role: formData.get("role"),
    };

    await updateUserRole(input);

    revalidatePath("/admin/users");

    return {
      success: true,
      message: "User role updated successfully.",
    };
  } catch (error) {
    if (error instanceof ZodError) {
      return {
        success: false,
        message: error.issues[0]?.message ?? "Invalid role information.",
      };
    }

    if (
      error instanceof Error &&
      (error.message === "You cannot change your own role." ||
        error.message === "User not found.")
    ) {
      return {
        success: false,
        message: error.message,
      };
    }

    console.error("Failed to update user role:", error);

    return {
      success: false,
      message: "Unable to update the user role. Please try again.",
    };
  }
};
