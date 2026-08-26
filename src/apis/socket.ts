import { io, Socket } from "socket.io-client";

// Resolve WebSocket server URL from environment variables or fallback
const SOCKET_URL =
  process.env.EXPO_PUBLIC_SOCKET_URL ||
  process.env.EXPO_SOCKET_URL ||
  process.env.EXPO_PUBLIC_API_URL ||
  "https://bnservice.online";

// Singleton socket instance
let socket: Socket | null = null;

/**
 * Initializes and connects to Socket.IO server with JWT auth token.
 * If socket is already connected, returns existing socket instance.
 */
export const connectSocket = (token: string): Socket => {
  // 1. Return active instance if already connected
  if (socket?.connected) {
    return socket;
  }

  // 2. Create new socket instance if not created yet
  if (!socket) {
    socket = io(SOCKET_URL, {
      auth: {
        token: `Bearer ${token}`,
      },
      transports: ["websocket"],
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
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
      console.log("[Socket] Connection error:", error.message);
    });
  } else {
    // Update auth token on existing instance
    socket.auth = { token: `Bearer ${token}` };
  }

  // 3. Initiate connection
  socket.connect();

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