"use server";

import { ZodError } from "zod";
import { revalidatePath } from "next/cache";

import { createEvent } from "@/features/events/services/create-event.service";

export type CreateEventActionState = {
  success: boolean;
  message: string;
};

export const createEventAction = async (
  _previousState: CreateEventActionState,
  formData: FormData,
): Promise<CreateEventActionState> => {
  try {
    const input = {
      title: formData.get("title"),
      description: formData.get("description"),
      venue: formData.get("venue"),
      startDateTime: formData.get("startDateTime"),
      endDateTime: formData.get("endDateTime"),
      capacity: formData.get("capacity"),
      categoryId: formData.get("categoryId"),
    };

    await createEvent(input);

    revalidatePath("/organizer/events");

    return {
      success: true,
      message: "Event created successfully as a draft.",
    };
  } catch (error) {
    if (error instanceof ZodError) {
      return {
        success: false,
        message:
          error.issues[0]?.message ?? "Please check the event information.",
      };
    }

    if (error instanceof Error && error.message === "Category not found.") {
      return {
        success: false,
        message: error.message,
      };
    }

    if (
      error instanceof Error &&
      error.message === "Organizer profile not found."
    ) {
      return {
        success: false,
        message: "Your organizer profile could not be found.",
      };
    }

    console.error("Failed to create event:", error);

    return {
      success: false,
      message: "Unable to create the event. Please try again.",
    };
  }
};
