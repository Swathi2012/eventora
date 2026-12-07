"use server";

import { revalidatePath } from "next/cache";
import { ZodError } from "zod";

import { changeEventStatus } from "@/features/events/services/change-event-status.service";

export type ChangeEventStatusActionState = {
  success: boolean;
  message: string;
};

export const changeEventStatusAction = async (
  _previousState: ChangeEventStatusActionState,
  formData: FormData,
): Promise<ChangeEventStatusActionState> => {
  try {
    const input = {
      eventId: formData.get("eventId"),
      status: formData.get("status"),
    };

    const event = await changeEventStatus(input);

    revalidatePath("/organizer/events");
    revalidatePath(`/organizer/events/${event.id}/edit`);

    return {
      success: true,
      message: `Event status changed to ${event.status}.`,
    };
  } catch (error) {
    if (error instanceof ZodError) {
      return {
        success: false,
        message: error.issues[0]?.message ?? "Invalid event status.",
      };
    }

    if (
      error instanceof Error &&
      (error.message.includes("Cannot change event status") ||
        error.message === "Event not found or access denied.")
    ) {
      return {
        success: false,
        message: error.message,
      };
    }

    console.error("Failed to change event status:", error);

    return {
      success: false,
      message: "Unable to change the event status. Please try again.",
    };
  }
};
