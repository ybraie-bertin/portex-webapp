import Redis from "ioredis";
import type { TCreateRedisClient } from "../types/redis.types.ts";

export const createRedisClient: TCreateRedisClient = (
  redisUrl,
  overrides = {},
) => {
  if (!redisUrl) {
    throw new Error("REDIS_URL is not defined");
  }

  return new Redis(redisUrl, {
    lazyConnect: true,
    enableOfflineQueue: false,
    maxRetriesPerRequest: 1,
    connectTimeout: 5_000,
    retryStrategy(times: number) {
      return Math.min(500 * times, 5_000);
    },
    ...overrides,
  });
};
