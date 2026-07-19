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

  // 🟢 CORRECT PLACE: Is useEffect ko component ke andar yahan rakhein
  useEffect(() => {
    // Non-reactive approach: Bina component re-trigger ke action fire hoga
    useUserStore.getState().hydrateSession();
  }, []);

  // comment it While using ExpoGo
  // usePushNotifications();
  // useNotificationListener();
  // useNotificationNavigation();

  const fontsReady = loaded || !!error;
  const appReady = fontsReady && isHydrated;

  const onLayoutRootView = useCallback(async () => {
    if (appReady) {
      // 50ms ka safe delay native aur JS thread syncing ke liye
      setTimeout(async () => {
        try {
          await SplashScreen.hideAsync();
        } catch (e) {
          console.warn(e);
        }
      }, 50);
    }
  }, [appReady]);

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
            <Stack screenOptions={screenTransition} />
          </View>
        </SafeAreaProvider>
      </GestureHandlerRootView>
    </QueryProvider>
  );
}
