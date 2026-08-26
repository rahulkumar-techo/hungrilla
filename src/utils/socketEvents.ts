import type { Socket } from "socket.io-client";

/**
 * Socket event name constants to avoid typos across screens and components.
 */
export const SOCKET_EVENTS = {
  // Client -> Server Room Events
  JOIN_ORDER: "join_order",
  LEAVE_ORDER: "leave_order",
  JOIN_RIDER_ROOM: "join_rider_room",
  LEAVE_RIDER_ROOM: "leave_rider_room",

  // Server -> Client Broadcast & Order Events
  ORDER_STATUS_UPDATED: "order_status_updated",
  ORDER_LOCATION_UPDATED: "order_location_updated",
  NEW_ORDER_BROADCAST: "new_order_broadcast",
  RIDER_LOCATION_UPDATE: "rider_location_update",
} as const;

export type SocketEventName = typeof SOCKET_EVENTS[keyof typeof SOCKET_EVENTS] | string;

/**
 * Typed Payload Definitions
 */
export interface OrderStatusUpdatedPayload {
  orderId: string;
  status: string;
  updatedAt?: string;
  [key: string]: unknown;
}

export interface OrderLocationUpdatedPayload {
  orderId: string;
  latitude: number;
  longitude: number;
  updatedAt?: string;
}

export interface NewOrderBroadcastPayload {
  orderId: string;
  restaurantId: string;
  restaurantName?: string;
  deliveryAddress?: string;
  payout?: number;
  totalAmount?: number;
  itemsCount?: number;
  [key: string]: unknown;
}

export interface RiderLocationPayload {
  riderId: string;
  orderId?: string;
  latitude: number;
  longitude: number;
  updatedAt?: string;
}

/**
 * Generic reusable helper to subscribe to any socket event.
 * Automatically returns a cleanup function to unsubscribe.
 *
 * @example
 * const unsubscribe = subscribeSocketEvent(socket, "order_status_updated", (data) => {
 *   console.log(data);
 * });
 * // Later when unmounting:
 * unsubscribe();
 */
export const subscribeSocketEvent = <T = unknown>(
  socket: Socket,
  event: SocketEventName,
  callback: (data: T) => void
): (() => void) => {
  socket.on(event, callback as (...args: unknown[]) => void);

  // Return unsubscribe function
  return () => {
    socket.off(event, callback as (...args: unknown[]) => void);
  };
};

/**
 * Subscribe to order status updates.
 */
export const onOrderStatusUpdated = (
  socket: Socket,
  callback: (data: OrderStatusUpdatedPayload) => void
) => {
  return subscribeSocketEvent<OrderStatusUpdatedPayload>(
    socket,
    SOCKET_EVENTS.ORDER_STATUS_UPDATED,
    callback
  );
};

/**
 * Subscribe to order/delivery location updates.
 */
export const onOrderLocationUpdated = (
  socket: Socket,
  callback: (data: OrderLocationUpdatedPayload) => void
) => {
  return subscribeSocketEvent<OrderLocationUpdatedPayload>(
    socket,
    SOCKET_EVENTS.ORDER_LOCATION_UPDATED,
    callback
  );
};

/**
 * Subscribe to new broadcasted orders (e.g. for riders / delivery partners).
 */
export const onNewOrderBroadcast = (
  socket: Socket,
  callback: (data: NewOrderBroadcastPayload) => void
) => {
  return subscribeSocketEvent<NewOrderBroadcastPayload>(
    socket,
    SOCKET_EVENTS.NEW_ORDER_BROADCAST,
    callback
  );
};

/**
 * Join an order-specific room to receive updates for that order.
 */
export const joinOrder = (socket: Socket, orderId: string) => {
  socket.emit(SOCKET_EVENTS.JOIN_ORDER, { orderId });
};

/**
 * Leave an order-specific room when leaving the order screen.
 */
export const leaveOrder = (socket: Socket, orderId: string) => {
  socket.emit(SOCKET_EVENTS.LEAVE_ORDER, { orderId });
};

/**
 * Join rider room to receive nearby delivery broadcasts.
 */
export const joinRiderRoom = (socket: Socket, riderId: string) => {
  socket.emit(SOCKET_EVENTS.JOIN_RIDER_ROOM, { riderId });
};

/**
 * Leave rider room when rider goes offline.
 */
export const leaveRiderRoom = (socket: Socket, riderId: string) => {
  socket.emit(SOCKET_EVENTS.LEAVE_RIDER_ROOM, { riderId });
};