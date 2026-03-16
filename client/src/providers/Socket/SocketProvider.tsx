import { useState, useEffect } from "react";
import { Socket, io } from "socket.io-client";
import { SocketContext } from "./context.js";
import { useFingerprint } from "../../hooks/Fingerprint/userFingerprint.js";
import { getServerUrl } from "../../config/appRuntime.js";
import { appConfig } from "../../config/appConfig.js";
import { isNullOrUndefined } from "../../utils/global.utils.js";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSpinner } from "@fortawesome/free-solid-svg-icons";
import type { Nullable } from "bertin-designsystem";
import type { TSocketPayload, TSocketStatusType } from "./types.js";
import { EVENTS } from "../../shared/data/events.js";

export default function SocketProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [connected, setConnected] = useState(false);
  const [socketStatus, setSocketStatus] =
    useState<Nullable<TSocketStatusType>>(null);

  const fingerprint = useFingerprint();

  useEffect(() => {
    const newSocket = io(getServerUrl(), {
      transports: [...appConfig.socket.transports],
      reconnection: appConfig.socket.reconnection,
      reconnectionAttempts: appConfig.socket.reconnectionAttempts,
      reconnectionDelay: appConfig.socket.reconnectionDelay,
    });

    const handleConnect = () => {
      console.log("Socket connectée:", newSocket.id);
      setSocket(newSocket);
      setConnected(true);
    };

    const handleDisconnect = (reason: string) => {
      console.log(`Socket déconnectée : ${reason}`);
      setConnected(false);
      if (reason === "io server disconnect") {
        newSocket.connect();
      }
    };

    const handleSystemStatus = (payload: TSocketPayload) => {
      if (isNullOrUndefined(payload) || isNullOrUndefined(payload.type)) {
        setSocketStatus(null);
      } else {
        const type = payload.type;
        setSocketStatus(type);
      }
    };

    newSocket.on("connect", handleConnect);
    newSocket.on(EVENTS.SYSTEM.SYSTEM_STATUS, handleSystemStatus);
    newSocket.on("disconnect", handleDisconnect);
    newSocket.on("reconnect_attempt", () => {
      console.log("Tentative de reconnexion...");
    });

    return () => {
      newSocket.off("connect", handleConnect);
      newSocket.off(EVENTS.SYSTEM.SYSTEM_STATUS, handleSystemStatus);
      newSocket.off("disconnect", handleDisconnect);
      newSocket.disconnect();
    };
  }, []);

  if (!socket || !connected || !fingerprint) return null;

  const loadingPage = (
    <div
      style={{
        width: "100%",
        height: "100%",
        position: "fixed",
        inset: 0,
        justifyContent: "center",
        alignItems: "center",
        display: "flex",
        color: "#40ccff",
        fontSize: 25,
        background: "#031c35",
      }}
    >
      <FontAwesomeIcon icon={faSpinner} spin />
    </div>
  );

  if (isNullOrUndefined(socketStatus)) return loadingPage;
  if (socketStatus === "loading") return loadingPage;

  return (
    <SocketContext.Provider value={{ socket, fingerprint }}>
      {children}
    </SocketContext.Provider>
  );
}
