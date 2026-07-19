import { StyleSheet, Text, TouchableOpacity, View, ActivityIndicator, Dimensions } from "react-native";
import React, { useEffect } from "react";
import Animated, { 
  useSharedValue, 
  useAnimatedStyle, 
  withRepeat, 
  withTiming 
} from "react-native-reanimated";
import Ionicons from "@react-native-vector-icons/ionicons";
import { colors, spacing, radius, typography, icon, shadow, button } from "@/themes";
import { useLocation } from "../hooks/useLocation.hook";
import { LocationCoordinates } from "@/store/user.store";
import { router } from "expo-router";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

interface LocationCardProps {
  label?: string;
  address: string;
  onPress?: () => void;
  onCurrentLocationPress?: (address: string | null, coords: { latitude: number; longitude: number } | null) => void;
}

export default function LocationCard({
  label = "Deliver to",
  address,
  onPress,
  onCurrentLocationPress,
}: LocationCardProps) {
  const { isLoading, refreshLocation, location } = useLocation();

  // 🟢 Radar pulse: rings start at the icon and spread outward to ~50% of the
  // screen width, fading as they expand — like radiation ripples.
  const scale = useSharedValue(0.2);
  const opacityVal = useSharedValue(0.7);

  useEffect(() => {
    scale.value = withRepeat(withTiming(1, { duration: 1600 }), -1, false);
    opacityVal.value = withRepeat(withTiming(0, { duration: 1600 }), -1, false);
  }, [scale, opacityVal]);

  const pulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacityVal.value,
  }));

  // Second ring, offset by half a cycle for a continuous ripple effect.
  const pulseStyleDelayed = useAnimatedStyle(() => ({
    transform: [{ scale: Math.abs(scale.value - 0.5) * 2 }],
    opacity: Math.max(0, opacityVal.value - 0.35),
  }));

  const handleShareLiveLocation = async () => {
    const fresh: LocationCoordinates | null = await refreshLocation();
    if (!onCurrentLocationPress) return;

    if (fresh) {
      onCurrentLocationPress(fresh.address, { latitude: fresh.lat, longitude: fresh.lng });
      // Successfully resolved coords → store updates (hasLocationPermission +
      // currentLocation) and the gateway will route to home.
      router.replace("/(tabs)/home");
    } else if (location) {
      onCurrentLocationPress(location.address, { latitude: location.lat, longitude: location.lng });
      router.replace("/(tabs)/home");
    } else {
      //*? Permission denied / fetch failed — stay on the card so the user can
      //? pick a manual address instead.
    }
  };

  return (
    <View style={styles.container}>
      
      {/* 🟢 TOP SECTION: Immersive Large Icon & Interactive Radar Pulsing Rings */}
      <View style={styles.heroSection}>
        <View style={styles.radarWrapper}>
          <Animated.View style={[styles.pulseRing, pulseStyle]} />
          <Animated.View style={[styles.pulseRing, pulseStyleDelayed]} />
          <View style={styles.largeIconContainer}>
            <Ionicons name="location" size={icon["2xl"]} color={colors.primary[500]} />
          </View>
        </View>
        <Text style={styles.heroTitle}>Where should we deliver?</Text>
        <Text style={styles.heroSubtitle}>
          Please share your exact live coordinates or select a manual address profile to continue checking out.
        </Text>
      </View>

      {/* 🟢 BOTTOM SECTION: Full Floating Sheet Container Box Layout */}
      <View style={styles.sheetCard}>
        <TouchableOpacity 
          activeOpacity={0.75} 
          onPress={onPress} 
          style={styles.addressRow}
        >
          <View style={styles.pinWrapper}>
            <Ionicons name="navigate-circle" size={icon.md} color={colors.primary[500]} />
          </View>

          <View style={styles.textWrapper}>
            <Text style={styles.label}>{label}</Text>
            <Text style={styles.address} numberOfLines={2}>
              {isLoading ? "Reading device hardware parameters..." : address || "No delivery address chosen yet"}
            </Text>
          </View>

          <Ionicons name="chevron-forward" size={icon.sm} color={colors.text.tertiary} />
        </TouchableOpacity>

        {/* 🟢 LARGE DIRECT TARGET CALL TO ACTION BUTTON */}
        <TouchableOpacity
          style={[styles.locateMeButton, isLoading && styles.disabledButton]}
          onPress={handleShareLiveLocation}
          activeOpacity={0.75}
          disabled={isLoading}
        >
          {isLoading ? (
            <View style={styles.actionInnerStack}>
              <ActivityIndicator size="small" color={colors.white} />
              <Text style={styles.locateText}>Syncing GPS Data...</Text>
            </View>
          ) : (
            <View style={styles.actionInnerStack}>
              <Ionicons name="locate" size={icon.sm} color={colors.white} style={styles.btnIcon} />
              <Text style={styles.locateText}>Share Current Live Location</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
    justifyContent: "space-between",
    width: "100%",
  },
  heroSection: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: spacing[6],
  },
  radarWrapper: {
    width: SCREEN_WIDTH * 0.5,
    height: SCREEN_WIDTH * 0.5,
    justifyContent: "center",
    alignItems: "center",
    overflow: "visible",
    marginBottom: spacing[6],
  },
  pulseRing: {
    position: "absolute",
    width: SCREEN_WIDTH * 0.5,
    height: SCREEN_WIDTH * 0.5,
    borderRadius: radius.full,
    backgroundColor: colors.primary[100],
  },
  largeIconContainer: {
    width: 96,
    height: 96,
    borderRadius: radius.full,
    backgroundColor: colors.primary[50],
    alignItems: "center",
    justifyContent: "center",
    ...shadow.sm,
  },
  heroTitle: {
    fontFamily: typography.family.bold,
    fontSize: typography.size["2xl"],
    lineHeight: typography.lineHeight["2xl"],
    color: colors.text.primary,
    textAlign: "center",
    marginBottom: spacing[3],
  },
  heroSubtitle: {
    fontFamily: typography.family.regular,
    fontSize: typography.size.md,
    lineHeight: typography.lineHeight.md,
    color: colors.text.secondary,
    textAlign: "center",
  },
  sheetCard: {
    backgroundColor: colors.surface.primary,
    borderTopLeftRadius: radius["2xl"],
    borderTopRightRadius: radius["2xl"],
    paddingHorizontal: spacing[6],
    paddingTop: spacing[7],
    paddingBottom: spacing[20],
    width: "100%",
    ...shadow.md,
  },
  addressRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.background.secondary,
    borderRadius: radius.md,
    paddingVertical: spacing[4],
    paddingHorizontal: spacing[4],
    borderWidth: 1,
    borderColor: colors.border.light,
    marginBottom: spacing[5],
  },
  pinWrapper: {
    marginRight: spacing[4],
  },
  textWrapper: {
    flex: 1,
    marginRight: spacing[3],
  },
  label: {
    fontFamily: typography.family.medium,
    fontSize: typography.size.xs,
    lineHeight: typography.lineHeight.xs,
    color: colors.text.tertiary,
    textTransform: "uppercase",
    marginBottom: 4,
  },
  address: {
    fontFamily: typography.family.semiBold,
    fontSize: typography.size.md,
    lineHeight: typography.lineHeight.md,
    color: colors.text.primary,
  },
  locateMeButton: {
    height: button.height.lg,
    borderRadius: button.radius,
    backgroundColor: colors.primary[500],
    justifyContent: "center",
    alignItems: "center",
    width: "100%",
    ...shadow.sm,
  },
  disabledButton: {
    backgroundColor: colors.surface.disabled,
  },
  actionInnerStack: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  btnIcon: {
    marginRight: spacing[2],
  },
  locateText: {
    fontFamily: typography.family.semiBold,
    fontSize: typography.size.base,
    color: colors.text.inverse,
  },
});
