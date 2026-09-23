import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import Constants from 'expo-constants';
import { Platform } from 'react-native';

import { NotificationData } from './notification.types';

/**
 * Configure the global notification presentation behavior when the app is in the FOREGROUND.
 * By default, iOS and Android do not show notification alerts if the app is actively running.
 * This handler ensures banners, sounds, and badges still trigger while the user is using the app.
 */
Notifications.setNotificationHandler({
    handleNotification: async () => ({
        shouldShowBanner: true, // Display head-up banner/toast
        shouldShowList: true,   // Add to notification center / drawer
        shouldPlaySound: true,  // Play sound when received
        shouldSetBadge: true,   // Update app badge count
    }),
});

/**
 * Service responsible for managing push & local notifications using Expo Notifications.
 * Handles notification channels, permissions, push tokens, and local notification scheduling.
 */
class ExpoNotificationService {
    /**
     * Initializes the notification service during app startup.
     * - Configures the default notification channel for Android (required for Android 8.0+).
     * - Silently retrieves the push token if permissions were previously granted (does not prompt user).
     */
    async initialize() {
        // Android 8.0 (API level 26) and higher requires notification channels to display notifications.
        if (Platform.OS === 'android') {
            await Notifications.setNotificationChannelAsync('default', {
                name: 'Default',
                importance: Notifications.AndroidImportance.MAX, // Pops up on screen with sound
                vibrationPattern: [0, 250, 250, 250],
                lightColor: '#FF6B00',
                lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
            });

            await Notifications.setNotificationChannelAsync('orders', {
                name: 'Order Updates',
                importance: Notifications.AndroidImportance.HIGH,
                vibrationPattern: [0, 300, 200, 300],
                lightColor: '#FF6B00',
                lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
            });
        }

        // Only checks silently — never prompts the user on app boot.
        return this.getPushTokenIfPermitted();
    }

    /**
     * Retrieves the Expo Push Token only if permission has ALREADY been granted.
     * Does NOT prompt the user with a permission dialog.
     * Returns null if running on a simulator or if permission is not granted.
     */
    async getPushTokenIfPermitted(): Promise<string | null> {
        // Push notifications do not work on emulators/simulators; requires a physical device.
        if (!Device.isDevice) return null;

        const { status } = await Notifications.getPermissionsAsync();
        if (status !== 'granted') return null;

        return this.fetchExpoPushToken();
    }

    /**
     * Actively requests notification permissions from the user if not yet granted,
     * and returns the Expo push token if permission is approved.
     */
    async requestPermissionAndGetToken(): Promise<string | null> {
        if (!Device.isDevice) return null;

        const { status: existingStatus } = await Notifications.getPermissionsAsync();
        let finalStatus = existingStatus;

        // Prompt the user if permission hasn't been granted yet
        if (existingStatus !== 'granted') {
            const { status } = await Notifications.requestPermissionsAsync();
            finalStatus = status;
        }

        if (finalStatus !== 'granted') return null;

        return this.fetchExpoPushToken();
    }

    /**
     * Helper to fetch the Expo Push Token for the current project.
     * Requires EAS Project ID configured in app.json / app.config.js.
     */
    private async fetchExpoPushToken(): Promise<string | null> {
        const projectId =
            Constants.expoConfig?.extra?.eas?.projectId ?? Constants.easConfig?.projectId;

        if (!projectId) {
            throw new Error('Missing Expo projectId. Please configure EAS projectId in app.json.');
        }

        const token = await Notifications.getExpoPushTokenAsync({ projectId });
        return token.data;
    }

    /**
     * Schedules a local notification to be displayed immediately on the device.
     *
     * @param options.title Notification title
     * @param options.body Notification message body
     * @param options.data Optional custom payload attached to the notification
     */
    async scheduleLocalNotification({
        title,
        body,
        data,
    }: {
        title: string;
        body: string;
        data?: NotificationData;
    }) {
        return Notifications.scheduleNotificationAsync({
            content: { title, body, sound: 'default', data },
            trigger: null, // trigger: null fires the notification immediately
        });
    }

    /**
     * Cancels a scheduled local notification by its unique ID.
     */
    async cancel(notificationId: string) {
        return Notifications.cancelScheduledNotificationAsync(notificationId);
    }

    /**
     * Cancels all scheduled local notifications that haven't fired yet.
     */
    async cancelAll() {
        return Notifications.cancelAllScheduledNotificationsAsync();
    }

    /**
     * Gets the current badge count displayed on the app icon.
     */
    async getBadgeCount() {
        return Notifications.getBadgeCountAsync();
    }

    /**
     * Sets the badge count displayed on the app icon.
     */
    async setBadgeCount(count: number) {
        return Notifications.setBadgeCountAsync(count);
    }

    /**
     * Clears the badge count (resets to 0) on the app icon.
     */
    async clearBadge() {
        return Notifications.setBadgeCountAsync(0);
    }

    /**
     * Dismisses a specific delivered notification from the system notification tray/shade.
     */
    async dismissNotification(identifier: string) {
        return Notifications.dismissNotificationAsync(identifier);
    }

    /**
     * Dismisses all delivered notifications from the system notification tray/shade.
     */
    async dismissAllNotifications() {
        return Notifications.dismissAllNotificationsAsync();
    }

    /**
     * Checks whether the user has granted notification permissions.
     * Returns true if granted, false otherwise.
     */
    async hasPermission() {
        const { status } = await Notifications.getPermissionsAsync();
        return status === "granted";
    }

    /**
     * Prompts the user to grant notification permissions.
     * Returns true if granted by the user, false otherwise.
     */
    async requestPermission() {
        const { status } = await Notifications.requestPermissionsAsync();
        return status === "granted";
    }
}

// Export singleton instance for use across the application
export const expoNotificationService = new ExpoNotificationService();