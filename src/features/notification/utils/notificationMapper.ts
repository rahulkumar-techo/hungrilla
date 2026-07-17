import * as Notifications from 'expo-notifications';

import {
    AppNotification,
    NotificationData,
    NotificationRole,
    NotificationType,
} from '../services/notification.types';


//This utility converts an Expo notification payload into your app's
//  AppNotification model before storing it in Zustand. 


const isNotificationType = (
    value: unknown,
): value is NotificationType =>
    typeof value === 'string' &&
    Object.values(NotificationType).includes(value as NotificationType);

const isNotificationRole = (
    value: unknown,
): value is NotificationRole =>
    typeof value === 'string' &&
    Object.values(NotificationRole).includes(value as NotificationRole);

export const mapExpoNotification = (
    notification: Notifications.Notification,
): AppNotification => {
    const request = notification.request.content;

    const rawData = request.data as Partial<NotificationData> & {
        role?: NotificationRole;
    };

    return {
        id: notification.request.identifier,
        title: request.title ?? '',
        body: request.body ?? '',
        read: false,
        createdAt: new Date().toISOString(),
        role: isNotificationRole(rawData.role)
            ? rawData.role
            : NotificationRole.CUSTOMER,
        data: {
            type: isNotificationType(rawData.type)
                ? rawData.type
                : NotificationType.SYSTEM,
            orderId: rawData.orderId,
            invoiceId: rawData.invoiceId,
            restaurantId: rawData.restaurantId,
            driverId: rawData.driverId,
            paymentId: rawData.paymentId,
            screen: rawData.screen,
            params: rawData.params,
        },
    };
};

export const mapNotificationResponse = (
    response: Notifications.NotificationResponse,
): NotificationData => {
    const data =
        response.notification.request.content.data as Partial<NotificationData>;

    return {
        type: isNotificationType(data.type)
            ? data.type
            : NotificationType.SYSTEM,
        orderId: data.orderId,
        invoiceId: data.invoiceId,
        restaurantId: data.restaurantId,
        driverId: data.driverId,
        paymentId: data.paymentId,
        screen: data.screen,
        params: data.params,
    };
};

/*
Example Expo Payload

 backend should send payloads like this:

{
  "title": "New Order",
  "body": "Order #1025 has been placed.",
  "data": {
    "type": "NEW_ORDER",
    "role": "RESTAURANT",
    "orderId": "1025",
    "screen": "/orders/1025"
  }
}

*/ 