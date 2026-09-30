import { io, Socket } from "socket.io-client";

// Resolve WebSocket server URL (strip any trailing /api or trailing slash as per docs)
const RAW_URL =
  process.env.EXPO_PUBLIC_SOCKET_URL ||
  process.env.EXPO_PUBLIC_API_URL ||
  "https://bnservice.online";

const SOCKET_URL = RAW_URL
  .replace(/^ws:\/\//i, "http://")
  .replace(/^wss:\/\//i, "https://")
  .replace(/\/api\/?$/, "")
  .replace(/\/$/, "");

let socket: Socket | null = null;
let connectionPromise: Promise<Socket> | null = null;

/**
 * Initializes and connects to Socket.IO server with JWT auth token.
 * Passes auth token in handshake as { auth: { token: "Bearer <token>" } }.
 * If socket already exists, updates auth token and connects safely.
 */
export const connectSocket = async (token: string): Promise<Socket> => {
  const formattedToken = token.startsWith("Bearer ") ? token : `Bearer ${token}`;

  if (socket?.connected) {
    return socket;
  }

  if (connectionPromise) {
    return connectionPromise;
  }

  connectionPromise = (async () => {
    try {
      const rawToken = formattedToken.replace(/^Bearer\s+/i, "");

      if (!socket) {
        socket = io(SOCKET_URL, {
          path: "/socket.io",
          auth: {
            token: formattedToken,
            accessToken: rawToken,
          },
          query: {
            token: formattedToken,
          },
          extraHeaders: {
            Authorization: formattedToken,
          },
          transports: ["polling", "websocket"],
          reconnection: true,
          reconnectionAttempts: 5,
          reconnectionDelay: 2000,
          autoConnect: false,
        });

        socket.on("connect", () => {
          console.log("[Socket] Connected successfully, ID:", socket?.id);
        });

        socket.on("disconnect", (reason) => {
          console.log("[Socket] Disconnected:", reason);
        });

        socket.on("connect_error", (error: any) => {
          const detail =
            error?.data?.message ||
            error?.description ||
            error?.context?.statusText ||
            error?.message ||
            "Unknown socket connection error";

          console.warn(`[Socket] Connection error: ${detail}`);

          // If server rejects authentication or token is invalid, stop auto-reconnection loop
          if (
            detail.includes("server error") ||
            detail.includes("Authentication") ||
            detail.includes("token") ||
            detail.includes("jwt") ||
            detail.includes("Unauthorized")
          ) {
            socket?.disconnect();
          }
        });
      } else {
        socket.auth = { token: formattedToken, accessToken: rawToken };
        if ((socket as any).io?.opts) {
          (socket as any).io.opts.query = { token: formattedToken };
          (socket as any).io.opts.extraHeaders = { Authorization: formattedToken };
        }
      }

      if (!socket.connected) {
        socket.connect();
      }

      return socket;
    } finally {
      connectionPromise = null;
    }
  })();

  return connectionPromise;
};

/**
 * Returns current socket instance (or null if not initialized).
 */
export const getSocket = (): Socket | null => socket;

/**
 * Disconnects and cleans up socket instance.
 */
export const disconnectSocket = (): void => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};