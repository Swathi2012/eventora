import { connection } from "next/server";

import { getCurrentUser } from "@/features/users/services/get-current-user.service";

export const instant = false;

const ProfilePage = async () => {
  await connection();

  const user = await getCurrentUser();

  const memberSince = new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(user.createdAt);

  return (
    <main className="mx-auto max-w-3xl px-6 py-12">
      <div className="rounded-xl border border-gray-200 bg-white p-8 shadow-sm">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">My Profile</h1>

          <p className="mt-2 text-gray-600">
            View your Eventora account information.
          </p>
        </div>

        <div className="mt-10 border-t border-gray-200 pt-8">
          <h2 className="mb-6 text-xl font-semibold text-gray-900">
            Account Information
          </h2>

          <div className="space-y-6">
            <ProfileField label="Name" value={user.name} />

            <ProfileField label="Email" value={user.email} />

            <ProfileField label="Role" value={user.role} />

            <ProfileField label="Member Since" value={memberSince} />
          </div>
        </div>
      </div>
    </main>
  );
};

type ProfileFieldProps = {
  label: string;
  value: string;
};

const ProfileField = ({ label, value }: ProfileFieldProps) => {
  return (
    <div>
      <p className="text-sm font-medium text-gray-500">{label}</p>

      <p className="mt-1 text-lg text-gray-900">{value}</p>
    </div>
  );
};

export default ProfilePage;
