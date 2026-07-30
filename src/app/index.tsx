import React, { useEffect } from "react";
import { Redirect } from "expo-router";
import { StyleSheet, View, ActivityIndicator } from "react-native";
import { useUserStore } from "@/store/user.store";
import LocationCard from "@/features/location/components/LocationCard";
import { useLocation } from "@/features/location/hooks/useLocation.hook";
import { theme } from "@/themes";

const PRIMARY_COLOR: string = theme?.colors?.primary?.[500] ?? "#000000";
const BACKGROUND_COLOR: string = theme?.colors?.background?.primary ?? "#ffffff";

export default function Index(): React.JSX.Element {
  const isHydrated = useUserStore((state) => state.isHydrated);
  // Currently unused below, but kept selected here so the auth gate is easy
  // to re-enable later without re-wiring the store subscription.
  const isAuthenticated = useUserStore((state) => state.isAuthenticated);

  const { hasPermission, checkPermission } = useLocation();
  console.time("Index Screen");
console.log("Index Render");

useEffect(() => {
  console.time("Permission Check");

  if (isHydrated) {
    checkPermission().then((granted) => {
      console.timeEnd("Permission Check");
      console.log("Permission:", granted);
    });
  }
}, [isHydrated, checkPermission]);

  // Read-only permission probe on every app open (does not prompt).
  useEffect(() => {
    if (isHydrated) {
      void checkPermission();
    }
  }, [isHydrated, checkPermission]);

  // 1. Boot / hydration gate.
  if (!isHydrated) {
    return (
      <View style={[styles.centerWrapper, { backgroundColor: BACKGROUND_COLOR }]}>
        <ActivityIndicator size="large" color={PRIMARY_COLOR} />
      </View>
    );
  }

  // 2. Auth gate redirects unauthenticated users to login.
 // if (!isAuthenticated) {
  //   return <Redirect href="/(auth)/login" />;
  // }
 

  // 3. Show the location card only when permission is missing, otherwise home.
  if (!hasPermission) {
    return (
      <View style={[styles.centerWrapper, { backgroundColor: BACKGROUND_COLOR }]}>
        <LocationCard
          address=""
          label="Set Delivery Destination"
          onCurrentLocationPress={async () => { }}
        />
      </View>
    );
  }

  console.log({
  isHydrated,
  hasPermission,
  isAuthenticated,
});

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