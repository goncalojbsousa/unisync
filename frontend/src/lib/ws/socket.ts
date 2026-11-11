import { io, type Socket } from "socket.io-client";
import { browser } from "$app/environment";
import { API_URL } from "$lib/config";
import type { ClientToServerEvents, ServerToClientEvents } from "$lib/types/socket";

export type AppSocket = Socket<ServerToClientEvents, ClientToServerEvents>;

let socketInstance: AppSocket | null = null;

export function getSocket(): AppSocket | null {
  if (!browser) {
    return null;
  }

  if (!socketInstance) {
    socketInstance = io(API_URL, {
      path: "/socket.io/",
      withCredentials: true,
      autoConnect: false,
    });
  }

  return socketInstance;
}
