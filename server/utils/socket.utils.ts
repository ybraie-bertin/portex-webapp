import { performance } from "perf_hooks";
import type { Socket } from "socket.io";
import type { TRedisClientLike } from "../types/redis.types.ts";
import type {
  TSocketAck,
  TSocketEntry,
  TSocketEventHandler,
} from "../types/socket.types.ts";
import logger from "./logger.utils.ts";

export function getErrorMessage(err: unknown): string {
  if (err instanceof Error) return err.message;
  return String(err);
}

export function resetEntry(entry: TSocketEntry): void {
  entry.unregister = null;
  entry.unregisterMock = null;
  entry.handlersRegistered = false;
  entry.handlersRegistering = false;
}

export function waitForReady(client: TRedisClientLike): Promise<void> {
  if (client.status === "ready") return Promise.resolve();

  return new Promise<void>((resolve, reject) => {
    const onReady = () => {
      cleanup();
      resolve();
    };

    const onError = (err: unknown) => {
      cleanup();
      reject(err);
    };

    const cleanup = () => {
      client.off("ready", onReady);
      client.off("error", onError);
    };

    client.once("ready", onReady);
    client.once("error", onError);
  });
}

export function bindRedisLogs(client: TRedisClientLike, name: string): void {
  client.on("connect", () => logger.superLog(`Redis ${name} connect`));
  client.on("ready", () => logger.superLog(`Redis ${name} ready`));
  client.on("reconnecting", (...args: unknown[]) => {
    const delay = typeof args[0] === "number" ? args[0] : "unknown";
    logger.superLog(`Redis ${name} reconnecting in ${delay}ms`);
  });
  client.on("close", () => logger.superLog(`Redis ${name} close`));
  client.on("end", () => logger.superLog(`Redis ${name} end`));
  client.on("error", (err: unknown) =>
    logger.log("error", `Redis ${name} error: ${getErrorMessage(err)}`),
  );
}

export function isRedisReady(...clients: TRedisClientLike[]): boolean {
  return clients.every((client) => client.status === "ready");
}

export function instrumentSocket<T extends Socket>(rawSocket: T): T {
  const socket = rawSocket as T;

  const origOn = socket.on.bind(socket);
  const origEmit = socket.emit.bind(socket);

  (socket as T & { on: (...args: unknown[]) => unknown }).on = (
    event: unknown,
    handler: unknown,
  ) => {
    const eventName = String(event);
    const realHandler = handler as TSocketEventHandler;

    const wrapped = async (...args: unknown[]) => {
      const startMark = `on:${eventName}:start`;
      const endMark = `on:${eventName}:end`;

      performance.mark(startMark);
      await realHandler(...args);
      performance.mark(endMark);
      performance.measure(`on:${eventName}`, startMark, endMark);
    };

    return origOn(event as never, wrapped as never);
  };

  (socket as T & { emit: (...args: unknown[]) => boolean }).emit = (
    event: unknown,
    ...args: unknown[]
  ) => {
    const eventName = String(event);
    const startMark = `emit:${eventName}:start`;
    const endMark = `emit:${eventName}:end`;

    performance.mark(startMark);

    const last = args[args.length - 1];

    if (typeof last === "function") {
      const ack = args.pop() as TSocketAck;

      return origEmit(event as never, ...args, ((...cbArgs: unknown[]) => {
        performance.mark(endMark);
        performance.measure(`emit:${eventName}`, startMark, endMark);
        ack(...cbArgs);
      }) as never);
    }

    const ret = origEmit(event as never, ...args);
    performance.mark(endMark);
    performance.measure(`emit:${eventName}`, startMark, endMark);
    return ret;
  };

  return socket;
}
