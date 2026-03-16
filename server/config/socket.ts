import { Server as HttpServer } from "http";
import { Server as SocketIOServer, type Socket } from "socket.io";
import { performance, PerformanceObserver } from "perf_hooks";
import { registerHandlers } from "../handlers/index.ts";
import logger from "../utils/logger.utils.ts";
import { initMockPubSub } from "../mocks/global.handler.ts";
import { IS_MOCK_ENABLED } from "../utils/const.ts";
import {
  getErrorMessage,
  instrumentSocket,
  resetEntry,
} from "../utils/socket.utils.ts";
import { EVENTS } from "../constants/events.ts";
import { type Redis, type TCreateRedisClient } from "../types/redis.types.ts";
import type {
  TSocketEntry,
  TSocketStatusPayload,
} from "../types/socket.types.ts";

export default async function setupSocketIO(
  server: HttpServer,
  _app: unknown,
  createRedisClient: TCreateRedisClient,
): Promise<SocketIOServer> {
  let mockHandlerFactory:
    | null
    | ((socket: Socket) => null | (() => void | Promise<void>)) = null;

  const io = new SocketIOServer(server, {
    cors: { origin: "*", methods: ["GET", "POST"] },
    pingInterval: 25_000,
    pingTimeout: 120_000,
    transports: ["websocket"],
    maxHttpBufferSize: 1e8,
  });

  const redisClient: Redis = createRedisClient(process.env.REDIS_URL);
  const pub: Redis = createRedisClient(process.env.REDIS_URL);
  const sub: Redis = createRedisClient(process.env.REDIS_URL);

  const socketsState = new Map<string, TSocketEntry>();

  function createSocketEntry(socket: Socket): TSocketEntry {
    return {
      socket,
      handlersRegistered: false,
      handlersRegistering: false,
      unregister: null,
      unregisterMock: null,
    };
  }

  function isRedisReady(): boolean {
    return (
      redisClient.status === "ready" &&
      pub.status === "ready" &&
      sub.status === "ready"
    );
  }

  function getSystemStatusPayload(): Omit<TSocketStatusPayload, "type"> {
    return {
      redis: {
        command: redisClient.status,
        pub: pub.status,
        sub: sub.status,
        ready: isRedisReady(),
      },
    };
  }

  function emitSystemStatus(
    targetSocket: Socket | null = null,
    extraPayload: Partial<TSocketStatusPayload> = {},
  ): void {
    const payload: TSocketStatusPayload = {
      type: isRedisReady() ? "ready" : "loading",
      ...getSystemStatusPayload(),
      ...extraPayload,
    };

    if (targetSocket) {
      targetSocket.emit(EVENTS.SYSTEM.SYSTEM_STATUS, payload);
      return;
    }

    io.emit(EVENTS.SYSTEM.SYSTEM_STATUS, payload);
  }

  function logRedisEvent(
    clientName: string,
    eventName: string,
    extra = "",
  ): void {
    logger.superLog(
      `[Redis:${clientName}] ${eventName}${extra ? ` - ${extra}` : ""}`,
    );
  }

  function bindNamedRedisLogs(client: Redis, name: string): void {
    client.on("connect", () => logRedisEvent(name, "connect"));
    client.on("ready", () => logRedisEvent(name, "ready"));
    client.on("reconnecting", (delay: number) =>
      logRedisEvent(name, "reconnecting", `${delay}ms`),
    );
    client.on("close", () => logRedisEvent(name, "close"));
    client.on("end", () => logRedisEvent(name, "end"));
    client.on("error", (err: unknown) =>
      logger.log("error", `[Redis:${name}] error - ${getErrorMessage(err)}`),
    );
  }

  bindNamedRedisLogs(redisClient, "command");
  bindNamedRedisLogs(pub, "pub");
  bindNamedRedisLogs(sub, "sub");

  redisClient.connect().catch((err: unknown) => {
    logger.log(
      "error",
      `Redis command connect failed: ${getErrorMessage(err)}`,
    );
  });

  pub.connect().catch((err: unknown) => {
    logger.log("error", `Redis pub connect failed: ${getErrorMessage(err)}`);
  });

  sub.connect().catch((err: unknown) => {
    logger.log("error", `Redis sub connect failed: ${getErrorMessage(err)}`);
  });

  function ensureMockFactoryReady(): void {
    if (!IS_MOCK_ENABLED) return;
    if (mockHandlerFactory) return;
    if (!isRedisReady()) return;

    try {
      mockHandlerFactory = initMockPubSub(pub, sub);
      logger.superLog("Mock pub/sub initialisé");
    } catch (err: unknown) {
      logger.log("error", `Mock pub/sub init failed: ${getErrorMessage(err)}`);
    }
  }

  async function attachBusinessHandlers(entry: TSocketEntry): Promise<void> {
    if (!isRedisReady()) {
      emitSystemStatus(entry.socket);
      return;
    }

    if (entry.handlersRegistered || entry.handlersRegistering) {
      emitSystemStatus(entry.socket);
      return;
    }

    entry.handlersRegistering = true;

    try {
      entry.unregister = await registerHandlers(
        entry.socket,
        redisClient,
        sub,
        pub,
      );

      ensureMockFactoryReady();

      entry.unregisterMock = mockHandlerFactory
        ? mockHandlerFactory(entry.socket)
        : null;

      entry.handlersRegistered = true;

      logger.superLog(`Handlers enregistrés pour ${entry.socket.id}`);
      emitSystemStatus(entry.socket);
    } catch (err: unknown) {
      logger.log(
        "error",
        `registerHandlers failed for ${entry.socket.id}: ${getErrorMessage(err)}`,
      );

      entry.handlersRegistered = false;
      entry.unregister = null;
      entry.unregisterMock = null;

      entry.socket.emit(EVENTS.SYSTEM.SYSTEM_STATUS, {
        type: "loading",
        reason: "handler_init_failed",
        ...getSystemStatusPayload(),
      } satisfies TSocketStatusPayload);
    } finally {
      entry.handlersRegistering = false;
    }
  }

  function detachBusinessHandlersSoft(entry: TSocketEntry): void {
    if (!entry.handlersRegistered && !entry.handlersRegistering) return;

    resetEntry(entry);
    logger.superLog(
      `Handlers marqués comme inactifs pour ${entry.socket.id} (Redis down)`,
    );
  }

  function detachBusinessHandlers(entry: TSocketEntry): void {
    if (!entry.handlersRegistered && !entry.handlersRegistering) return;

    try {
      void entry.unregister?.();
    } catch (err: unknown) {
      logger.log(
        "error",
        `unregister failed for ${entry.socket.id}: ${getErrorMessage(err)}`,
      );
    }

    try {
      void entry.unregisterMock?.();
    } catch (err: unknown) {
      logger.log(
        "error",
        `unregisterMock failed for ${entry.socket.id}: ${getErrorMessage(err)}`,
      );
    }

    resetEntry(entry);
    logger.superLog(`Handlers retirés pour ${entry.socket.id}`);
  }

  async function syncAllSocketsWithRedisState(): Promise<void> {
    const ready = isRedisReady();

    if (ready) {
      ensureMockFactoryReady();
    }

    for (const entry of socketsState.values()) {
      if (ready) {
        await attachBusinessHandlers(entry);
      } else {
        detachBusinessHandlersSoft(entry);
        emitSystemStatus(entry.socket);
      }
    }

    emitSystemStatus();
  }

  const redisLifecycleEvents = [
    "ready",
    "close",
    "end",
    "reconnecting",
  ] as const;

  for (const eventName of redisLifecycleEvents) {
    redisClient.on(eventName, () => {
      void syncAllSocketsWithRedisState();
    });

    pub.on(eventName, () => {
      void syncAllSocketsWithRedisState();
    });

    sub.on(eventName, () => {
      void syncAllSocketsWithRedisState();
    });
  }

  const obs = new PerformanceObserver((list) => {
    for (const entry of list.getEntries()) {
      logger.perfLog(`${entry.name}: ${entry.duration.toFixed(2)}ms`);
    }
    performance.clearMeasures();
  });

  obs.observe({ entryTypes: ["measure"], buffered: true });

  io.on("connection", async (socket: Socket) => {
    const instr = instrumentSocket(socket);
    const entry = createSocketEntry(instr);

    socketsState.set(instr.id, entry);

    logger.superLog(`Socket connecté : ${instr.id}`);

    emitSystemStatus(instr);
    await attachBusinessHandlers(entry);

    instr.on("disconnect", (reason: string) => {
      logger.superLog(`Socket déconnecté : ${instr.id} (${reason})`);

      if (isRedisReady()) {
        detachBusinessHandlers(entry);
      } else {
        detachBusinessHandlersSoft(entry);
      }

      socketsState.delete(instr.id);
    });

    instr.on("reconnect_attempt", () => {
      logger.superLog(`Tentative de reconnexion pour ${instr.id}`);
    });
  });

  process.on("SIGINT", () => {
    logger.superLog("Arrêt du serveur, déconnexion Redis");

    for (const entry of socketsState.values()) {
      if (isRedisReady()) {
        detachBusinessHandlers(entry);
      } else {
        detachBusinessHandlersSoft(entry);
      }
    }

    redisClient.disconnect();
    pub.disconnect();
    sub.disconnect();

    process.exit();
  });

  return io;
}
