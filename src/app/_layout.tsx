import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import * as SystemUI from "expo-system-ui";
import { useCallback, useEffect, useState } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { View } from "react-native";
import { StatusBar } from "expo-status-bar";

import { QueryProvider } from "@/providers/QueryProvider";
import { useUserStore } from "@/store/user.store";
import { KeyboardProvider } from "react-native-keyboard-controller";
import ReplaceCartModal from "@/features/cart/components/ReplaceCartModal";
import { GlobalDeliveryReviewModal } from "@/features/review/components/GlobalDeliveryReviewModal";
import HungrillaSplash from "@/components/HungrillaSplash";
import { BottomSheetModalProvider } from "@gorhom/bottom-sheet"
import { OfflineBanner } from "@/components/ui/OfflineBanner";

import { theme } from "@/themes";
import soundService from "@/services/sound.service";
import { usePushNotifications } from '@/features/notification/hooks/usePushNotifications';
import { useNotificationListener } from '@/features/notification/hooks/useNotificationListener';
import { useNotificationNavigation } from '@/features/notification/hooks/useNotificationNavigation';
import { enableScreens } from 'react-native-screens';
import { screenTransition } from "@/utils/transitions";
import { useScreenProfiler } from "@/hooks/usePerformanceMonitor";

// Global navigation monitor tracking screen transition times in development mode
function NavigationPerformanceMonitor() {
    useScreenProfiler();
    return null;
}

// Keep the native splash screen visible while we bootstrap.
void SplashScreen.preventAutoHideAsync();
// Native performance Animations & screen transitions 
enableScreens(true);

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

    const handleAnimationComplete = useCallback(() => {
        setCustomAnimDone(true);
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
                                <NavigationPerformanceMonitor />
                                <Stack
                                    screenOptions={screenTransition}
                                >
                                    <Stack.Screen name="index" options={{ gestureEnabled: false }} />
                                    <Stack.Screen name="(tabs)" options={{ gestureEnabled: false }} />
                                    <Stack.Screen name="(auth)" options={{ gestureEnabled: false, animation: "fade" }} />
                                    <Stack.Screen name="orderConfirmed" options={{ gestureEnabled: false }} />
                                    <Stack.Screen name="search" />
                                </Stack>
                                {/* replace Item if rest_id not matched */}
                                <ReplaceCartModal />
                                {/* Global Post-Delivery Rate & Review Modal */}
                                <GlobalDeliveryReviewModal />
                                {/* Global  Offline Network Banner */}
                                <OfflineBanner />
                                {!customAnimDone && (
                                    <HungrillaSplash
                                        isAppReady={appReady}
                                        onReadyToDisplay={dismissNativeSplash}
                                        onAnimationComplete={handleAnimationComplete}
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