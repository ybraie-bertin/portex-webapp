import type { Socket } from "socket.io";

export type TSocketEventHandler = (
  ...args: unknown[]
) => unknown | Promise<unknown>;
export type TSocketAck = (...args: unknown[]) => void;

export type TSocketStatusPayload = {
  type: "ready" | "loading";
  reason?: string;
  redis: {
    command: string;
    pub: string;
    sub: string;
    ready: boolean;
  };
};

export type TSocketEntry = {
  socket: Socket;
  handlersRegistered: boolean;
  handlersRegistering: boolean;
  unregister: null | (() => void | Promise<void>);
  unregisterMock: null | (() => void | Promise<void>);
};
