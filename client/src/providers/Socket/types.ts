import { Socket } from "socket.io-client";

export type SocketContextType = {
  socket: Socket;
  fingerprint: string;
};

export type TSocketStatusType = "loading" | "ready";

export type TSocketPayload = {
  type: TSocketStatusType;
  redis: {
    command: unknown;
    pub: unknown;
    sub: unknown;
    ready: boolean;
  };
};
