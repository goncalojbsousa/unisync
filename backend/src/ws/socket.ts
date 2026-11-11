import { Server as BunEngine } from "@socket.io/bun-engine";
import { Server as SocketIOServer } from "socket.io";
import { env } from "../config/env";
import { auth } from "../lib/auth";
import type {
  ClientToServerEvents,
  InterServerEvents,
  ServerToClientEvents,
  SocketData,
} from "../types/socket";

export const io = new SocketIOServer<
  ClientToServerEvents,
  ServerToClientEvents,
  InterServerEvents,
  SocketData
>();

export const socketEngine = new BunEngine({
  path: "/socket.io/",
  cors: {
    origin: env.webOrigin,
    credentials: true,
  },
});

io.bind(socketEngine);

io.use(async (socket, next) => {
  try {
    const cookieHeader = socket.handshake.headers.cookie;
    if (cookieHeader) {
      const session = await auth.api.getSession({
        headers: new Headers({ cookie: cookieHeader }),
      });
      if (session?.user) {
        socket.data.userId = session.user.id;
      }
    }
  } catch {
    // Conexões anónimas continuam permitidas na base; eventos privados validam socket.data.userId
  }
  next();
});

io.on("connection", (socket) => {
  if (socket.data.userId) {
    socket.join(`user:${socket.data.userId}`);
  }

  socket.on("system:ping", () => {
    socket.emit("system:pong", {
      timestamp: new Date().toISOString(),
    });
  });
});
