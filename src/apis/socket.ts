import { io, Socket } from "socket.io-client";

// Resolve WebSocket server URL (strip any trailing /api or trailing slash as per docs)
const RAW_URL =
  process.env.EXPO_PUBLIC_SOCKET_URL ||
  process.env.EXPO_SOCKET_URL ||
  process.env.EXPO_PUBLIC_API_URL ||
  "https://bnservice.online";

const SOCKET_URL = RAW_URL.replace(/\/api\/?$/, "").replace(/\/$/, "");

// Singleton socket instance
let socket: Socket | null = null;

/**
 * Initializes and connects to Socket.IO server with JWT auth token.
 * Passes auth token in handshake as { auth: { token: "Bearer <token>" } }.
 * If socket already exists, updates auth token and reconnects if disconnected.
 */
export const connectSocket = (token: string): Socket => {
  const formattedToken = token.startsWith("Bearer ") ? token : `Bearer ${token}`;

  // 1. Return active instance if already connected with same token
  if (socket?.connected) {
    return socket;
  }

  // 2. Create new socket instance if not created yet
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

    // Socket lifecycle listeners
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
    // Update auth token on existing instance
    socket.auth = { token: formattedToken };
  }

  // 3. Initiate connection
  if (!socket.connected) {
    socket.connect();
  }

  return socket;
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