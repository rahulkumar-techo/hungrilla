import { Stack } from "expo-router";
import { useFonts } from "expo-font";
import * as SplashScreen from "expo-splash-screen";
import * as SystemUI from "expo-system-ui";
import { useCallback, useEffect } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { View } from "react-native";
import { StatusBar } from "expo-status-bar";

import { QueryProvider } from "@/providers/QueryProvider";
import { useUserStore } from "@/store/user.store";
import { KeyboardProvider } from "react-native-keyboard-controller";
import ReplaceCartModal from "@/features/cart/components/ReplaceCartModal";
import CartNotification from "@/components/ui/CartNotification";

// import { screenTransition } from "@/lib/screenTransitions";
import { theme } from "@/themes";
// import { usePushNotifications } from "@/features/notification/hooks/usePushNotifications";
// import { useNotificationListener } from "@/features/notification/hooks/useNotificationListener";
// import { useNotificationNavigation } from "@/features/notification/hooks/useNotificationNavigation";

// Keep the native splash screen visible while we bootstrap.
void SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
    const [loaded, error] = useFonts({
        "Inter-Regular": require("@/assets/fonts/Inter-Regular.ttf"),
        "Inter-Medium": require("@/assets/fonts/Inter-Medium.ttf"),
        "Inter-SemiBold": require("@/assets/fonts/Inter-SemiBold.ttf"),
        "Inter-ExtraBold": require("@/assets/fonts/Inter-ExtraBold.ttf"),
    });

    const isHydrated = useUserStore((state) => state.isHydrated);

    // This will set automatically background Color
        SystemUI.setBackgroundColorAsync(theme.colors.background.primary);


    useEffect(() => {
        console.time("App Bootstrap");
        useUserStore.getState().hydrateSession();
    }, []);

    useEffect(() => {
        console.log("Root State", {
            loaded,
            error,
            isHydrated,
            fontsReady: loaded || !!error,
            appReady: (loaded || !!error) && isHydrated,
        });

        if ((loaded || !!error) && isHydrated) {
            console.timeEnd("App Bootstrap");
        }
    }, [loaded, error, isHydrated]);

    // comment it While using ExpoGo
    // usePushNotifications();
    // useNotificationListener();
    // useNotificationNavigation();

    const fontsReady = loaded || !!error;
    const appReady = fontsReady && isHydrated;

    const onLayoutRootView = useCallback(async () => {
        if (appReady) {
            console.log("Before hideAsync");

            try {
                await SplashScreen.hideAsync();
                console.log("After hideAsync");
            } catch (e) {
                console.warn(e);
            }
        }
    }, [appReady]);

    if (!appReady) {
        return null;
    }

    return (
        <KeyboardProvider>
            <QueryProvider>
                <GestureHandlerRootView style={{ flex: 1 }}>
                    <SafeAreaProvider>
                        <View
                            style={{ flex: 1, backgroundColor:theme.colors.background.primary }}
                            onLayout={onLayoutRootView}
                        >
                            <StatusBar style="dark" />
                            <Stack
                                screenOptions={{
                                    animation: "fade",
                                    headerShown: false,
                                    contentStyle: { backgroundColor:theme.colors.background.primary },
                                }}
                            />
                            <ReplaceCartModal />
                            <CartNotification />
                        </View>
                    </SafeAreaProvider>
                </GestureHandlerRootView>
            </QueryProvider>
        </KeyboardProvider>
    );
}