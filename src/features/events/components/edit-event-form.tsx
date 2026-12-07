"use client";

import { useActionState } from "react";

import {
  updateEventAction,
  type UpdateEventActionState,
} from "@/features/events/actions/update-event.action";

type Category = {
  id: number;
  name: string;
};

type EditableEvent = {
  id: number;
  title: string;
  description: string;
  venue: string;
  startDateTime: string;
  endDateTime: string;
  capacity: number;
  categoryId: number;
};

type EditEventFormProps = {
  event: EditableEvent;
  categories: Category[];
};

const initialState: UpdateEventActionState = {
  success: false,
  message: "",
};

const EditEventForm = ({ event, categories }: EditEventFormProps) => {
  const [state, formAction, isPending] = useActionState(
    updateEventAction,
    initialState,
  );

  return (
    <form action={formAction} className="space-y-6">
      <input type="hidden" name="eventId" value={event.id} />

      {/* Title */}
      <div>
        <label
          htmlFor="title"
          className="block text-sm font-medium text-gray-700"
        >
          Event Title
        </label>

        <input
          id="title"
          name="title"
          type="text"
          defaultValue={event.title}
          required
          minLength={3}
          maxLength={200}
          disabled={isPending}
          className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-gray-900 disabled:bg-gray-100"
        />
      </div>

      {/* Description */}
      <div>
        <label
          htmlFor="description"
          className="block text-sm font-medium text-gray-700"
        >
          Description
        </label>

        <textarea
          id="description"
          name="description"
          defaultValue={event.description}
          required
          minLength={10}
          rows={5}
          disabled={isPending}
          className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-gray-900 disabled:bg-gray-100"
        />
      </div>

      {/* Venue */}
      <div>
        <label
          htmlFor="venue"
          className="block text-sm font-medium text-gray-700"
        >
          Venue
        </label>

        <input
          id="venue"
          name="venue"
          type="text"
          defaultValue={event.venue}
          required
          minLength={2}
          maxLength={255}
          disabled={isPending}
          className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-gray-900 disabled:bg-gray-100"
        />
      </div>

      {/* Category */}
      <div>
        <label
          htmlFor="categoryId"
          className="block text-sm font-medium text-gray-700"
        >
          Category
        </label>

        <select
          id="categoryId"
          name="categoryId"
          defaultValue={String(event.categoryId)}
          required
          disabled={isPending}
          className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-gray-900 disabled:bg-gray-100"
        >
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
      </div>

      {/* Start */}
      <div>
        <label
          htmlFor="startDateTime"
          className="block text-sm font-medium text-gray-700"
        >
          Start Date & Time
        </label>

        <input
          id="startDateTime"
          name="startDateTime"
          type="datetime-local"
          defaultValue={event.startDateTime}
          required
          disabled={isPending}
          className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-gray-900 disabled:bg-gray-100"
        />
      </div>

      {/* End */}
      <div>
        <label
          htmlFor="endDateTime"
          className="block text-sm font-medium text-gray-700"
        >
          End Date & Time
        </label>

        <input
          id="endDateTime"
          name="endDateTime"
          type="datetime-local"
          defaultValue={event.endDateTime}
          required
          disabled={isPending}
          className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-gray-900 disabled:bg-gray-100"
        />
      </div>

      {/* Capacity */}
      <div>
        <label
          htmlFor="capacity"
          className="block text-sm font-medium text-gray-700"
        >
          Capacity
        </label>

        <input
          id="capacity"
          name="capacity"
          type="number"
          defaultValue={event.capacity}
          min={1}
          step={1}
          required
          disabled={isPending}
          className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-gray-900 disabled:bg-gray-100"
        />
      </div>

      {/* Feedback */}
      {state.message && (
        <p
          role="status"
          className={
            state.success
              ? "text-sm font-medium text-green-600"
              : "text-sm font-medium text-red-600"
          }
        >
          {state.message}
        </p>
      )}

      <button
        type="submit"
        disabled={isPending}
        className="rounded-md bg-gray-900 px-5 py-2.5 font-medium text-white hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isPending ? "Saving..." : "Save Changes"}
      </button>
    </form>
  );
};

export default EditEventForm;
