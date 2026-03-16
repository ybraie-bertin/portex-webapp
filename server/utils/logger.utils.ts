import dotenv from "dotenv";
import { TLogLevel } from "../types/logger.types";

dotenv.config();

class Logger {
  private enabled: boolean;
  private perfEnabled: boolean;
  private levels: Record<TLogLevel, number>;
  private currentLevel: TLogLevel;

  constructor() {
    const logEnabled = process.env.LOG_ENABLED;
    const perfEnabled = process.env.LOG_PERF_ENABLED;

    this.enabled = logEnabled === "true";
    this.perfEnabled = perfEnabled === "true";

    this.levels = {
      debug: 0,
      info: 1,
      warn: 2,
      error: 3,
    };

    this.currentLevel = "debug";
  }

  private getTimestamp(): string {
    return new Date().toISOString();
  }

  private isLogLevel(value: string): value is TLogLevel {
    return value in this.levels;
  }

  setLevel(level: TLogLevel): void {
    this.currentLevel = level;
  }

  log(...args: unknown[]): void {
    if (!this.enabled) return;

    let level: TLogLevel = "info";
    const firstArg = args[0];

    if (
      typeof firstArg === "string" &&
      this.isLogLevel(firstArg.toLowerCase())
    ) {
      level = firstArg.toLowerCase() as TLogLevel;
      args.shift();
    }

    const timestamp = this.getTimestamp();

    switch (level) {
      case "error":
        console.error(`[${timestamp}] [ERROR]`, ...args);
        break;
      case "warn":
        console.warn(`[${timestamp}] [WARN]`, ...args);
        break;
      case "info":
        console.info(`[${timestamp}] [INFO]`, ...args);
        break;
      default:
        console.log(`[${timestamp}] [${level.toUpperCase()}]`, ...args);
    }
  }

  perfLog(...args: unknown[]): void {
    if (!this.perfEnabled) return;

    const timestamp = this.getTimestamp();
    console.error(`[${timestamp}] [PERF]`, ...args);
  }

  superLog(...args: unknown[]): void {
    let level: TLogLevel = "info";
    const firstArg = args[0];

    if (
      typeof firstArg === "string" &&
      this.isLogLevel(firstArg.toLowerCase())
    ) {
      level = firstArg.toLowerCase() as TLogLevel;
      args.shift();
    }

    const timestamp = this.getTimestamp();

    switch (level) {
      case "error":
        console.error(`[${timestamp}] [ERROR]`, ...args);
        break;
      case "warn":
        console.warn(`[${timestamp}] [WARN]`, ...args);
        break;
      case "info":
        console.info(`[${timestamp}] [INFO]`, ...args);
        break;
      default:
        console.log(`[${timestamp}] [${level.toUpperCase()}]`, ...args);
    }
  }
}

const logger = new Logger();
export default logger;
