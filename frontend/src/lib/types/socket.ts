export interface ServerToClientEvents {
  "system:pong": (payload: { timestamp: string }) => void;
}

export interface ClientToServerEvents {
  "system:ping": () => void;
}
