import RegisterForm from "@/features/auth/components/register-form";

const RegisterPage = () => {
  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 px-6 py-12">
      <div className="w-full max-w-md rounded-xl border border-gray-200 bg-white p-8 shadow-sm">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-gray-900">
            Create your Eventora account
          </h1>

          <p className="mt-2 text-gray-600">
            Register to discover and book events.
          </p>
        </div>

        <RegisterForm />
      </div>
    </main>
  );
};

export default RegisterPage;
