"use server";

import { revalidatePath } from "next/cache";
import { ZodError } from "zod";

import { updateEvent } from "@/features/events/services/update-event.service";

export type UpdateEventActionState = {
  success: boolean;
  message: string;
};

export const updateEventAction = async (
  _previousState: UpdateEventActionState,
  formData: FormData,
): Promise<UpdateEventActionState> => {
  try {
    const input = {
      eventId: formData.get("eventId"),
      title: formData.get("title"),
      description: formData.get("description"),
      venue: formData.get("venue"),
      startDateTime: formData.get("startDateTime"),
      endDateTime: formData.get("endDateTime"),
      capacity: formData.get("capacity"),
      categoryId: formData.get("categoryId"),
    };

    const updatedEvent = await updateEvent(input);

    revalidatePath("/organizer/events");
    revalidatePath(`/organizer/events/${updatedEvent.id}/edit`);

    return {
      success: true,
      message: "Event updated successfully.",
    };
  } catch (error) {
    if (error instanceof ZodError) {
      return {
        success: false,
        message:
          error.issues[0]?.message ?? "Please check the event information.",
      };
    }

    if (
      error instanceof Error &&
      [
        "Event not found or access denied.",
        "Category not found.",
        "Completed or cancelled events cannot be edited.",
      ].includes(error.message)
    ) {
      return {
        success: false,
        message: error.message,
      };
    }

    console.error("Failed to update event:", error);

    return {
      success: false,
      message: "Unable to update the event. Please try again.",
    };
  }
};
