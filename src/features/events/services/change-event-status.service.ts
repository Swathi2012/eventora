import { prisma } from "@/lib/db/prisma";

import { changeEventStatusSchema } from "@/features/events/schemas/change-event-status.schema";
import { getOwnedEvent } from "@/features/events/services/get-owned-event.service";

export const changeEventStatus = async (input: unknown) => {
  const validatedInput =
    changeEventStatusSchema.parse(input);

  // Also verifies authenticated organizer + ownership.
  const event = await getOwnedEvent(
    validatedInput.eventId,
  );

  const allowedTransitions = {
    DRAFT: ["PUBLISHED", "CANCELLED"],
    PUBLISHED: ["COMPLETED", "CANCELLED"],
    COMPLETED: [],
    CANCELLED: [],
  } as const;

  const allowedStatuses =
    allowedTransitions[event.status];

  if (
    !allowedStatuses.includes(
      validatedInput.status as never,
    )
  ) {
    throw new Error(
      `Cannot change event status from ${event.status} to ${validatedInput.status}.`,
    );
  }

  const updatedEvent = await prisma.event.update({
    where: {
      id: event.id,
    },
    data: {
      status: validatedInput.status,
    },
    select: {
      id: true,
      title: true,
      status: true,
      organizerId: true,
      updatedAt: true,
    },
  });

  return updatedEvent;
};