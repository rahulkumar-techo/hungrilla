import { io, Socket } from "socket.io-client";

// Resolve WebSocket server URL (strip any trailing /api or trailing slash as per docs)
const RAW_URL =
  process.env.EXPO_PUBLIC_SOCKET_URL ||
  process.env.EXPO_SOCKET_URL ||
  process.env.EXPO_PUBLIC_API_URL ||
  "https://bnservice.online";

const SOCKET_URL = RAW_URL.replace(/\/api\/?$/, "").replace(/\/$/, "");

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
      if (!socket) {
        socket = io(SOCKET_URL, {
          path: "/socket.io",
          auth: {
            token: formattedToken,
          },
          transports: ["websocket", "polling"],
          reconnection: true,
          reconnectionAttempts: 10,
          reconnectionDelay: 1500,
          autoConnect: false,
        });

        socket.on("connect", () => {
          console.log("[Socket] Connected successfully, ID:", socket?.id);
        });

        socket.on("disconnect", (reason) => {
          console.log("[Socket] Disconnected:", reason);
        });

        socket.on("connect_error", (error) => {
          console.warn("[Socket] Connection error:", error.message);
        });
      } else {
        socket.auth = { token: formattedToken };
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