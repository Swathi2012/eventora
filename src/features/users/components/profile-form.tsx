"use client";

import { useActionState } from "react";

import {
  updateProfileAction,
  type UpdateProfileActionState,
} from "@/features/users/actions/update-profile.action";

type ProfileFormProps = {
  name: string;
  email: string;
};

const initialState: UpdateProfileActionState = {
  success: false,
  message: "",
};

const ProfileForm = ({ name, email }: ProfileFormProps) => {
  const [state, formAction, isPending] = useActionState(
    updateProfileAction,
    initialState,
  );

  return (
    <form action={formAction} className="space-y-6">
      <div>
        <label
          htmlFor="name"
          className="block text-sm font-medium text-gray-700"
        >
          Name
        </label>

        <input
          id="name"
          name="name"
          type="text"
          defaultValue={name}
          required
          minLength={2}
          maxLength={100}
          disabled={isPending}
          className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 disabled:bg-gray-100"
        />
      </div>

      <div>
        <label
          htmlFor="email"
          className="block text-sm font-medium text-gray-700"
        >
          Email
        </label>

        <input
          id="email"
          name="email"
          type="email"
          defaultValue={email}
          required
          disabled={isPending}
          className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 disabled:bg-gray-100"
        />
      </div>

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
        className="rounded-lg bg-slate-900 px-5 py-2.5 font-medium text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isPending ? "Saving..." : "Save Changes"}
      </button>
    </form>
  );
};

export default ProfileForm;
