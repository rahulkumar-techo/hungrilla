import * as Notifications from 'expo-notifications';

import {
    AppNotification,
    NotificationData,
    NotificationRole,
    NotificationType,
} from '../services/notification.types';

/**
 * ============================================================================
 * Notification Mapper Utilities
 * ============================================================================
 * 
 * This module transforms raw, loosely-typed notification payloads from Expo
 * into strongly-typed application models (`AppNotification` & `NotificationData`).
 * 
 * Why this is needed:
 * 1. Runtime Validation: Ensures values from remote push notifications match expected enums.
 * 2. Safe Fallbacks: Applies sensible defaults (e.g. CUSTOMER role, SYSTEM type) if fields are missing.
 * 3. Store Uniformity: Prepares notification objects for consistent storage in state (e.g. Zustand).
 */

/**
 * Type guard to verify if a runtime value is a valid `NotificationType` enum member.
 * Prevents unknown string values from corrupting application state.
 */
const isNotificationType = (
    value: unknown,
): value is NotificationType =>
    typeof value === 'string' &&
    Object.values(NotificationType).includes(value as NotificationType);

/**
 * Type guard to verify if a runtime value is a valid `NotificationRole` enum member.
 * Checks whether the recipient role is CUSTOMER, RESTAURANT, DRIVER, etc.
 */
const isNotificationRole = (
    value: unknown,
): value is NotificationRole =>
    typeof value === 'string' &&
    Object.values(NotificationRole).includes(value as NotificationRole);

/**
 * Maps a raw Expo `Notification` object received by the device into the app's internal `AppNotification` model.
 * 
 * Used when a notification is received (foreground or background listener) to persist it into local state/history.
 * 
 * @param notification - The raw notification object delivered by `expo-notifications`
 * @returns Strongly-typed `AppNotification` ready for store insertion
 */
export const mapExpoNotification = (
    notification: Notifications.Notification,
): AppNotification => {
    const request = notification.request.content;

    // Extract custom payload data sent along with the push notification
    const rawData = request.data as Partial<NotificationData> & {
        role?: NotificationRole;
    };

    return {
        id: notification.request.identifier,
        title: request.title ?? '',
        body: request.body ?? '',
        read: false, // Newly arrived notifications are unread by default
        createdAt: new Date().toISOString(),
        // Fallback to CUSTOMER if role is unspecified or invalid
        role: isNotificationRole(rawData.role)
            ? rawData.role
            : NotificationRole.CUSTOMER,
        data: {
            // Validate notification type or fallback to generic SYSTEM type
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

/**
 * Extracts and normalizes the payload data when a user TAPS on a notification.
 * 
 * Used primarily in deep-linking and response handlers (e.g. `addNotificationResponseReceivedListener`)
 * to extract routing information (like target `screen`, `orderId`, `params`) for navigation.
 * 
 * @param response - The user interaction event provided by `expo-notifications`
 * @returns Clean, strongly-typed `NotificationData` object for routing/handling
 */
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
 * ============================================================================
 * Example Backend Expo Push Payload
 * ============================================================================
 * 
 * The backend push service should format notification payloads like this:
 * 
 * {
 *   "to": "ExponentPushToken[xxxxxxxxxxxxxxxxxxxxxx]",
 *   "title": "New Order Received!",
 *   "body": "Order #1025 has been placed.",
 *   "data": {
 *     "type": "NEW_ORDER",
 *     "role": "RESTAURANT",
 *     "orderId": "1025",
 *     "screen": "/orders/1025",
 *     "params": { "highlight": true }
 *   }
 * }
 */ 