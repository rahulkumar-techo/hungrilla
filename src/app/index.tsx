import LocationCard from "@/features/location/components/LocationCard";
import { useLocation } from "@/features/location/hooks/Usecustomerlocation";
import { useUserStore } from "@/store/user.store";
import { ROUTES } from "@/constant/routes";
import { theme } from "@/themes";
import { Redirect, router, useFocusEffect } from "expo-router";
import React, { useCallback } from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";

const PRIMARY_COLOR: string = theme?.colors?.primary?.[500] ?? "#000000";
const BACKGROUND_COLOR: string = theme?.colors?.background?.primary ?? "#ffffff";

export default function Index(): React.JSX.Element {
  const isHydrated = useUserStore((state) => state.isHydrated);
  const isAuthenticated = useUserStore((state) => state.isAuthenticated);
  const targetHomeRoute = ROUTES.TABS.HOME;

  const { hasPermission, checkPermission } = useLocation();

  useFocusEffect(
    useCallback(() => {
      if (!isHydrated) return;

      checkPermission();
    }, [isHydrated, checkPermission]),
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
    return <Redirect href={ROUTES.AUTH.LOGIN} />;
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
          onPress={() => router.replace(ROUTES.ROOT)}
        />
      </View>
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