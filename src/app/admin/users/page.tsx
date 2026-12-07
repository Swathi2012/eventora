import { redirect } from "next/navigation";

import UserRoleForm from "@/features/users/components/user-role-form";
import { getCurrentUser } from "@/features/users/services/get-current-user.service";
import { getUsers } from "@/features/users/services/get-users.service";

export const instant = false;

const AdminUsersPage = async () => {
  let users;

  try {
    // getUsers() already performs the database-backed ADMIN check.
    users = await getUsers();
  } catch (error) {
    if (
      error instanceof Error &&
      (error.message === "Forbidden" || error.message === "Unauthenticated")
    ) {
      redirect("/access-denied");
    }

    throw error;
  }

  const currentUser = await getCurrentUser();

  return (
    <main className="mx-auto max-w-6xl px-6 py-12">
      <div className="rounded-xl border border-gray-200 bg-white p-8 shadow-sm">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">User Management</h1>

          <p className="mt-2 text-gray-600">View and manage Eventora users.</p>
        </div>

        {users.length === 0 ? (
          <p className="text-gray-600">No users found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Created</th>
                </tr>
              </thead>

              <tbody>
                {users.map((user) => {
                  const isCurrentAdmin = user.id === currentUser.id;

                  return (
                    <tr key={user.id} className="border-b border-gray-100">
                      <td className="px-4 py-4">{user.name}</td>

                      <td className="px-4 py-4">{user.email}</td>

                      <td className="px-4 py-4">
                        <UserRoleForm
                          userId={user.id}
                          currentRole={user.role}
                          isCurrentAdmin={isCurrentAdmin}
                        />
                      </td>

                      <td className="px-4 py-4">
                        {new Intl.DateTimeFormat("en-IN", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        }).format(user.createdAt)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </main>
  );
};

export default AdminUsersPage;
