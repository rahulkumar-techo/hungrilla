import { useEffect } from 'react';

import { expoNotificationService } from '../services/expo.service';
import { useNotificationStore } from '../store/notification.store';

// This hook should be called once (typically in your RootLayout) to initialize Expo Notifications, 
// register the device, and keep the unread badge count synchronized.

export const usePushNotifications = () => {
  const registerDevice = useNotificationStore(
    state => state.registerDevice,
  );

  const unreadCount = useNotificationStore(
    state => state.unreadCount,
  );

  useEffect(() => {
    registerDevice().catch(console.error);
  }, [registerDevice]);

  useEffect(() => {
    expoNotificationService
      .setBadgeCount(unreadCount)
      .catch(console.error);
  }, [unreadCount]);

  useEffect(() => {
    return () => {
      expoNotificationService.clearBadge().catch(console.error);
    };
  }, []);
};

/*Usage:
Call it once inside your app entry (e.g. app/_layout.tsx):

import { Slot } from 'expo-router';
import { usePushNotifications } from '@/features/notification/hooks/usePushNotifications';
import { useNotificationListener } from '@/features/notification/hooks/useNotificationListener';
import { useNotificationNavigation } from '@/features/notification/hooks/useNotificationNavigation';

export default function RootLayout() {
  usePushNotifications();
  useNotificationListener();
  useNotificationNavigation();

  return <Slot />;
}
  Responsibilities
✅ Registers the Expo push token with your backend.
✅ Requests notification permissions.
✅ Keeps the app icon badge in sync with unreadCount.
✅ Clears the badge when the hook is unmounted.
✅ Does not listen for notifications (handled by useNotificationListener).
✅ Does not perform navigation (handled by useNotificationNavigation).
*/ 