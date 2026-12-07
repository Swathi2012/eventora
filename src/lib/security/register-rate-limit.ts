import "server-only";

import { headers } from "next/headers";

import { checkRateLimit } from "@/lib/security/rate-limit";
import { getClientIdentifier } from "@/lib/security/get-client-identifier";

export const checkRegisterRateLimit = async () => {
  const requestHeaders = await headers();

  const request = new Request("https://eventora.internal", {
    headers: requestHeaders,
  });

  const identifier = getClientIdentifier(request);

  await checkRateLimit("register", identifier);
};
