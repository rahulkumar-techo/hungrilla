import { useEffect } from 'react';
import * as Notifications from 'expo-notifications';

import { useNotificationStore } from '../store/notification.store';
import { mapExpoNotification } from '../utils/notificationMapper';
import soundService from '@/services/sound.service';

/*
This hook listens for incoming notifications while the app is running and notification responses (user taps).
 It updates your Zustand store but leaves navigation to useNotificationNavigation.ts.
*/

export const useNotificationListener = () => {
    const addNotification = useNotificationStore(
        state => state.addNotification,
    );

    const fetchNotifications = useNotificationStore(
        state => state.fetchNotifications,
    );

    useEffect(() => {
        const notificationSubscription =
            Notifications.addNotificationReceivedListener(notification => {
                addNotification(mapExpoNotification(notification));
                // Play notification audio sound cue
                soundService.playNotification();
            });

        const responseSubscription =
            Notifications.addNotificationResponseReceivedListener(() => {
                fetchNotifications().catch(console.error);
            });

        return () => {
            notificationSubscription.remove();
            responseSubscription.remove();
        };
    }, [addNotification, fetchNotifications]);
};

// Responsibilities
// ✅ Listens for foreground push notifications.
// ✅ Converts Expo notifications into your app model.
// ✅ Adds notifications to the Zustand store.
// ✅ Refreshes notification history after a notification is tapped.
// ✅ Cleans up listeners automatically.

/*

Backend
   │
   ▼
Expo Push
   │
   ▼
App receives notification
   │
   ▼
Notification Listener
   │
   ▼
notificationMapper
   │
   ▼
notification.store
   │
   ▼
Notification Screen updates


todo:Notice that this hook does not perform navigation. It only manages notification events and state.
*/ 