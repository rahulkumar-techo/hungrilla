import { create } from 'zustand';

import { notificationService } from '../services/notification.service';
import { AppNotification } from '../services/notification.types';


// This Zustand store is responsible only for client-side state. 
// All API calls go through notification.service.ts.

interface NotificationState {
    notifications: AppNotification[];
    unreadCount: number;
    isLoading: boolean;
    error: string | null;

    fetchNotifications: () => Promise<void>;
    registerDevice: () => Promise<void>;

    markAsRead: (id: string) => Promise<void>;
    markAllAsRead: () => Promise<void>;

    removeNotification: (id: string) => Promise<void>;
    clearNotifications: () => Promise<void>;

    addNotification: (notification: AppNotification) => void;

    setUnreadCount: (count: number) => void;
    reset: () => void;
}

const initialState = {
    notifications: [],
    unreadCount: 0,
    isLoading: false,
    error: null,
};

export const useNotificationStore = create<NotificationState>()(
    (set, get) => ({
        ...initialState,

        registerDevice: async () => {
            try {
                await notificationService.registerDevice();
                console.log("[notificatio]:App Register")
            } catch (error) {
                console.error(error);
            }
        },

        fetchNotifications: async () => {
            set({
                isLoading: true,
                error: null,
            });

            try {
                const notifications =
                    await notificationService.getNotifications();

                set({
                    notifications,
                    unreadCount: notifications.filter(
                        notification => !notification.read,
                    ).length,
                    isLoading: false,
                });
            } catch (error) {
                set({
                    isLoading: false,
                    error:
                        error instanceof Error
                            ? error.message
                            : 'Failed to fetch notifications.',
                });
            }
        },

        markAsRead: async id => {
            await notificationService.markAsRead(id);

            set(state => {
                const notifications = state.notifications.map(notification =>
                    notification.id === id
                        ? {
                            ...notification,
                            read: true,
                        }
                        : notification,
                );

                return {
                    notifications,
                    unreadCount: notifications.filter(
                        notification => !notification.read,
                    ).length,
                };
            });
        },

        markAllAsRead: async () => {
            await notificationService.markAllAsRead();

            set(state => ({
                notifications: state.notifications.map(notification => ({
                    ...notification,
                    read: true,
                })),
                unreadCount: 0,
            }));
        },

        removeNotification: async id => {
            await notificationService.deleteNotification(id);

            set(state => {
                const notifications = state.notifications.filter(
                    notification => notification.id !== id,
                );

                return {
                    notifications,
                    unreadCount: notifications.filter(
                        notification => !notification.read,
                    ).length,
                };
            });
        },

        clearNotifications: async () => {
            await notificationService.clearNotifications();

            set({
                notifications: [],
                unreadCount: 0,
            });
        },

        addNotification: notification => {
            set(state => ({
                notifications: [
                    notification,
                    ...state.notifications,
                ],
                unreadCount: notification.read
                    ? state.unreadCount
                    : state.unreadCount + 1,
            }));
        },

        setUnreadCount: unreadCount => {
            set({
                unreadCount,
            });
        },

        reset: () => {
            set(initialState);
        },
    }),
);

/*

Responsibilities
✅ Register Expo push token.
✅ Fetch notification history.
✅ Add new notifications received while the app is open.
✅ Mark one or all notifications as read.
✅ Delete or clear notifications.
✅ Automatically maintain unreadCount.
✅ Expose loading and error state.

*/ 