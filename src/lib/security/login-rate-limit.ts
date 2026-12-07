import "server-only";

import { checkRateLimit } from "@/lib/security/rate-limit";
import { getClientIdentifier } from "@/lib/security/get-client-identifier";

export const checkLoginRateLimit = async (request: Request) => {
  const identifier = getClientIdentifier(request);

  await checkRateLimit("login", identifier);
};
