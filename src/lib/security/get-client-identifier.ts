import "server-only";

import { createHmac } from "node:crypto";
import { isIP } from "node:net";

export const getClientIdentifier = (request: Request): string => {
  const isVercel = process.env.VERCEL === "1";

  const isRailway = Boolean(process.env.RAILWAY_ENVIRONMENT);

  // Local development only
  if (process.env.NODE_ENV !== "production" && !isVercel && !isRailway) {
    return "local-development";
  }

  let clientIp: string | null = null;

  if (isVercel) {
    clientIp = request.headers.get("x-forwarded-for");
  } else if (isRailway) {
    clientIp = request.headers.get("x-real-ip");
  } else {
    throw new Error("Trusted client identification is not configured.");
  }

  if (!clientIp) {
    throw new Error("Unable to identify the client.");
  }

  clientIp = clientIp.trim();

  // Reject missing, malformed or multiple IP addresses.
  if (!isIP(clientIp)) {
    throw new Error("Invalid client IP address.");
  }

  const secret = process.env.AUTH_SECRET;

  if (!secret || secret.length < 32) {
    throw new Error("A secure AUTH_SECRET is required.");
  }

  // Avoid storing raw client IP addresses in Redis.
  return createHmac("sha256", secret).update(clientIp).digest("hex");
};
