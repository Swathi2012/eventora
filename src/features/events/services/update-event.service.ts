import { prisma } from "@/lib/db/prisma";

import { updateEventSchema } from "@/features/events/schemas/update-event.schema";
import { getOwnedEvent } from "@/features/events/services/get-owned-event.service";

export const updateEvent = async (input: unknown) => {
  // 1. Validate all incoming data
  const validatedInput = updateEventSchema.parse(input);

  // 2. Verify that the logged-in organizer owns this event
  const existingEvent = await getOwnedEvent(validatedInput.eventId);

  // 3. Completed and cancelled events are read-only
  if (
    existingEvent.status === "COMPLETED" ||
    existingEvent.status === "CANCELLED"
  ) {
    throw new Error("Completed or cancelled events cannot be edited.");
  }

  // 4. Verify the selected category exists
  const category = await prisma.category.findUnique({
    where: {
      id: validatedInput.categoryId,
    },
    select: {
      id: true,
    },
  });

  if (!category) {
    throw new Error("Category not found.");
  }

  // 5. Update only fields the organizer is allowed to edit
  const updatedEvent = await prisma.event.update({
    where: {
      id: existingEvent.id,
    },

    data: {
      title: validatedInput.title,
      description: validatedInput.description,
      venue: validatedInput.venue,
      startDateTime: validatedInput.startDateTime,
      endDateTime: validatedInput.endDateTime,
      capacity: validatedInput.capacity,
      categoryId: validatedInput.categoryId,
    },

    select: {
      id: true,
      title: true,
      description: true,
      venue: true,
      startDateTime: true,
      endDateTime: true,
      capacity: true,
      status: true,
      organizerId: true,
      categoryId: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  return updatedEvent;
};
