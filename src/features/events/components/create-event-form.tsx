"use client";

import { useActionState } from "react";

import {
  createEventAction,
  type CreateEventActionState,
} from "@/features/events/actions/create-event.action";

type Category = {
  id: number;
  name: string;
};

type CreateEventFormProps = {
  categories: Category[];
};

const initialState: CreateEventActionState = {
  success: false,
  message: "",
};

const CreateEventForm = ({ categories }: CreateEventFormProps) => {
  const [state, formAction, isPending] = useActionState(
    createEventAction,
    initialState,
  );

  return (
    <form action={formAction} className="space-y-6">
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
          required
          minLength={3}
          maxLength={200}
          disabled={isPending}
          placeholder="Example: Chennai Developer Meetup"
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
          required
          minLength={10}
          rows={5}
          disabled={isPending}
          placeholder="Describe your event"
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
          required
          minLength={2}
          maxLength={255}
          disabled={isPending}
          placeholder="Example: Chennai Trade Centre"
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
          required
          defaultValue=""
          disabled={isPending}
          className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-gray-900 disabled:bg-gray-100"
        >
          <option value="" disabled>
            Select a category
          </option>

          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>

        {categories.length === 0 && (
          <p className="mt-2 text-sm text-amber-700">
            No event categories are available yet.
          </p>
        )}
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
          required
          min={1}
          step={1}
          disabled={isPending}
          placeholder="100"
          className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-gray-900 disabled:bg-gray-100"
        />
      </div>

      {/* Server feedback */}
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
        disabled={isPending || categories.length === 0}
        className="rounded-md bg-gray-900 px-5 py-2.5 font-medium text-white hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isPending ? "Creating..." : "Create Draft Event"}
      </button>
    </form>
  );
};

export default CreateEventForm;
