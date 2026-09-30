import { useCallback, useEffect, useRef, useState } from "react";
import { AppState, AppStateStatus } from "react-native";
import * as Network from "expo-network";
import { onlineManager } from "@tanstack/react-query";

export interface NetworkStatus {
  isConnected: boolean;
  isInternetReachable: boolean | null;
  isOffline: boolean;
  isReconnected: boolean;
  checkConnection: () => Promise<boolean>;
}

export function useNetworkStatus(): NetworkStatus {
  const [isConnected, setIsConnected] = useState(true);
  const [isInternetReachable, setIsInternetReachable] = useState<boolean | null>(true);
  const [isReconnected, setIsReconnected] = useState(false);
  const wasOfflineRef = useRef(false);
  const reconnectedTimerRef = useRef<NodeJS.Timeout | null>(null);

  const updateNetworkState = useCallback(async () => {
    try {
      const state = await Network.getNetworkStateAsync();
      const connected = Boolean(state.isConnected);
      const reachable = state.isInternetReachable ?? connected;
      const online = connected && reachable !== false;

      // Sync with TanStack Query
      onlineManager.setOnline(online);

      setIsConnected(connected);
      setIsInternetReachable(reachable);

      if (!online) {
        wasOfflineRef.current = true;
        setIsReconnected(false);
        if (reconnectedTimerRef.current) {
          clearTimeout(reconnectedTimerRef.current);
          reconnectedTimerRef.current = null;
        }
      } else if (wasOfflineRef.current) {
        // Was previously offline, now back online
        wasOfflineRef.current = false;
        setIsReconnected(true);
        if (reconnectedTimerRef.current) {
          clearTimeout(reconnectedTimerRef.current);
        }
        reconnectedTimerRef.current = setTimeout(() => {
          setIsReconnected(false);
        }, 3000);
      }
      return online;
    } catch {
      return true;
    }
  }, []);

  useEffect(() => {
    // Initial check
    updateNetworkState();

    // Check periodically
    const interval = setInterval(updateNetworkState, 4000);

    // Check on app resume
    const subscription = AppState.addEventListener("change", (status: AppStateStatus) => {
      if (status === "active") {
        updateNetworkState();
      }
    });

    return () => {
      clearInterval(interval);
      subscription.remove();
      if (reconnectedTimerRef.current) {
        clearTimeout(reconnectedTimerRef.current);
      }
    };
  }, [updateNetworkState]);

  const isOffline = !isConnected || isInternetReachable === false;

  return {
    isConnected,
    isInternetReachable,
    isOffline,
    isReconnected,
    checkConnection: updateNetworkState,
  };
}
