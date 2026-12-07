import { z } from "zod";

export const updateEventSchema = z
  .object({
    eventId: z.coerce.number().int().positive("Invalid event."),

    title: z
      .string()
      .trim()
      .min(3, "Title must be at least 3 characters")
      .max(200, "Title must not exceed 200 characters"),

    description: z
      .string()
      .trim()
      .min(10, "Description must be at least 10 characters"),

    venue: z
      .string()
      .trim()
      .min(2, "Venue must be at least 2 characters")
      .max(255, "Venue must not exceed 255 characters"),

    startDateTime: z.coerce.date(),

    endDateTime: z.coerce.date(),

    capacity: z.coerce
      .number()
      .int("Capacity must be a whole number")
      .positive("Capacity must be greater than 0"),

    categoryId: z.coerce
      .number()
      .int()
      .positive("Please select a valid category"),
  })
  .refine((data) => data.endDateTime > data.startDateTime, {
    message: "End date and time must be after the start date and time",
    path: ["endDateTime"],
  });

export type UpdateEventInput = z.infer<typeof updateEventSchema>;
