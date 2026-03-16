import { createContext } from "react";
import type { SocketContextType } from "./types.js";

export const SocketContext = createContext<SocketContextType | undefined>(
  undefined,
);
