import { prisma } from "@/lib/db/prisma";

import { createEventSchema } from "@/features/events/schemas/create-event.schema";
import { getCurrentOrganizer } from "@/features/events/services/get-current-organizer.service";

export const createEvent = async (input: unknown) => {
  // Validate all browser-provided event data.
  const validatedInput = createEventSchema.parse(input);

  // Derive organizer identity securely from the authenticated user.
  const organizer = await getCurrentOrganizer();

  // Make sure the selected category actually exists.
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

  // New events always start as DRAFT.
  const event = await prisma.event.create({
    data: {
      title: validatedInput.title,
      description: validatedInput.description,
      venue: validatedInput.venue,
      startDateTime: validatedInput.startDateTime,
      endDateTime: validatedInput.endDateTime,
      capacity: validatedInput.capacity,

      status: "DRAFT",

      categoryId: validatedInput.categoryId,

      // Never accept organizerId from the browser.
      organizerId: organizer.id,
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

  return event;
};
