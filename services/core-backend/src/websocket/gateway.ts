import { Server as HttpServer } from "http";
import { Server as SocketIoServer, Socket } from "socket.io";
import { verifyAccessToken } from "../utils/auth";
import { config } from "../config";
import { logger } from "../utils/logger";
import { SocketEvent, SocketEventPayloadMap } from "@disaster-platform/shared-types";

let io: SocketIoServer | null = null;

export function initWebsocketGateway(httpServer: HttpServer): SocketIoServer {
  io = new SocketIoServer(httpServer, {
    cors: {
      origin: config.corsOrigin,
      credentials: true,
    },
  });

  io.use((socket: Socket, next) => {
    const token = socket.handshake.auth?.token as string | undefined;

    if (!token) {
      return next(new Error("Authentication token missing"));
    }

    try {
      const payload = verifyAccessToken(token);
      socket.data.userId = payload.sub;
      socket.data.role = payload.role;
      return next();
    } catch {
      return next(new Error("Invalid or expired authentication token"));
    }
  });

  io.on("connection", (socket: Socket) => {
    logger.info({ userId: socket.data.userId, socketId: socket.id }, "WebSocket client connected");

    // All connected clients join a shared room for now — the operations
    // dashboard broadcasts to everyone. Agency/jurisdiction-scoped rooms are
    // a natural extension point once cross-agency views are built.
    socket.join("dashboard");

    socket.on("disconnect", () => {
      logger.info({ userId: socket.data.userId, socketId: socket.id }, "WebSocket client disconnected");
    });
  });

  return io;
}

export function getIo(): SocketIoServer {
  if (!io) {
    throw new Error("WebSocket gateway has not been initialized yet");
  }
  return io;
}

/**
 * Type-safe emit helper — ensures every broadcast matches the shared event
 * contract in @disaster-platform/shared-types.
 */
export function broadcast<E extends SocketEvent>(event: E, payload: SocketEventPayloadMap[E]): void {
  if (!io) {
    logger.warn({ event }, "Attempted to broadcast before WebSocket gateway was initialized");
    return;
  }
  io.to("dashboard").emit(event, payload);
}
