"use client";

import { useActionState } from "react";

import {
  updateUserRoleAction,
  type UpdateUserRoleActionState,
} from "@/features/users/actions/update-user-role.action";

type UserRoleFormProps = {
  userId: number;
  currentRole: "USER" | "ORGANIZER" | "ADMIN";
  isCurrentAdmin: boolean;
};

const initialState: UpdateUserRoleActionState = {
  success: false,
  message: "",
};

const UserRoleForm = ({
  userId,
  currentRole,
  isCurrentAdmin,
}: UserRoleFormProps) => {
  const [state, formAction, isPending] = useActionState(
    updateUserRoleAction,
    initialState,
  );

  if (isCurrentAdmin) {
    return (
      <span className="text-sm font-medium text-gray-500">
        {currentRole} (You)
      </span>
    );
  }

  return (
    <form action={formAction} className="space-y-2">
      <input type="hidden" name="userId" value={userId} />

      <div className="flex items-center gap-2">
        <select
          name="role"
          defaultValue={currentRole}
          disabled={isPending}
          className="rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900"
        >
          <option value="USER">USER</option>
          <option value="ORGANIZER">ORGANIZER</option>
          <option value="ADMIN">ADMIN</option>
        </select>

        <button
          type="submit"
          disabled={isPending}
          className="rounded-md bg-gray-900 px-3 py-2 text-sm font-medium text-white hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending ? "Saving..." : "Update"}
        </button>
      </div>

      {state.message && (
        <p
          role="status"
          className={
            state.success
              ? "text-xs font-medium text-green-600"
              : "text-xs font-medium text-red-600"
          }
        >
          {state.message}
        </p>
      )}
    </form>
  );
};

export default UserRoleForm;
