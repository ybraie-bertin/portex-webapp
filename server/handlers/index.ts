import { Socket } from "socket.io";
import logger from "../utils/logger.utils.ts";
import { Redis } from "../types/redis.types.ts";

export async function registerHandlers(
  socket: Socket,
  redisClient: Redis,
  sub: Redis,
  pub: Redis,
): Promise<() => void> {
  logger.superLog(`Connexion aux gestionnaires pour le socket ${socket.id}`);

  return () => {
    logger.superLog(
      `Tous les gestionnaires ont été désenregistrés pour le socket ${socket.id}`,
    );
  };
}
