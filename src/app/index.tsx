import React, { useCallback } from "react";
import { Redirect, router, useFocusEffect } from "expo-router";
import { StyleSheet, View, ActivityIndicator } from "react-native";
import { useUserStore } from "@/store/user.store";
import LocationCard from "@/features/location/components/LocationCard";
import { useLocation } from "@/features/location/hooks/Usecustomerlocation";
import { theme } from "@/themes";
import { useNotificationPermission } from "@/features/notification/hooks/useNotificationPermission";
import NotificationPermissionCard from "@/features/notification/components/NotificationPermissionCard";
import { useNotificationStore } from "@/features/notification/store/notification.store";

const PRIMARY_COLOR: string = theme?.colors?.primary?.[500] ?? "#000000";
const BACKGROUND_COLOR: string = theme?.colors?.background?.primary ?? "#ffffff";

export default function Index(): React.JSX.Element {
  const isHydrated = useUserStore((state) => state.isHydrated);
  const isAuthenticated = useUserStore((state) => state.isAuthenticated);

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
          router.replace("/home");
        }}
        onSkipPress={() => {
          setNotificationPromptDismissed(true);
          router.replace("/home");
        }}
        isLoading={isNotificationLoading}
      />
    );
  }

  return <Redirect href="/home" />;
}

const styles = StyleSheet.create({
  centerWrapper: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 16,
  },
});