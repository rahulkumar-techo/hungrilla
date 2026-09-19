import { StyleSheet, Text, TouchableOpacity, View, ActivityIndicator } from "react-native";
import React, { useEffect } from "react";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming
} from "react-native-reanimated";
import Ionicons from "@react-native-vector-icons/ionicons";
import { colors, spacing, radius, typography, icon, shadow, button } from "@/themes";
import { useLocation } from "../hooks/Usecustomerlocation";
import { useDeviceType } from "@/hooks/useDeviceType";

interface LocationCardProps {
  label?: string;
  address: string;
  onPress?: () => void;
  onCurrentLocationPress?: (
    address: string | null,
    coords: { lat: number; lng: number } | null
  ) => void;
}

export default function LocationCard({
  label = "Deliver to",
  address,
  onPress,
  onCurrentLocationPress,
}: LocationCardProps) {
  const { isLoading, refreshLocation, location } = useLocation();
  const { width, isSmallMobile, isTablet, isDesktop } = useDeviceType();

  const radarSize = Math.min(Math.max(width * 0.45, 160), 220);

  // 🟢 Radar pulse: rings start at the icon and spread outward, fading as they expand.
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
    const fresh = await refreshLocation();
    if (!onCurrentLocationPress) return;

    if (fresh) {
      onCurrentLocationPress("", { lat: fresh.lat, lng: fresh.lng });
    } else if (location) {
      onCurrentLocationPress("", { lat: location.lat, lng: location.lng });
    }
  };

  const isWide = isTablet || isDesktop;

  return (
    <View style={styles.container}>
      {/* 🟢 TOP SECTION: Immersive Large Icon & Interactive Radar Pulsing Rings */}
      <View style={styles.heroSection}>
        <View style={[styles.radarWrapper, { width: radarSize, height: radarSize }]}>
          <Animated.View
            style={[
              styles.pulseRing,
              { width: radarSize, height: radarSize },
              pulseStyle,
            ]}
          />
          <Animated.View
            style={[
              styles.pulseRing,
              { width: radarSize, height: radarSize },
              pulseStyleDelayed,
            ]}
          />
          <View style={styles.largeIconContainer}>
            <Ionicons name="location" size={icon["2xl"]} color={colors.primary[500]} />
          </View>
        </View>
        <Text style={[styles.heroTitle, isSmallMobile && styles.heroTitleSmall]}>
          Where should we deliver?
        </Text>
        <Text style={[styles.heroSubtitle, isWide && styles.heroSubtitleWide]}>
          Please share your exact live coordinates or select a manual address profile to continue checking out.
        </Text>
      </View>

      {/* 🟢 BOTTOM SECTION: Full Floating Sheet Container Box Layout */}
      <View style={[styles.sheetCardWrapper, isWide && styles.sheetCardWrapperTablet]}>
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
    justifyContent: "center",
    alignItems: "center",
    overflow: "visible",
    marginBottom: spacing[6],
  },
  pulseRing: {
    position: "absolute",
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
  heroTitleSmall: {
    fontSize: typography.size.xl,
    lineHeight: typography.lineHeight.xl,
  },
  heroSubtitle: {
    fontFamily: typography.family.regular,
    fontSize: typography.size.md,
    lineHeight: typography.lineHeight.md,
    color: colors.text.secondary,
    textAlign: "center",
  },
  heroSubtitleWide: {
    maxWidth: 500,
  },
  sheetCardWrapper: {
    width: "100%",
  },
  sheetCardWrapperTablet: {
    maxWidth: 600,
    alignSelf: "center",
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
