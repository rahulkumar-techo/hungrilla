import { useEffect, useState, useRef } from "react";
import type { Socket } from "socket.io-client";
import { useUserStore } from "@/store/user.store";
import { getSocket, disconnectSocket } from "@/apis/socket";
import { subscribeSocketEvent, SocketEventName } from "@/utils/socketEvents";

/**
 * Reusable hook to obtain the current authenticated Socket.IO connection.
 * Automatically connects using current user's session if not already connected.
 *
 * @example
 * const { socket, isConnected } = useSocket();
 */
export function useSocket() {
  const [socket, setSocket] = useState<Socket | null>(() => getSocket());
  const [isConnected, setIsConnected] = useState<boolean>(() => !!getSocket()?.connected);
  const getSocketConnection = useUserStore((state) => state.getSocketConnection);
  const isAuthenticated = useUserStore((state) => state.isAuthenticated);

  const activeSocketRef = useRef<Socket | null>(null);

  useEffect(() => {
    let isMounted = true;
    let handleConnect: (() => void) | null = null;
    let handleDisconnect: (() => void) | null = null;

    if (isAuthenticated) {
      getSocketConnection().then((activeSocket) => {
        if (!isMounted || !activeSocket) return;

        activeSocketRef.current = activeSocket;
        setSocket(activeSocket);
        setIsConnected(activeSocket.connected);

        handleConnect = () => {
          if (isMounted) setIsConnected(true);
        };
        handleDisconnect = () => {
          if (isMounted) setIsConnected(false);
        };

        activeSocket.on("connect", handleConnect);
        activeSocket.on("disconnect", handleDisconnect);
      });
    } else {
      disconnectSocket();
      activeSocketRef.current = null;
      setSocket(null);
      setIsConnected(false);
    }

    return () => {
      isMounted = false;
      const currentSocket = activeSocketRef.current;
      if (currentSocket) {
        if (handleConnect) currentSocket.off("connect", handleConnect);
        if (handleDisconnect) currentSocket.off("disconnect", handleDisconnect);
      }
    };
  }, [isAuthenticated, getSocketConnection]);

  return {
    socket,
    isConnected,
  };
}

/**
 * Reusable hook to listen to a specific socket event with automatic cleanup on unmount.
 *
 * @param eventName The socket event name to listen to
 * @param handler Callback triggered when event is received
 *
 * @example
 * useSocketEvent("order_status_updated", (data) => {
 *   console.log("Order updated:", data);
 * });
 */
export function useSocketEvent<T = unknown>(
  eventName: SocketEventName,
  handler: (data: T) => void
) {
  const { socket } = useSocket();
  const savedHandler = useRef(handler);

  // Keep latest handler reference without re-subscribing unnecessarily
  useEffect(() => {
    savedHandler.current = handler;
  }, [handler]);

  useEffect(() => {
    if (!socket) return;

    const unsubscribe = subscribeSocketEvent<T>(socket, eventName, (data) => {
      savedHandler.current(data);
    });

    return unsubscribe;
  }, [socket, eventName]);
}
