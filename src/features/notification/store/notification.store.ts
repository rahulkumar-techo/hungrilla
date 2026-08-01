import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { notificationService } from '../services/notification.service';
import { expoNotificationService } from '../services/expo.service';
import { AppNotification } from '../services/notification.types';

interface NotificationState {
    // Persisted: survives app restarts so the prompt is never shown
    // again once the user has answered it once (grant, deny, or skip).
    notificationPromptDismissed: boolean;
    setNotificationPromptDismissed: (dismissed: boolean) => void;

    // True once persisted state has been loaded from AsyncStorage.
    // Set exactly once via onRehydrateStorage below. Excluded from
    // reset() on purpose — it reflects whether the storage read
    // already happened, not app/session state.
    hasHydrated: boolean;
    setHasHydrated: (hydrated: boolean) => void;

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
    notificationPromptDismissed: false,
    notifications: [],
    unreadCount: 0,
    isLoading: false,
    error: null,
};

export const useNotificationStore = create<NotificationState>()(
    persist(
        (set, get) => ({
            ...initialState,
            hasHydrated: false,

            setHasHydrated: hydrated => set({ hasHydrated: hydrated }),

            // Never prompts — only registers a token if permission was
            // already granted previously. Safe to call automatically
            // (e.g. on login) without risking a surprise OS dialog.
            registerDevice: async () => {
                try {
                    const token = await expoNotificationService.getPushTokenIfPermitted();
                    if (!token) return;

                    await notificationService.registerDevice(token);
                } catch (error) {
                    console.error('[notifications] registerDevice failed:', error);
                }
            },

            fetchNotifications: async () => {
                set({ isLoading: true, error: null });

                try {
                    const notifications = await notificationService.getNotifications();

                    set({
                        notifications,
                        unreadCount: notifications.filter(n => !n.read).length,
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
                    const notifications = state.notifications.map(n =>
                        n.id === id ? { ...n, read: true } : n,
                    );

                    return {
                        notifications,
                        unreadCount: notifications.filter(n => !n.read).length,
                    };
                });
            },

            markAllAsRead: async () => {
                await notificationService.markAllAsRead();

                set(state => ({
                    notifications: state.notifications.map(n => ({ ...n, read: true })),
                    unreadCount: 0,
                }));
            },

            removeNotification: async id => {
                await notificationService.deleteNotification(id);

                set(state => {
                    const notifications = state.notifications.filter(n => n.id !== id);

                    return {
                        notifications,
                        unreadCount: notifications.filter(n => !n.read).length,
                    };
                });
            },

            clearNotifications: async () => {
                await notificationService.clearNotifications();
                set({ notifications: [], unreadCount: 0 });
            },

            setNotificationPromptDismissed: dismissed => {
                set({ notificationPromptDismissed: dismissed });
            },

            addNotification: notification => {
                set(state => ({
                    notifications: [notification, ...state.notifications],
                    unreadCount: notification.read
                        ? state.unreadCount
                        : state.unreadCount + 1,
                }));
            },

            setUnreadCount: unreadCount => set({ unreadCount }),

            // Excludes hasHydrated — see comment on the interface field.
            reset: () => set(initialState),
        }),
        {
            name: 'notification-store',
            storage: createJSONStorage(() => AsyncStorage),
            partialize: state => ({
                notificationPromptDismissed: state.notificationPromptDismissed,
            }),
            onRehydrateStorage: () => state => {
                state?.setHasHydrated(true);
            },
        },
    ),
);