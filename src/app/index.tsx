import LocationCard from "@/features/location/components/LocationCard";
import { useLocation } from "@/features/location/hooks/Usecustomerlocation";
import NotificationPermissionCard from "@/features/notification/components/NotificationPermissionCard";
import { useNotificationPermission } from "@/features/notification/hooks/useNotificationPermission";
import { useNotificationStore } from "@/features/notification/store/notification.store";
import { useUserStore } from "@/store/user.store";
import { theme } from "@/themes";
import { Redirect, router, useFocusEffect } from "expo-router";
import React, { useCallback } from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";

const PRIMARY_COLOR: string = theme?.colors?.primary?.[500] ?? "#000000";
const BACKGROUND_COLOR: string = theme?.colors?.background?.primary ?? "#ffffff";

export default function Index(): React.JSX.Element {
  const isHydrated = useUserStore((state) => state.isHydrated);
  const isAuthenticated = useUserStore((state) => state.isAuthenticated);
  const user = useUserStore((state) => state.user);

  const isRider = user?.role === "delivery";
  const targetHomeRoute = isRider ? "/(rider)/(tabs)/home" : "/(customer)/(tabs)/home";

  const notificationPromptDismissed = useNotificationStore(
    (state) => state.notificationPromptDismissed,
  );
  const setNotificationPromptDismissed = useNotificationStore(
    (state) => state.setNotificationPromptDismissed,
  );
  const isNotificationStoreHydrated = useNotificationStore(
    (state) => state.hasHydrated,
  );

  const {
    hasNotificationPermission,
    isNotificationPermissionChecked,
    isLoading: isNotificationLoading,
    checkNotificationPermission,
    requestNotificationPermission,
  } = useNotificationPermission();

  const { hasPermission, checkPermission } = useLocation();

  useFocusEffect(
    useCallback(() => {
      if (!isHydrated) return;

      checkPermission();
      checkNotificationPermission();
    }, [isHydrated, checkPermission, checkNotificationPermission]),
  );

  // GATE 1: Boot / hydration
  if (!isHydrated) {
    return (
      <View style={[styles.centerWrapper, { backgroundColor: BACKGROUND_COLOR }]}>
        <ActivityIndicator size="large" color={PRIMARY_COLOR} />
      </View>
    );
  }

  // GATE 2: Auth
  if (!isAuthenticated) {
    return <Redirect href="/(auth)/login" />;
  }

  // GATE 3: Location permission
  if (!hasPermission) {
    return (
      <View style={[styles.centerWrapper, { backgroundColor: BACKGROUND_COLOR }]}>
        <LocationCard
          address=""
          label="Set Delivery Destination"
          onCurrentLocationPress={async () => {
            // LocationCard no longer navigates itself — it just reports
            // success. Re-checking here flips hasPermission, and this
            // component re-renders through the remaining gates naturally.
            await checkPermission();
          }}
          onPress={() => router.replace("/")}
        />
      </View>
    );
  }

  // GATE 3.5: Wait for notification state to fully resolve before
  // evaluating Gate 4, so we never judge it on stale defaults.
  if (!isNotificationPermissionChecked || !isNotificationStoreHydrated) {
    return (
      <View style={[styles.centerWrapper, { backgroundColor: BACKGROUND_COLOR }]}>
        <ActivityIndicator size="large" color={PRIMARY_COLOR} />
      </View>
    );
  }

  // GATE 4: Notification permission (soft gate, skippable)
  if (!hasNotificationPermission && !notificationPromptDismissed) {
    return (
      <NotificationPermissionCard
        onEnablePress={async () => {
          await requestNotificationPermission();
          router.replace(targetHomeRoute as any);
        }}
        onSkipPress={() => {
          setNotificationPromptDismissed(true);
          router.replace(targetHomeRoute as any);
        }}
        isLoading={isNotificationLoading}
      />
    );
  }

  return <Redirect href={targetHomeRoute as any} />;
}

const styles = StyleSheet.create({
  centerWrapper: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 16,
  },
});