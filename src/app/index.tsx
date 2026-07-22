import React, { useEffect } from "react";
import { Redirect } from "expo-router";
import { useUserStore } from "@/store/user.store";
import LocationCard from "@/features/location/components/LocationCard";
import { useLocation } from "@/features/location/hooks/useLocation.hook";
import { StyleSheet, View, ActivityIndicator } from "react-native";
import { theme } from "@/themes";

const primary = theme?.colors?.primary?.[500] || "#000";
const bg = theme?.colors?.background?.primary || "#ffffff";

export default function Index() {
  const isHydrated = useUserStore((state) => state.isHydrated);
  // const isAuthenticated = useUserStore((state) => state.isAuthenticated);

  const { hasPermission, checkPermission } = useLocation();

  // Read-only permission probe on every app open (does not prompt).
  useEffect(() => {
    if (isHydrated) checkPermission();
  }, [isHydrated, checkPermission]);

  
  // 1. Boot / hydration
  if (!isHydrated) {
    return (
      <View style={[styles.centerWrapper, { backgroundColor: bg }]}>
        <ActivityIndicator size="large" color={primary} />
      </View>
    );
  }

  // 2. Auth
  // if (!isAuthenticated) {
  //   return <Redirect href={"/(auth)/login"} />;
  // }

  // 3. Show the location card only when permission is missing. Otherwise home.

  if (!hasPermission) {
    return (
      <View style={[styles.centerWrapper, { backgroundColor: bg }]}>
        <LocationCard
          address=""
          label="Set Delivery Destination"
          onCurrentLocationPress={async () => {}}
        />
      </View>
    );
  }

  return <Redirect href={"/home"} />;
}

const styles = StyleSheet.create({
  centerWrapper: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 16,
  },
});
