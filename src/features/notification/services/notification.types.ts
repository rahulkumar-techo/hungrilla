export enum NotificationType {
  NEW_ORDER = 'NEW_ORDER',
  ORDER_ACCEPTED = 'ORDER_ACCEPTED',
  ORDER_PREPARING = 'ORDER_PREPARING',
  DRIVER_ASSIGNED = 'DRIVER_ASSIGNED',
  DRIVER_NEARBY = 'DRIVER_NEARBY',
  ORDER_PICKED_UP = 'ORDER_PICKED_UP',
  ORDER_DELIVERED = 'ORDER_DELIVERED',
  ORDER_CANCELLED = 'ORDER_CANCELLED',
  PAYMENT_RECEIVED = 'PAYMENT_RECEIVED',
  PAYMENT_FAILED = 'PAYMENT_FAILED',
  REFUND_PROCESSED = 'REFUND_PROCESSED',
  INVOICE_READY = 'INVOICE_READY',
  PROMOTION = 'PROMOTION',
  SYSTEM = 'SYSTEM',
}

export enum NotificationRole {
  CUSTOMER = 'CUSTOMER',
  RESTAURANT = 'RESTAURANT',
  DELIVERY = 'DELIVERY',
}

export interface NotificationData {
  [key: string]: unknown;
  type: NotificationType;
  orderId?: string;
  invoiceId?: string;
  restaurantId?: string;
  driverId?: string;
  paymentId?: string;
  screen?: string;
  params?: Record<string, unknown>;
}

export interface AppNotification {
  id: string;
  title: string;
  body: string;
  read: boolean;
  createdAt: string;
  role: NotificationRole;
  data: NotificationData;
}

export interface PushNotificationPayload {
  to: string;
  title: string;
  body: string;
  sound?: 'default' | null;
  badge?: number;
  data: NotificationData;
}

export interface PushToken {
  token: string;
  platform: 'android' | 'ios';
}

export interface NotificationPreferences {
  orders: boolean;
  promotions: boolean;
  payments: boolean;
  system: boolean;
  sound: boolean;
  vibration: boolean;
}

export interface NotificationResponse {
  success: boolean;
  message?: string;
}