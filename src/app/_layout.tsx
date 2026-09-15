import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import * as SystemUI from "expo-system-ui";
import { useCallback, useEffect, useState } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { Platform, View } from "react-native";
import { StatusBar } from "expo-status-bar";

import { QueryProvider } from "@/providers/QueryProvider";
import { useUserStore } from "@/store/user.store";
import { KeyboardProvider } from "react-native-keyboard-controller";
import ReplaceCartModal from "@/features/cart/components/ReplaceCartModal";
import GlobalDeliveryReviewModal from "@/features/review/components/GlobalDeliveryReviewModal";
import HungrillaSplash from "@/components/HungrillaSplash";
import { BottomSheetModalProvider } from "@gorhom/bottom-sheet"

import { theme } from "@/themes";
import soundService from "@/services/sound.service";
import { usePushNotifications } from '@/features/notification/hooks/usePushNotifications';
import { useNotificationListener } from '@/features/notification/hooks/useNotificationListener';
import { useNotificationNavigation } from '@/features/notification/hooks/useNotificationNavigation';

// Keep the native splash screen visible while we bootstrap.
void SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
    const [customAnimDone, setCustomAnimDone] = useState<boolean>(false);
    const isHydrated = useUserStore((state) => state.isHydrated);

    useEffect(() => {
        // restores auth/session from storage before first render
        useUserStore.getState().hydrateSession();

        SystemUI.setBackgroundColorAsync(theme.colors.background.primary).catch((e) =>
            console.warn("SystemUI Error: ", e)
        );
    }, []);

    useEffect(() => {
        if (isHydrated) {
            console.timeEnd("App Bootstrap");
        }
    }, [isHydrated]);

    useEffect(() => {
        // Kick off sound preloading in parallel with session hydration
        soundService.load().catch((e) => console.warn("SoundService load failed:", e));
    }, []);

    const appReady = isHydrated;

    const dismissNativeSplash = useCallback(async () => {
        try {
            await SplashScreen.hideAsync();
        } catch (e) {
            console.warn(e);
        }
    }, []);

    // Requests notification permission, registers the Expo push token,
    // and sends it to the backend after the user is authenticated.
    usePushNotifications();

    // Listens for incoming notifications while the app is running
    useNotificationListener();

    // Handles notification tap events and deep-links users to the appropriate screen.
    useNotificationNavigation();

    return (
        <KeyboardProvider>
            <QueryProvider>
                <GestureHandlerRootView style={{ flex: 1 }}>
                    <BottomSheetModalProvider>

                        <SafeAreaProvider>
                            <View style={{ flex: 1, backgroundColor: theme.colors.background.primary }}>
                                <StatusBar style="dark" />
                                <Stack
                                    screenOptions={{
                                        // Remove in future and manage seprate to fell different animations in each screen 
                                        animation: "slide_from_right",   // more GPU-friendly than "fade" on Android
                                        animationDuration: 220,
                                        headerShown: false,
                                        gestureEnabled: true,
                                        contentStyle: { backgroundColor: theme.colors.background.primary },
                                    }}
                                >
                                    <Stack.Screen name="index" options={{ gestureEnabled: false }} />
                                    <Stack.Screen name="(tabs)" options={{ gestureEnabled: false }} />
                                    <Stack.Screen name="(auth)" options={{ gestureEnabled: false }} />
                                </Stack>
                                {/* replace Item if rest_id not matched */}
                                <ReplaceCartModal />
                                {/* Global Post-Delivery Rate & Review Modal */}
                                <GlobalDeliveryReviewModal />
                                {!customAnimDone && (
                                    <HungrillaSplash
                                        isAppReady={appReady}
                                        onReadyToDisplay={dismissNativeSplash}
                                        onAnimationComplete={() => setCustomAnimDone(true)}
                                    />
                                )}
                            </View>
                        </SafeAreaProvider>
                    </BottomSheetModalProvider>

                </GestureHandlerRootView>
            </QueryProvider>
        </KeyboardProvider>
    );
}