import { Socket } from "socket.io";

export type TMockSocketCleanup = () => void;
export type TMockHandlerFactory = (socket: Socket) => TMockSocketCleanup;
