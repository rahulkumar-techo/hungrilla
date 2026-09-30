import { useCallback, useMemo, useState } from "react";
import { useCustomerOrderSocket } from "./useCustomerOrderSocket";
import { useOrderDetail } from "./useOrder.hooks";
import { NotificationNewPayload, SocketOrderPayload } from "@/utils/socketEvents";

export interface UseLiveStatusUpdateOptions<T = any> {
  orderId?: string;
  initialOrder?: T | null;
  orderDataString?: string | null;
  enableToast?: boolean;
  onStatusChanged?: (newStatus: string, order: SocketOrderPayload) => void;
  onOtpReceived?: (otpCode: string) => void;
  onNotification?: (notification: NotificationNewPayload) => void;
}

/**
 * Formats timestamps or time strings into exact, human-readable 12-hour local time (e.g. "02:30 PM")
 */
export const formatExactTime = (timeValue?: string | number | null): string => {
  if (!timeValue) return "";

  const trimmed = typeof timeValue === "string" ? timeValue.trim() : timeValue;

  // If already in "hh:mm AM/PM" format
  if (typeof trimmed === "string" && /^\d{1,2}:\d{2}\s*(AM|PM|am|pm)$/i.test(trimmed)) {
    return trimmed.toUpperCase();
  }

  // If 24-hour time like "14:30" or "14:30:00"
  if (typeof trimmed === "string" && /^\d{1,2}:\d{2}(:\d{2})?$/.test(trimmed)) {
    const [hStr, mStr] = trimmed.split(":");
    let h = parseInt(hStr, 10);
    const m = mStr.padStart(2, "0");
    const ampm = h >= 12 ? "PM" : "AM";
    h = h % 12 || 12;
    return `${h.toString().padStart(2, "0")}:${m} ${ampm}`;
  }

  // Parse numeric timestamps or ISO string
  const num = typeof trimmed === "number" ? trimmed : Number(trimmed);
  let date: Date;
  if (!Number.isNaN(num) && num > 1000000000) {
    date = new Date(num < 10000000000 ? num * 1000 : num);
  } else {
    date = new Date(trimmed as string);
  }

  if (Number.isNaN(date.getTime())) {
    return String(timeValue);
  }

  return date.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
};

/**
 * Normalizes backend order status string to match CurrentOrderCard 5-step timeline:
 * 0: Pending (placed, pending)
 * 1: Confirmed (accepted, confirmed)
 * 2: Preparing (preparing, cooking, in_kitchen, ready, ready_for_pickup)
 * 3: Out For Delivery (picked_up, on_the_way, out_for_delivery, delivering)
 * 4: Delivered (delivered, completed, done)
 */
export const getCurrentOrderCardStepIndex = (status?: string | null): number => {
  if (!status) return 0;
  const s = status.toLowerCase().trim().replace(/[\s-]+/g, "_");
  if (s === "delivered" || s === "completed" || s === "done") return 4;
  if (
    s === "out_for_delivery" ||
    s === "on_the_way" ||
    s === "picked_up" ||
    s === "delivering"
  ) {
    return 3;
  }
  if (
    s === "preparing" ||
    s === "cooking" ||
    s === "in_kitchen" ||
    s === "ready" ||
    s === "ready_for_pickup"
  ) {
    return 2;
  }
  if (s === "accepted" || s === "confirmed") {
    return 1;
  }
  return 0; // "placed", "pending"
};

/**
 * Normalizes backend order status string to match CustomerOrderTrackingScreen 5-step stepper:
 * 0: Order Placed (placed, pending, accepted, confirmed)
 * 1: Preparing Your Food (preparing, cooking, in_kitchen)
 * 2: Food Packed & Ready (ready, ready_for_pickup)
 * 3: Out for Delivery (picked_up, on_the_way, out_for_delivery, delivering)
 * 4: Order Delivered (delivered, completed, done)
 */
export const getTrackingScreenStepIndex = (status?: string | null): number => {
  if (!status) return 0;
  const s = status.toLowerCase().trim().replace(/[\s-]+/g, "_");
  if (s === "delivered" || s === "completed" || s === "done") return 4;
  if (
    s === "out_for_delivery" ||
    s === "on_the_way" ||
    s === "picked_up" ||
    s === "delivering"
  ) {
    return 3;
  }
  if (s === "ready" || s === "ready_for_pickup") return 2;
  if (s === "preparing" || s === "cooking" || s === "in_kitchen") return 1;
  return 0; // "placed", "pending", "accepted", "confirmed"
};

export const getOrderStatusStepIndex = getCurrentOrderCardStepIndex;

/**
 * Helper to check if order is in a delivery transit state
 */
export const isOrderStatusOutForDelivery = (status?: string | null): boolean => {
  if (!status) return false;
  const s = status.toLowerCase().trim().replace(/[\s-]+/g, "_");
  return (
    s === "out_for_delivery" ||
    s === "on_the_way" ||
    s === "picked_up" ||
    s === "delivering"
  );
};

/**
 * Helper to check if order is cancelled or rejected
 */
export const isOrderStatusCancelled = (status?: string | null): boolean => {
  if (!status) return false;
  const s = status.toLowerCase().trim();
  return s === "cancelled" || s === "rejected";
};

/**
 * Reusable Hook for Live Order Status Updates via Socket.IO
 *
 * Can be used by:
 * - `CustomerOrderTrackingScreen`: Full tracking screen with live stepper, OTP card, and notifications
 * - `CurrentOrderCard`: Active order cards on home/orders tabs for instant live status reflection
 */
export function useLiveStatusUpdate<T extends { id?: string; orderStatus?: any; deliveryVerificationCode?: any } = any>(
  orderIdOrOptions?: string | UseLiveStatusUpdateOptions<T>,
  fallbackInitialOrder?: T | null
) {
  const options: UseLiveStatusUpdateOptions<T> = useMemo(() => {
    if (typeof orderIdOrOptions === "string") {
      return {
        orderId: orderIdOrOptions,
        initialOrder: fallbackInitialOrder,
      };
    }
    return orderIdOrOptions || {};
  }, [orderIdOrOptions, fallbackInitialOrder]);

  const {
    orderId: rawOrderId,
    initialOrder: propInitialOrder,
    orderDataString,
    enableToast = true,
    onStatusChanged,
    onOtpReceived,
    onNotification,
  } = options;

  // 1. Try parsing JSON string if passed (e.g. from route params)
  const parsedOrderFromParam = useMemo(() => {
    if (!orderDataString) return null;
    try {
      return JSON.parse(orderDataString) as T;
    } catch (e) {
      console.warn("[useLiveStatusUpdate] Failed to parse orderDataString", e);
      return null;
    }
  }, [orderDataString]);

  const baseOrder = propInitialOrder || parsedOrderFromParam || null;
  const orderId = rawOrderId || baseOrder?.id || "";

  // 2. In-app floating toast notification state
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const clearToast = useCallback(() => setToastMessage(null), []);

  // 3. REST Polling Fallback when socket is disconnected or to ensure real-time accuracy
  const { data: polledRes } = useOrderDetail(orderId, {
    enabled: Boolean(orderId),
    refetchInterval: (query) => {
      const current = (query?.state?.data as any)?.order || (query?.state?.data as any)?.data || baseOrder || liveOrder;
      const st = (current?.orderStatus || "").toLowerCase().trim();
      const isTerminal = st === "delivered" || st === "completed" || st === "done" || st === "cancelled" || st === "rejected";
      if (isTerminal) return false;
      // Fast poll (every 4s) when websocket is not connected
      return isConnected ? 25000 : 4000;
    },
  });

  const polledOrder = ((polledRes as any)?.order || polledRes?.data || (polledRes as any)?.data?.order || polledRes || null) as (T & SocketOrderPayload) | null;

  // 4. Connect to Customer Order Socket
  const {
    liveOrder,
    isConnected,
    otpCode: socketOtp,
    partnerLocation: socketPartnerLocation,
    latestNotification,
  } = useCustomerOrderSocket({
    orderId,
    onStatusChanged: (newStatus, updatedOrder) => {
      if (enableToast) {
        setToastMessage(`Order status updated: ${newStatus.replace(/_/g, " ").toUpperCase()}`);
      }
      onStatusChanged?.(newStatus, updatedOrder);
    },
    onOtpReceived: (code) => {
      if (enableToast) {
        setToastMessage(`Doorstep OTP Code: ${code}`);
      }
      onOtpReceived?.(code);
    },
    onNotification: (notif) => {
      if (enableToast) {
        setToastMessage(notif.title || notif.message);
      }
      onNotification?.(notif);
    },
  });

  // 5. Merged order data: live socket properties > polled REST data > initial/server order
  const order = useMemo(() => {
    if (!baseOrder && !liveOrder && !polledOrder) return null;
    return {
      ...(baseOrder || {}),
      ...(polledOrder || {}),
      ...(liveOrder || {}),
    } as T & SocketOrderPayload;
  }, [baseOrder, polledOrder, liveOrder]);

  const partnerLocation = socketPartnerLocation || order?.partnerCurrentLocation;

  // 5. Derived state helpers
  const rawStatus =
    order?.orderStatus ||
    (order as any)?.status ||
    (order as any)?.order_status ||
    liveOrder?.orderStatus ||
    (liveOrder as any)?.status ||
    baseOrder?.orderStatus ||
    (baseOrder as any)?.status ||
    "";
  const orderStatus = String(rawStatus);
  const currentStep = useMemo(() => getOrderStatusStepIndex(orderStatus), [orderStatus]);
  const isCancelled = useMemo(() => isOrderStatusCancelled(orderStatus), [orderStatus]);
  const isOutForDelivery = useMemo(() => isOrderStatusOutForDelivery(orderStatus), [orderStatus]);
  const isDelivered = currentStep === 4 || orderStatus.toLowerCase().trim() === "delivered" || orderStatus.toLowerCase().trim() === "completed";
  const effectiveOtp = socketOtp || order?.deliveryVerificationCode || null;

  return {
    orderId,
    order,
    liveOrder,
    orderStatus,
    currentStep,
    isCancelled,
    isOutForDelivery,
    isDelivered,
    effectiveOtp,
    partnerLocation,
    isConnected,
    latestNotification,
    toastMessage,
    setToastMessage,
    clearToast,
  };
}