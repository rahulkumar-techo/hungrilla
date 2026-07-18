import { Stack } from "expo-router";
import { useFonts } from "expo-font";
import * as SplashScreen from "expo-splash-screen";
import { useCallback, useEffect } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { StatusBar, View } from "react-native";

import { QueryProvider } from "@/providers/QueryProvider";
import { useUserStore } from "@/store/user.store";
import { screenTransition } from "@/lib/screenTransitions";
import { theme } from "@/themes";
// import { usePushNotifications } from "@/features/notification/hooks/usePushNotifications";
// import { useNotificationListener } from "@/features/notification/hooks/useNotificationListener";
// import { useNotificationNavigation } from "@/features/notification/hooks/useNotificationNavigation";

// Keep the native splash screen visible while we bootstrap. The splash is only
// hidden once fonts are loaded AND the auth session has been restored, so the
// user never sees a blank white frame between launch and the first screen.
void SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded, error] = useFonts({
    "Inter-Regular": require("@/assets/fonts/Inter-Regular.ttf"),
    "Inter-Medium": require("@/assets/fonts/Inter-Medium.ttf"),
    "Inter-SemiBold": require("@/assets/fonts/Inter-SemiBold.ttf"),
    "Inter-ExtraBold": require("@/assets/fonts/Inter-ExtraBold.ttf"),
  });

  // Restore the persisted auth session exactly once, at the root, before any
  // route renders. This prevents duplicate hydration/API calls from individual
  // screens and guarantees `isAuthenticated` is known before we navigate.
  const isHydrated = useUserStore((state) => state.isHydrated);
  const hydrateSession = useUserStore((state) => state.hydrateSession);

  useEffect(() => {
    hydrateSession();
  }, [hydrateSession]);

  // comment it While using ExpoGo
  // usePushNotifications();
  // useNotificationListener();
  // useNotificationNavigation();

  const fontsReady = loaded || !!error;
  const appReady = fontsReady && isHydrated;

  // Hide the native splash only after the first frame of real content has been
  // committed, avoiding a one-frame blank gap on slower devices.
  const onLayoutRootView = useCallback(async () => {
    if (appReady) {
      await SplashScreen.hideAsync();
    }
  }, [appReady]);

  // While bootstrapping, render nothing — the native splash stays on top, so
  // there is no empty white React screen during this window.
  if (!appReady) {
    return null;
  }

  return (
    <QueryProvider>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <SafeAreaProvider>
          <View
            style={{ flex: 1, backgroundColor: theme.colors.background.primary }}
            onLayout={onLayoutRootView}
          >
            <StatusBar barStyle="dark-content" />
            {/* Shared premium transition applied to every screen in the root
                Stack, so navigation always feels consistent. */}
            <Stack screenOptions={screenTransition} />
          </View>
        </SafeAreaProvider>
      </GestureHandlerRootView>
    </QueryProvider>
  );
}
