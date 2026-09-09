import React from "react";
import { StyleSheet, Text, View, StyleProp, ViewStyle } from "react-native";
import { Image } from "expo-image";
import Ionicons from "@react-native-vector-icons/ionicons";

import { theme } from "@/themes";

export interface RestaurantBannerProps {
  /** Restaurant name */
  name?: string;
  /** Restaurant square logo / avatar URL */
  logo?: string | null;
  /** Cuisine list or comma separated string */
  cuisines?: string[] | string;
  /** Delivery time in minutes or string */
  deliveryTime?: string | number;
  /** Distance in km or string */
  distance?: string | number;
  /** Price tier indicator (e.g. ₹₹) */
  priceTier?: string;
  /** Optional container style override */
  style?: StyleProp<ViewStyle>;
}


/**
 * RestaurantBanner Component
 * Renders restaurant information with only the square logo card overlapping the bottom of the hero image above it.
 */
export const RestaurantBanner = ({
  name ,
  logo,
  cuisines,
  deliveryTime,
  distance ,
  priceTier,
  style,
}: RestaurantBannerProps) => {
  const formattedCuisines = Array.isArray(cuisines)
    ? cuisines.join(", ")
    : cuisines;

  const formattedTime =
    typeof deliveryTime === "number" ? `${deliveryTime} mins` : deliveryTime;

  const formattedDistance =
    typeof distance === "number" ? `${distance} km` : distance;

  return (
    <View style={[styles.container, style]}>
      {/* Overlapping Square Logo Box (Only logo overlays onto hero image) */}
      <View style={styles.logoBox}>
        <Image
          source={{ uri: logo || "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?q=80&w=300&auto=format&fit=crop"}}
          style={styles.logo}
          contentFit="cover"
          transition={200}
        />
      </View>

      {/* Restaurant Information */}
      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={1}>
          {name}
        </Text>

        {!!formattedCuisines && (
          <Text style={styles.cuisines} numberOfLines={1}>
            {formattedCuisines}
          </Text>
        )}

        {/* Meta Row: 40 mins • 2.5 km • ₹₹ */}
        <View style={styles.metaRow}>
          <View style={styles.timeTag}>
            <Ionicons
              name="time-outline"
              size={13}
              color={theme.colors.success[600]}
            />
            <Text style={styles.timeText}>{formattedTime}</Text>
          </View>

          {!!formattedDistance && (
            <>
              <Text style={styles.dot}>•</Text>
              <Text style={styles.metaText}>{formattedDistance}</Text>
            </>
          )}

          {!!priceTier && (
            <>
              <Text style={styles.dot}>•</Text>
              <Text style={styles.metaText}>{priceTier}</Text>
            </>
          )}
        </View>
      </View>
    </View>
  );
};

export default RestaurantBanner;

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginTop: 0,
    paddingHorizontal: theme.spacing[4],
    paddingTop: theme.spacing[2],
    paddingBottom: theme.spacing[3],

  },
  logoBox: {
    width: 72,
    height: 72,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.surface.primary,
    borderWidth: 2.5,
    borderColor: theme.colors.surface.primary,
    marginTop: -36, // Only the logo card overlaps the hero image above
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.16,
    shadowRadius: 6,
    elevation: 8,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 20,
  },
  logo: {
    width: "100%",
    height: "100%",
    borderRadius: theme.radius.md - 2,
  },
  info: {
    flex: 1,
    marginLeft: theme.spacing[3],
    paddingTop: theme.spacing[1],
    justifyContent: "center",
  },
  name: {
    fontSize: theme.typography.size.lg,
    fontFamily: theme.typography.family.bold,
    color: theme.colors.text.primary,
    lineHeight: 24,
  },
  cuisines: {
    fontSize: theme.typography.size.xs,
    fontFamily: theme.typography.family.regular,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 6,
    gap: 6,
  },
  timeTag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },
  timeText: {
    fontSize: theme.typography.size.xs,
    fontFamily: theme.typography.family.semiBold,
    color: theme.colors.success[600],
  },
  dot: {
    fontSize: theme.typography.size.xs,
    color: theme.colors.text.tertiary,
  },
  metaText: {
    fontSize: theme.typography.size.xs,
    fontFamily: theme.typography.family.medium,
    color: theme.colors.text.secondary,
  },
});