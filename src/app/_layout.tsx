import { Stack } from "expo-router";
import { useFonts } from "expo-font";
import * as SplashScreen from "expo-splash-screen";
import * as SystemUI from "expo-system-ui";
import { useCallback, useEffect, useState } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { StyleSheet, View } from "react-native";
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

// Keep the native splash screen visible while we bootstrap.
void SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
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

    // Router/providers only need appReady to be true to mount safely, but we keep
    // rendering `null` here (matching native splash bg) until that happens so
    // there's never a blank/white frame under the custom splash overlay.
    if (!appReady) {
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
                                    <View style={StyleSheet.absoluteFill}>
                                        <HungrillaSplash
                                            isAppReady={appReady}
                                            onReadyToDisplay={dismissNativeSplash}
                                            onAnimationComplete={() => setCustomAnimDone(true)}
                                        />
                                    </View>
                                )}
                            </View>
                        </SafeAreaProvider>
                    </BottomSheetModalProvider>

                </GestureHandlerRootView>
            </QueryProvider>
        </KeyboardProvider>
    );
}