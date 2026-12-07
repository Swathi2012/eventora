import { z } from "zod";

export const createBookingSchema = z.object({
  eventId: z.coerce.number().int("Invalid event.").positive("Invalid event."),

  quantity: z.coerce
    .number()
    .int("Quantity must be a whole number.")
    .min(1, "You must book at least 1 ticket.")
    .max(10, "You can book a maximum of 10 tickets."),
});

export type CreateBookingInput = z.infer<typeof createBookingSchema>;
