import type Redis from "ioredis";

export type TRedisMessageHandler = (
  channel: string,
  message: string,
) => void | Promise<void>;

export type TRedisStatus =
  | "wait"
  | "reconnecting"
  | "connecting"
  | "connect"
  | "ready"
  | "close"
  | "end";

export type TRedisClientLike = {
  status: string;
  on: (event: string, listener: (...args: unknown[]) => void) => unknown;
  once: (event: string, listener: (...args: unknown[]) => void) => unknown;
  off: (event: string, listener: (...args: unknown[]) => void) => unknown;
};

export type TCreateRedisClient = (
  redisUrl: string | undefined,
  overrides?: Record<string, unknown>,
) => Redis;

export type { Redis };
