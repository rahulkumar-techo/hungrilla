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
import CartNotification from "@/components/ui/CartNotification";
import HungrillaSplash from "@/components/HungrillaSplash";
import {BottomSheetModalProvider} from "@gorhom/bottom-sheet"

import { theme } from "@/themes";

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
        console.time("App Bootstrap");
        useUserStore.getState().hydrateSession();

        SystemUI.setBackgroundColorAsync(theme.colors.background.primary).catch((e) =>
            console.warn("SystemUI Error: ", e)
        );
    }, []);

    useEffect(() => {
        if ((loaded || !!error) && isHydrated) {
            console.timeEnd("App Bootstrap");
        }
    }, [loaded, error, isHydrated]);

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
                                    animation: "fade",
                                    headerShown: false,
                                    contentStyle: { backgroundColor: theme.colors.background.primary },
                                }}
                            />
                            <ReplaceCartModal />
                            <CartNotification />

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