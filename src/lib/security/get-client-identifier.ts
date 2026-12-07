import "server-only";

import { createHash } from "node:crypto";

export const getClientIdentifier = (request: Request): string => {
  // Only trust Vercel's standard deployment environment.
  if (process.env.VERCEL !== "1") {
    if (process.env.NODE_ENV !== "production") {
      return "local-development";
    }

    throw new Error("Trusted client identification is not configured.");
  }

  const forwardedFor = request.headers.get("x-forwarded-for");

  if (!forwardedFor) {
    throw new Error("Unable to identify the client.");
  }

  // Standard Vercel deployment without an external proxy.
  const clientIp = forwardedFor.trim();

  // Avoid storing raw IP addresses in Redis keys.
  return createHash("sha256").update(clientIp).digest("hex");
};
