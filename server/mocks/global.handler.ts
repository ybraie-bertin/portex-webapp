import type { Socket } from "socket.io";
import type { Redis, TRedisMessageHandler } from "../types/redis.types.ts";
import logger from "../utils/logger.utils.ts";
import {
  TMockHandlerFactory,
  TMockSocketCleanup,
} from "../types/mocker.types.ts";

const activeSockets = new Set<Socket>();
const intervalMap = new Map<string, NodeJS.Timeout>();

let redisMockHandler: TRedisMessageHandler | null = null;

export function initMockPubSub(pub: Redis, sub: Redis): TMockHandlerFactory {
  logger.superLog("[MOCK] Mode mock actif");

  const startMocking = (): void => {
    if (intervalMap.size > 0) return;

    logger.superLog("[MOCK] Activation du serveur mock");

    if (!redisMockHandler) {
      redisMockHandler = async (channel: string, message: string) => {
        console.log("Message", message, "on", channel);
      };

      sub.on("message", redisMockHandler);
    }
  };

  const stopMocking = (): void => {
    logger.superLog("[MOCK] Arrêt du serveur mock");

    for (const [, interval] of intervalMap) {
      clearInterval(interval);
    }
    intervalMap.clear();

    if (redisMockHandler) {
      sub.off("message", redisMockHandler);
      redisMockHandler = null;
    }
  };

  return function mockGlobalHandler(socket: Socket): TMockSocketCleanup {
    activeSockets.add(socket);
    logger.superLog(`[MOCK] Socket ${socket.id} connectée`);

    if (activeSockets.size === 1) {
      startMocking();
    }

    return () => {
      activeSockets.delete(socket);
      logger.superLog(`[MOCK] Socket ${socket.id} déconnectée`);

      if (activeSockets.size === 0) {
        stopMocking();
      }
    };
  };
}
