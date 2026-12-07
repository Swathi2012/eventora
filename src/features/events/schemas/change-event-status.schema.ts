import { z } from "zod";

export const changeEventStatusSchema = z.object({
  eventId: z.coerce
    .number()
    .int()
    .positive("Invalid event."),

  status: z.enum([
    "PUBLISHED",
    "CANCELLED",
    "COMPLETED",
  ]),
});