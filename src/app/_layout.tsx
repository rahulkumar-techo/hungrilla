import { Stack } from "expo-router";
import { useFonts } from "expo-font";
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
import HungrillaSplash from "@/components/HungrillaSplash";
import { BottomSheetModalProvider } from "@gorhom/bottom-sheet"

import { theme } from "@/themes";
import soundService from "@/services/sound.service";
import { usePushNotifications } from '@/features/notification/hooks/usePushNotifications';
import { useNotificationListener } from '@/features/notification/hooks/useNotificationListener';
import { useNotificationNavigation } from '@/features/notification/hooks/useNotificationNavigation';
import * as Sentry from "@sentry/react-native";


// =============================================================================
// Sentry Crash Reporting & Error Monitoring Configuration
// =============================================================================
Sentry.init({
    // Pulls your secret keys dynamically from your environment
    dsn: process.env.EXPO_PUBLIC_SENTRY_DSN || "https://sentry.io",
    sendDefaultPii: true,

    // 🛡️ Completely silences native hooks in local dev, enables them automatically for EAS Builds
    enableNative: !__DEV__,
    enableNativeCrashHandling: !__DEV__,
    autoInitializeNativeSdk: !__DEV__,

    // Only profiles 20% of sessions in production to stay safely within the Free Tier limits
    tracesSampleRate: __DEV__ ? 1.0 : 0.2,
    enabled: process.env.NODE_ENV !== "test",
    debug: false,
});


// Keep the native splash screen visible while we bootstrap.
void SplashScreen.preventAutoHideAsync();

function RootLayout() {
    const [customAnimDone, setCustomAnimDone] = useState<boolean>(false);
    const [loaded, error] = useFonts({
        "Inter-Regular": require("@/assets/fonts/Inter-Regular.ttf"),
        "Inter-Medium": require("@/assets/fonts/Inter-Medium.ttf"),
        "Inter-SemiBold": require("@/assets/fonts/Inter-SemiBold.ttf"),
        "Inter-ExtraBold": require("@/assets/fonts/Inter-ExtraBold.ttf"),
    });

    const isHydrated = useUserStore((state) => state.isHydrated);

    useEffect(() => {
        // restores auth/session from storage before first render
        useUserStore.getState().hydrateSession();

        SystemUI.setBackgroundColorAsync(theme.colors.background.primary).catch((e) =>
            console.warn("SystemUI Error: ", e)
        );
    }, []);

    useEffect(() => {
        // Bootstrap is "done" once both fonts and session hydration have resolved —
        // whichever finishes last is what actually gates first paint.
        if ((loaded || !!error) && isHydrated) {
            console.timeEnd("App Bootstrap");
        }
    }, [loaded, error, isHydrated]);

    useEffect(() => {
        // Kick off sound preloading in parallel with fonts/session hydration
        // (this effect runs on first mount regardless of `appReady`, since it's
        // above the early `return null` below). By the time the splash animation
        // finishes, sounds are already loaded — so the first tap doesn't lag.
        soundService.load().catch((e) => console.warn("SoundService load failed:", e));
    }, []);




    const fontsReady = loaded || !!error;
    // This now doubles as the signal the splash's exit animation waits on —
    // it no longer guesses with a fixed timer.
    const appReady = fontsReady && isHydrated;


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

    // // Listens for incoming notifications while the app is running
    // // (foreground/background handling, sounds, etc.).
    useNotificationListener();

    // // Handles notification tap events and deep-links users
    // // to the appropriate screen.
    useNotificationNavigation();

    // Wait for fonts to load before mounting the app and HungrillaSplash overlay
    if (!fontsReady) {
        return null;
    }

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
                                        freezeOnBlur: true,              // stops off-screen screens re-rendering mid-transition
                                        headerShown: false,
                                        contentStyle: { backgroundColor: theme.colors.background.primary },
                                    }}
                                />
                                {/* replace Item if rest_id not matched */}
                                <ReplaceCartModal />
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

export default Sentry.wrap(RootLayout);