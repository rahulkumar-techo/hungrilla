import { useEffect } from 'react';

import { useNotificationStore } from '../store/notification.store';
import { useUserStore } from '@/store/user.store';

// This hook should be called once (typically in your RootLayout) to initialize Expo Notifications, 
// register the device, and keep the unread badge count synchronized.

export const usePushNotifications = () => {
  const isHydrated = useUserStore((state) => state.isHydrated);
  const isAuthenticated = useUserStore(
    (state) => state.isAuthenticated
  );

  const registerDevice = useNotificationStore(
    (state) => state.registerDevice
  );

  useEffect(() => {
    if (!isHydrated || !isAuthenticated) return;

    registerDevice().catch(console.error);
  }, [isHydrated, isAuthenticated, registerDevice]);
};

/*Usage:
Call it once inside your app entry (e.g. app/_layout.tsx):

  Responsibilities
✅ Registers the Expo push token with your backend.
✅ Reads the push token only if notification permission is already granted.
✅ Does not request notification permissions.
✅ Does not listen for notifications (handled by useNotificationListener).
✅ Does not perform navigation (handled by useNotificationNavigation).
*/ 
