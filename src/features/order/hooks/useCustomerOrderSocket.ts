import { useEffect, useState, useCallback } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useSocket } from "@/hooks/useSocket";
import {
  onOrderUpdated,
  onNotificationNew,
  OrderUpdatedEnvelope,
  NotificationNewPayload,
  SocketOrderPayload,
} from "@/utils/socketEvents";

interface UseCustomerOrderSocketOptions {
  orderId?: string;
  onStatusChanged?: (newStatus: string, order: SocketOrderPayload) => void;
  onOtpReceived?: (otpCode: string) => void;
  onNotification?: (notification: NotificationNewPayload) => void;
}

/**
 * Custom hook for Customer Real-Time Order Updates via Socket.IO.
 *
 * Implements SOCKET.md specification:
 * - Listens to `order:updated`
 * - Listens to `notification:new`
 * - Automatically updates TanStack Query caches for real-time reactivity
 * - Tracks live delivery partner GPS location and doorstep verification OTP code
 */
export function useCustomerOrderSocket(options: UseCustomerOrderSocketOptions = {}) {
  const { orderId, onStatusChanged, onOtpReceived, onNotification } = options;
  const { socket, isConnected } = useSocket();
  const queryClient = useQueryClient();

  const [liveOrder, setLiveOrder] = useState<SocketOrderPayload | null>(null);
  const [latestNotification, setLatestNotification] = useState<NotificationNewPayload | null>(null);

  // ---------------------------------------------------------------------------
  // 1. Handle `order:updated` Event Bus
  // ---------------------------------------------------------------------------
  const handleOrderUpdated = useCallback(
    (envelope: OrderUpdatedEnvelope) => {
      const order = envelope.order;
      if (!order) return;

      // Filter by orderId if a specific orderId is being tracked
      if (orderId && order.id !== orderId) {
        return;
      }

      setLiveOrder((prev) => ({
        ...(prev || {}),
        ...order,
      }));

      // Update React Query caches synchronously so all screens see fresh data immediately
      queryClient.setQueryData(["order", order.id], (old: any) => ({
        ...(old || {}),
        ...(order || {}),
      }));

      queryClient.setQueryData(["activeOrderDetails", order.id], (old: any) => ({
        ...(old || {}),
        order: {
          ...(old?.order || {}),
          ...order,
        },
      }));

      // Invalidate relevant order lists
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      queryClient.invalidateQueries({ queryKey: ["orderHistory"] });

      // Trigger status changed callback
      if (envelope.eventType === "status_changed" || order.orderStatus) {
        onStatusChanged?.(order.orderStatus, order);
      }

      // Trigger OTP received callback when verification is requested
      if (
        envelope.eventType === "verification_requested" &&
        order.deliveryVerificationCode
      ) {
        onOtpReceived?.(order.deliveryVerificationCode);
      }
    },
    [orderId, queryClient, onStatusChanged, onOtpReceived]
  );

  // ---------------------------------------------------------------------------
  // 2. Handle `notification:new` Event Bus
  // ---------------------------------------------------------------------------
  const handleNotificationNew = useCallback(
    (payload: NotificationNewPayload) => {
      setLatestNotification(payload);

      // Invalidate notifications query cache so unread badge count updates
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
      queryClient.invalidateQueries({ queryKey: ["riderNotifications"] });

      onNotification?.(payload);
    },
    [queryClient, onNotification]
  );

  // ---------------------------------------------------------------------------
  // 3. Register Socket Subscriptions
  // ---------------------------------------------------------------------------
  useEffect(() => {
    if (!socket) return;

    const unsubOrder = onOrderUpdated(socket, handleOrderUpdated);
    const unsubNotif = onNotificationNew(socket, handleNotificationNew);

    return () => {
      unsubOrder();
      unsubNotif();
    };
  }, [socket, handleOrderUpdated, handleNotificationNew]);

  return {
    socket,
    isConnected,
    liveOrder,
    latestNotification,
    partnerLocation: liveOrder?.partnerCurrentLocation,
    otpCode: liveOrder?.deliveryVerificationCode,
    orderStatus: liveOrder?.orderStatus,
  };
}
