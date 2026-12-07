import { z } from "zod";

export const validateTicketSchema = z.object({
  eventId: z.coerce.number().int("Invalid event.").positive("Invalid event."),

  ticketCode: z
    .string()
    .trim()
    .min(1, "Ticket code is required.")
    .max(100, "Invalid ticket code."),
});

export type ValidateTicketInput = z.infer<typeof validateTicketSchema>;
