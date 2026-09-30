import React, { memo, useMemo } from "react";
import { Pressable, StyleSheet, Text, Vibration, View } from "react-native";
import { Image } from "expo-image";
import Ionicons from "@react-native-vector-icons/ionicons";

import type { Restaurant } from "../explore.types";
import { useDeviceType } from "@/hooks/useDeviceType";
import { useFavorites } from "@/store/favorites.store";
import { theme } from "@/themes";

type Props = {
  restaurant: Restaurant;
  onPress?: () => void;
  onFavoritePress?: () => void;
};

// Explicitly defined fallback cover image when restaurant coverImage/logo/bannerImage is null
export const FALLBACK_RESTAURANT_COVER_IMAGE =
  "https://d1w7312wesee68.cloudfront.net/n5j9LRyfWpdmtKbeu3vq9ewwmB0-mPV6nRH-rxE-5zA/ext:webp/quality:85/c:1920:971:ce:0:-54/plain/s3://toast-sites-resources-prod/restaurantImages/acef0ba2-aaa2-4f87-a9e9-250f94af7831/ToastIMG.jpg";

type IconName = React.ComponentProps<typeof Ionicons>["name"];

function InfoRow({
  icon,
  text,
}: {
  icon: IconName;
  text: string;
}) {
  return (
    <View style={styles.infoRow}>
      <Ionicons name={icon} size={14} color={theme.colors.primary[500]} />
      <Text style={styles.infoText} numberOfLines={1}>
        {text}
      </Text>
    </View>
  );
}

function Badge({
  label,
  backgroundColor,
}: {
  label: string;
  backgroundColor: string;
}) {
  return (
    <View style={[styles.badge, { backgroundColor }]}>
      <Text style={styles.badgeText}>{label}</Text>
    </View>
  );
}

export const ExploreRestaurantCard = memo(function ExploreRestaurantCard({
  restaurant,
  onPress,
  onFavoritePress,
}: Props) {
  const { isSmallMobile, isTablet, isDesktop } = useDeviceType();

  const isStoreFav = useFavorites((s) => s.itemIds.includes(String(restaurant.id)));
  const toggleFav = useFavorites((s) => s.toggleFavorite);

  const cardWidth = useMemo(() => {
    if (isSmallMobile) return 260;
    if (isTablet || isDesktop) return 320;
    return 285;
  }, [isSmallMobile, isTablet, isDesktop]);

  // Real data extraction with complete null safety
  const {
    id,
    name,
    description,
    logo,
    coverImage,
    bannerImage,
    address,
    pinCode,
    city,
    avgRating,
    totalRatings,
    rating: legacyRating,
    cuisineTypes,
    cuisine: legacyCuisine,
    isOpen,
    avgDeliveryTime,
    deliveryTimeMinutes,
    minOrderAmount,
    costForTwo,
    openingTime,
    closingTime,
  } = restaurant;

  // Resolve image source with fallback
  const displayImage = coverImage || logo || bannerImage || FALLBACK_RESTAURANT_COVER_IMAGE;

  // Rating resolution
  const numericRating = avgRating ?? legacyRating ?? 0;
  const ratingText = numericRating > 0 ? numericRating.toFixed(1) : "New";
  const ratingCountText = totalRatings && totalRatings > 0 ? ` (${totalRatings})` : "";

  // Cuisines formatting
  const formattedCuisine = useMemo(() => {
    if (Array.isArray(cuisineTypes) && cuisineTypes.length > 0) {
      return cuisineTypes.join(" • ");
    }
    if (typeof cuisineTypes === "string" && cuisineTypes.trim()) {
      return cuisineTypes;
    }
    if (legacyCuisine && legacyCuisine.trim()) {
      return legacyCuisine;
    }
    return null;
  }, [cuisineTypes, legacyCuisine]);

  // Address formatting
  const formattedAddress = useMemo(() => {
    const parts = [address, city].filter(Boolean);
    if (parts.length === 0) return null;
    let full = parts.join(", ");
    if (pinCode && !full.includes(pinCode)) {
      full += ` - ${pinCode}`;
    }
    return full;
  }, [address, city, pinCode]);

  // Delivery time resolution
  const effectiveDeliveryTime = avgDeliveryTime ?? deliveryTimeMinutes ?? null;

  // Min order or cost resolution
  const effectiveMinOrder = minOrderAmount ?? costForTwo ?? null;

  // Status badge resolution
  const isCurrentlyOpen = isOpen !== false && isOpen !== null;

  const handleToggleFavorite = () => {
    Vibration.vibrate(30);
    if (onFavoritePress) {
      onFavoritePress();
    } else {
      toggleFav(String(id));
    }
  };

  return (
    <Pressable
      style={({ pressed }) => [
        styles.card,
        { width: cardWidth },
        pressed && styles.pressed,
      ]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Restaurant ${name}`}
    >
      {/* Top Banner Image with Floating Badges */}
      <View style={styles.imageContainer}>
        <Image
          source={{ uri: displayImage }}
          style={styles.image}
          contentFit="cover"
          transition={200}
          cachePolicy="memory-disk"
        />

        {/* Open / Closed Status Pill */}
        <Badge
          label={isCurrentlyOpen ? "OPEN" : "CLOSED"}
          backgroundColor={isCurrentlyOpen ? "#16A34A" : "#EF4444"}
        />

        {/* Floating Rating Badge */}
        <View style={styles.rating}>
          <Ionicons name="star" size={12} color="#FBBF24" />
          <Text style={styles.ratingText}>
            {ratingText}
            {ratingCountText}
          </Text>
        </View>
      </View>

      {/* Card Content Area */}
      <View style={styles.content}>
        <View style={styles.header}>
          <Text numberOfLines={1} style={styles.title}>
            {name}
          </Text>

          <Pressable
            hitSlop={8}
            onPress={handleToggleFavorite}
            accessibilityRole="button"
            accessibilityLabel="Favorite restaurant"
          >
            <Ionicons
              name={isStoreFav ? "heart" : "heart-outline"}
              size={22}
              color={isStoreFav ? theme.colors.favorite ?? "#EF4444" : "#9CA3AF"}
            />
          </Pressable>
        </View>

        {/* Cuisine Types */}
        {formattedCuisine && (
          <Text numberOfLines={1} style={styles.cuisine}>
            {formattedCuisine}
          </Text>
        )}

        {/* Optional Description */}
        {description && description.trim() !== "" && (
          <Text numberOfLines={2} style={styles.description}>
            {description.trim()}
          </Text>
        )}

        {/* Address Row */}
        {formattedAddress && (
          <InfoRow icon="location-outline" text={formattedAddress} />
        )}

        {/* Footer Meta Rows */}
        <View style={styles.footer}>
          {effectiveMinOrder !== null && (
            <InfoRow
              icon="cash-outline"
              text={`Min ₹${effectiveMinOrder}`}
            />
          )}

          {effectiveDeliveryTime !== null && (
            <InfoRow
              icon="time-outline"
              text={`${effectiveDeliveryTime} min`}
            />
          )}

          {openingTime && closingTime && (
            <InfoRow
              icon="calendar-outline"
              text={`${openingTime} - ${closingTime}`}
            />
          )}
        </View>
      </View>
    </Pressable>
  );
});

export default ExploreRestaurantCard;

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.colors.surface.primary ?? "#FFFFFF",
    borderRadius: theme.radius.lg ?? 16,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: theme.colors.border.light ?? "#E5E7EB",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  pressed: {
    opacity: 0.92,
  },
  imageContainer: {
    position: "relative",
  },
  image: {
    width: "100%",
    height: 165,
  },
  badge: {
    position: "absolute",
    top: 10,
    right: 10,
    borderRadius: theme.radius.full ?? 999,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  badgeText: {
    color: "#FFFFFF",
    fontSize: 10,
    fontFamily: theme.typography.family.bold,
    letterSpacing: 0.4,
  },
  rating: {
    position: "absolute",
    left: 10,
    bottom: 10,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.72)",
    borderRadius: 14,
    paddingHorizontal: 8,
    paddingVertical: 3.5,
    gap: 3,
  },
  ratingText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontFamily: theme.typography.family.bold,
  },
  content: {
    padding: theme.spacing[3] ?? 12,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  title: {
    flex: 1,
    marginRight: 6,
    fontSize: 16,
    fontFamily: theme.typography.family.bold,
    color: theme.colors.text.primary ?? "#111827",
  },
  cuisine: {
    marginTop: 3,
    color: theme.colors.primary[600] ?? "#D97706",
    fontSize: 12,
    fontFamily: theme.typography.family.medium,
  },
  description: {
    marginTop: 4,
    color: theme.colors.text.secondary ?? "#6B7280",
    fontSize: 11,
    fontFamily: theme.typography.family.regular,
    lineHeight: 15,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 6,
    gap: 4,
  },
  infoText: {
    flexShrink: 1,
    color: theme.colors.text.secondary ?? "#6B7280",
    fontSize: 12,
    fontFamily: theme.typography.family.regular,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: theme.colors.border.light ?? "#F3F4F6",
    flexWrap: "wrap",
    gap: 8,
  },
});