import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import Constants from 'expo-constants';
import { Platform } from 'react-native';

// Handles permission requests, Expo push token registration, notification channels, and local notifications
// This service is intentionally independent of Zustand or your API layer.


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
                lockscreenVisibility:
                    Notifications.AndroidNotificationVisibility.PUBLIC,
            });
        }

        return this.registerForPushNotifications();
    }

    async registerForPushNotifications(): Promise<string | null> {
        if (!Device.isDevice) {
            console.warn('Push notifications require a physical device.');
            return null;
        }

        const { status: existingStatus } =
            await Notifications.getPermissionsAsync();

        let finalStatus = existingStatus;

        if (existingStatus !== 'granted') {
            const { status } = await Notifications.requestPermissionsAsync();
            finalStatus = status;
        }

        if (finalStatus !== 'granted') {
            console.warn('Notification permission denied.');
            return null;
        }

        const projectId =
            Constants.expoConfig?.extra?.eas?.projectId ??
            Constants.easConfig?.projectId;
console.log("Project ID:", projectId);
        if (!projectId) {
            throw new Error('Missing Expo projectId.');
        }

        const token = await Notifications.getExpoPushTokenAsync({
            projectId,
        });

        console.log(token)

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
            content: {
                title,
                body,
                sound: 'default',
                data,
            },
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
}

export const expoNotificationService = new ExpoNotificationService();

/* /Uage Example
 await expoNotificationService.initialize();

const token = await expoNotificationService.registerForPushNotifications();

await expoNotificationService.scheduleLocalNotification({
  title: 'Invoice Downloaded',
  body: 'Your invoice has been saved successfully.',
  data: {
    type: NotificationType.INVOICE_READY,
    invoiceId: 'INV-1001',
  },
});
 */ 