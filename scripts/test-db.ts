import "dotenv/config";

import { prisma } from "../src/lib/db/prisma";
import { hashPassword } from "../src/features/auth/security/password";
import { registerUser } from "../src/features/auth/services/register.service";


const testDatabaseConnection = async () => {
  try {
    console.log("Testing Prisma database connection...");

    const userCount = await prisma.user.count();

    console.log("Database connected successfully.");
    console.log(`User count: ${userCount}`);
    console.log("Testing Argon2id password hashing...");

    const startedAt = Date.now();

    const passwordHash = await hashPassword("DiagnosticPassword123");

    const duration = Date.now() - startedAt;

    console.log("Argon2id hashing successful.");
    console.log(
      `Hash starts with Argon2id: ${passwordHash.startsWith("$argon2id$")}`,
    );
    console.log(`Hashing duration: ${duration} ms`);
    console.log("Testing registration service...");

const diagnosticEmail = `diagnostic-${Date.now()}@example.com`;

try {
  const user = await registerUser({
    name: "Diagnostic User",
    email: diagnosticEmail,
    password: "DiagnosticPassword123",
  });

  console.log("Registration service successful.");
  console.log({
    id: user.id,
    email: user.email,
    role: user.role,
  });
} catch (error) {
  console.error("Registration service failed:");
  console.error(error);
}
  } catch (error) {
    console.error("Database connection failed:");
    console.error(error);
  }
};

testDatabaseConnection();
