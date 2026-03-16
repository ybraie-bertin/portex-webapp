import { appConfig } from "./appConfig.js";

export function getServerUrl(): string {
  if (appConfig.socket.url) return appConfig.socket.url;

  return `${window.location.protocol}//${window.location.hostname}:${appConfig.socket.port}`;
}
