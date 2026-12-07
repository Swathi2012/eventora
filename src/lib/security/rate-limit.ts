import "server-only";

import { Redis } from "@upstash/redis";
import { Ratelimit } from "@upstash/ratelimit";

const redisUrl = process.env.UPSTASH_REDIS_REST_URL;
const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN;

if (!redisUrl || !redisToken) {
  throw new Error("Upstash Redis environment variables are missing.");
}

const redis = new Redis({
  url: redisUrl,
  token: redisToken,
});

export const rateLimiters = {
  login: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(5, "15 m"),
    prefix: "eventora:login",
  }),

  register: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(3, "1 h"),
    prefix: "eventora:register",
  }),

  booking: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(10, "1 m"),
    prefix: "eventora:booking",
  }),

  checkIn: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(20, "1 m"),
    prefix: "eventora:check-in",
  }),
};

export type RateLimitOperation = keyof typeof rateLimiters;

export const checkRateLimit = async (
  operation: RateLimitOperation,
  identifier: string,
) => {
  const result = await rateLimiters[operation].limit(identifier);

  if (!result.success) {
    throw new Error("Too many requests. Please try again later.");
  }

  return result;
};
