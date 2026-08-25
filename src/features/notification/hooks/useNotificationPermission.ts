import { useCallback, useEffect, useState } from "react";
import * as Notifications from "expo-notifications";

import { useNotificationStore } from "../store/notification.store";
import { expoNotificationService } from "../services/expo.service";
import { notificationService } from "../services/notification.service";

/**
 * Owns the notification PERMISSION FLOW for UI that needs to ask the user
 * (e.g. index.tsx's onboarding gate, or a settings toggle).
 *
 * This is deliberately separate from usePushNotifications (root layout),
 * which silently re-registers the token on login without ever prompting.
 * This hook is the only place allowed to trigger the actual OS permission
 * dialog — and only does so from requestNotificationPermission, which
 * must only be called in response to an explicit user action (e.g.
 * tapping "Enable" on NotificationPermissionCard).
 */
export function useNotificationPermission() {
    // Current known permission state. Starts false, but this is NOT the
    // same as "denied" — see isNotificationPermissionChecked below.
    const [hasNotificationPermission, setHasNotificationPermission] = useState(false);

    // Distinguishes "we haven't checked yet" (unknown) from "we checked
    // and it's actually false" (denied/undetermined). Without this,
    // consumers can't tell the difference and may briefly render UI
    // based on the false default before the real value comes in.
    const [isNotificationPermissionChecked, setIsNotificationPermissionChecked] =
        useState(false);

    // Indicates whether a permission request or registration is actively in flight.
    // Use this to show a loading spinner on UI buttons and prevent double-taps.
    const [isLoading, setIsLoading] = useState(false);

    // Persisted flag (survives app restarts) that marks the prompt as
    // "answered" so it's never shown again, regardless of grant/deny.
    const setNotificationPromptDismissed = useNotificationStore(
        state => state.setNotificationPromptDismissed,
    );

    /**
     * Silently reads the current OS permission status. NEVER prompts.
     * Safe to call on demand — e.g. from useFocusEffect in index.tsx,
     * or after returning from system Settings — anywhere you just need
     * a fresh read without risking a surprise dialog.
     */
    const checkNotificationPermission = useCallback(async () => {
        const { status } = await Notifications.getPermissionsAsync();
        const granted = status === "granted";

        setHasNotificationPermission(granted);
        setIsNotificationPermissionChecked(true);

        return granted;
    }, []);

    /**
     * Triggers the native OS permission dialog (if not already decided),
     * fetches the Expo push token on success, and registers it with the
     * backend immediately. Also marks the prompt as dismissed — whether
     * the user grants or denies — so the UI that called this never asks
     * again.
     *
     * ONLY call this from a direct user action (a button's onPress).
     * Never call it from an effect, background task, or on mount —
     * doing so would show the OS dialog unexpectedly, before the user
     * has seen any explanation of why the app wants permission.
     */
    const requestNotificationPermission = useCallback(async () => {
        setIsLoading(true);
        try {
            const token = await expoNotificationService.requestPermissionAndGetToken();
            const granted = token !== null;

            setHasNotificationPermission(granted);
            setIsNotificationPermissionChecked(true);

            if (token) {
                // Register right away so the backend has a valid token as
                // soon as possible, rather than waiting for the next login
                // (when usePushNotifications would otherwise pick it up).
                await notificationService.registerDevice(token);
            }

            // Set regardless of granted/denied — the user answered either
            // way, so don't re-prompt on future app opens.
            setNotificationPromptDismissed(true);

            return granted;
        } finally {
            setIsLoading(false);
        }
    }, [setNotificationPromptDismissed]);

    // Run one silent check on mount. Inlined here (rather than calling
    // checkNotificationPermission) and guarded with `cancelled` so we
    // never call setState after unmount — e.g. if the user navigates
    // away while getPermissionsAsync() is still resolving. This is the
    // shape the react-hooks/set-state-in-effect rule wants: treat the
    // effect as "subscribe to an external system, clean up on unmount"
    // rather than an unguarded fire-and-forget setState chain.
    useEffect(() => {
        let cancelled = false;

        (async () => {
            const { status } = await Notifications.getPermissionsAsync();
            if (cancelled) return;

            setHasNotificationPermission(status === "granted");
            setIsNotificationPermissionChecked(true);
        })();

        // Cleanup: mark this effect's async work as stale if the
        // component unmounts before getPermissionsAsync() resolves.
        return () => {
            cancelled = true;
        };
    }, []);

    return {
        hasNotificationPermission,
        isNotificationPermissionChecked,
        isLoading,
        checkNotificationPermission,
        requestNotificationPermission,
    };
}