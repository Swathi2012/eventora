"use server";

import { revalidatePath } from "next/cache";

import { adminCancelEvent } from "@/features/events/services/admin-cancel-event.service";

export type AdminCancelEventActionState = {
  success: boolean;
  message: string;
};

export const adminCancelEventAction = async (
  _previousState: AdminCancelEventActionState,
  formData: FormData,
): Promise<AdminCancelEventActionState> => {
  try {
    const eventId = Number(formData.get("eventId"));

    await adminCancelEvent(eventId);

    revalidatePath("/admin/events");
    revalidatePath("/events");

    return {
      success: true,
      message: "Event cancelled successfully.",
    };
  } catch (error) {
    if (
      error instanceof Error &&
      [
        "Invalid event.",
        "Event not found.",
        "Completed or cancelled events cannot be cancelled.",
      ].includes(error.message)
    ) {
      return {
        success: false,
        message: error.message,
      };
    }

    console.error("Failed to cancel event:", error);

    return {
      success: false,
      message: "Unable to cancel the event. Please try again.",
    };
  }
};
