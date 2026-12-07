import LoginForm from "@/features/auth/components/login-form";

const LoginPage = () => {
  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 px-6">
      <div className="w-full max-w-md rounded-xl border border-gray-200 bg-white p-8 shadow-sm">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-gray-900">
            Welcome to Eventora
          </h1>

          <p className="mt-2 text-gray-600">
            Sign in to continue to your account.
          </p>
        </div>

        <LoginForm />
      </div>
    </main>
  );
};

export default LoginPage;
