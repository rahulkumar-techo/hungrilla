import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import Constants from 'expo-constants';
import { Platform } from 'react-native';

import { NotificationData } from './notification.types';

Notifications.setNotificationHandler({
    handleNotification: async () => ({
        shouldShowBanner: true,
        shouldShowList: true,
        shouldPlaySound: true,
        shouldSetBadge: true,
    }),
});

class ExpoNotificationService {
    async initialize() {
        if (Platform.OS === 'android') {
            await Notifications.setNotificationChannelAsync('default', {
                name: 'Default',
                importance: Notifications.AndroidImportance.MAX,
                vibrationPattern: [0, 250, 250, 250],
                lightColor: '#FF6B00',
                lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
            });
        }

        // Only checks silently — never prompts on app boot.
        return this.getPushTokenIfPermitted();
    }

    async getPushTokenIfPermitted(): Promise<string | null> {
        if (!Device.isDevice) return null;

        const { status } = await Notifications.getPermissionsAsync();
        if (status !== 'granted') return null;

        return this.fetchExpoPushToken();
    }

    async requestPermissionAndGetToken(): Promise<string | null> {
        if (!Device.isDevice) return null;

        const { status: existingStatus } = await Notifications.getPermissionsAsync();
        let finalStatus = existingStatus;

        if (existingStatus !== 'granted') {
            const { status } = await Notifications.requestPermissionsAsync();
            finalStatus = status;
        }

        if (finalStatus !== 'granted') return null;

        return this.fetchExpoPushToken();
    }

    private async fetchExpoPushToken(): Promise<string | null> {
        const projectId =
            Constants.expoConfig?.extra?.eas?.projectId ?? Constants.easConfig?.projectId;

        if (!projectId) {
            throw new Error('Missing Expo projectId.');
        }

        const token = await Notifications.getExpoPushTokenAsync({ projectId });
        return token.data;
    }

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
            trigger: null,
        });
    }

    async cancel(notificationId: string) {
        return Notifications.cancelScheduledNotificationAsync(notificationId);
    }

    async cancelAll() {
        return Notifications.cancelAllScheduledNotificationsAsync();
    }

    async getBadgeCount() {
        return Notifications.getBadgeCountAsync();
    }

    async setBadgeCount(count: number) {
        return Notifications.setBadgeCountAsync(count);
    }

    async clearBadge() {
        return Notifications.setBadgeCountAsync(0);
    }

    async dismissNotification(identifier: string) {
        return Notifications.dismissNotificationAsync(identifier);
    }

    async dismissAllNotifications() {
        return Notifications.dismissAllNotificationsAsync();
    }

    async hasPermission() {
        const { status } = await Notifications.getPermissionsAsync();
        return status === "granted";
    }

    async requestPermission() {
        const { status } = await Notifications.requestPermissionsAsync();
        return status === "granted";
    }
}

export const expoNotificationService = new ExpoNotificationService();