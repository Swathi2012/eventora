import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";

import { loginUser } from "@/features/auth/services/login.service";
import { checkLoginRateLimit } from "@/lib/security/login-rate-limit";

export const { handlers, auth, signIn, signOut } = NextAuth({
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.id = user.id as string;
        token.role = user.role;
      }

      return token;
    },

    session({ session, token }) {
      session.user.id = token.id as string;
      session.user.role = token.role as typeof session.user.role;

      return session;
    },
  },

  providers: [
    Credentials({
      credentials: {
        email: {
          label: "Email",
          type: "email",
        },

        password: {
          label: "Password",
          type: "password",
        },
      },

      authorize: async (credentials, request) => {
  // Apply Redis rate limiting before password verification.
  await checkLoginRateLimit(request);

  try {
    const user = await loginUser({
      email: String(credentials.email ?? ""),
      password: String(credentials.password ?? ""),
    });

    return {
      id: String(user.id),
      name: user.name,
      email: user.email,
      role: user.role,
    };
  } catch {
    return null;
  }
},
      
    }),
  ],
});
