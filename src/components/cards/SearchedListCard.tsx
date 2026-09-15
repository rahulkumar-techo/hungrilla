import Ionicons from "@react-native-vector-icons/ionicons";
import { Image } from "expo-image";
import React, { memo } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { theme } from "@/themes";

export type SearchedCardType = "dish" | "restaurant";

export interface SearchedListCardProps {
  id: string | number;
  type: SearchedCardType;
  title: string;
  subtitle?: string;
  image?: string;
  rating?: number;
  price?: number;
  vegOrNonVeg?: "Veg" | "NonVeg" | "Non-Veg";
  deliveryTimeMinutes?: number;
  costForTwo?: number;
  address?: string;
  isOpen?: boolean;
  highlightText?: string;
  onPress?: () => void;
}

const IMAGE_SIZE = 72;

/**
 * Text highlighter for matched search terms
 */
const HighlightedText = memo(
  ({ text, highlight, style }: { text: string; highlight?: string; style?: any }) => {
    if (!highlight || !highlight.trim()) {
      return <Text style={style}>{text}</Text>;
    }

    const trimmed = highlight.trim();
    const parts = text.split(new RegExp(`(${trimmed})`, "gi"));

    return (
      <Text style={style}>
        {parts.map((part, index) =>
          part.toLowerCase() === trimmed.toLowerCase() ? (
            <Text key={index} style={styles.highlightText}>
              {part}
            </Text>
          ) : (
            <Text key={index}>{part}</Text>
          )
        )}
      </Text>
    );
  }
);
HighlightedText.displayName = "HighlightedText";

/**
 * Veg / Non-Veg Indicator Badge
 */
const VegIndicator = memo(({ isVeg }: { isVeg: boolean }) => (
  <View style={[styles.vegBadge, isVeg ? styles.vegBadgeGreen : styles.vegBadgeRed]}>
    <View style={[styles.vegDot, isVeg ? styles.vegDotGreen : styles.vegDotRed]} />
  </View>
));
VegIndicator.displayName = "VegIndicator";

/**
 * SearchedListCard Component
 * Versatile search result card for both dishes/menu items and restaurants.
 */
export const SearchedListCard = memo(
  ({
    id,
    type,
    title,
    subtitle,
    image,
    rating,
    price,
    vegOrNonVeg,
    deliveryTimeMinutes,
    costForTwo,
    address,
    isOpen = true,
    highlightText,
    onPress,
  }: SearchedListCardProps) => {
    const isVeg = vegOrNonVeg?.toLowerCase() === "veg";
    const isDish = type === "dish";
    const displayRating = rating && rating > 0 ? rating.toFixed(1) : null;

    return (
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [
          styles.cardContainer,
          pressed && styles.cardPressed,
        ]}
        accessibilityRole="button"
        accessibilityLabel={`${type}: ${title}`}
      >
        {/* Left: Thumbnail with type badge */}
        <View style={styles.imageWrap}>
          {image ? (
            <Image
              source={{ uri: image }}
              style={styles.thumbnail}
              contentFit="cover"
              transition={150}
            />
          ) : (
            <View style={styles.placeholderImage}>
              <Ionicons
                name={isDish ? "fast-food-outline" : "restaurant-outline"}
                size={28}
                color={theme.colors.text.tertiary}
              />
            </View>
          )}

          {/* Type tag / veg indicator over image */}
          {isDish && vegOrNonVeg && (
            <View style={styles.vegBadgeOverlay}>
              <VegIndicator isVeg={isVeg} />
            </View>
          )}
        </View>

        {/* Center: Details */}
        <View style={styles.detailsCol}>
          {/* Title & Type Icon */}
          <View style={styles.titleRow}>
            <HighlightedText
              text={title}
              highlight={highlightText}
              style={styles.titleText}
            />
          </View>

          {/* Subtitle / Cuisines / Category */}
          {subtitle ? (
            <HighlightedText
              text={subtitle}
              highlight={highlightText}
              style={styles.subtitleText}
            />
          ) : address ? (
            <Text numberOfLines={1} style={styles.subtitleText}>
              {address}
            </Text>
          ) : null}

          {/* Meta Info Row */}
          <View style={styles.metaRow}>
            {/* Rating pill */}
            {displayRating && (
              <View style={styles.ratingPill}>
                <Ionicons name="star" size={11} color="#FFFFFF" />
                <Text style={styles.ratingText}>{displayRating}</Text>
              </View>
            )}

            {/* Dish Price */}
            {isDish && price !== undefined && (
              <Text style={styles.priceText}>₹{price}</Text>
            )}

            {/* Restaurant Delivery Time */}
            {!isDish && deliveryTimeMinutes && (
              <View style={styles.infoBadge}>
                <Ionicons
                  name="time-outline"
                  size={12}
                  color={theme.colors.text.secondary}
                />
                <Text style={styles.infoBadgeText}>{deliveryTimeMinutes} mins</Text>
              </View>
            )}

            {/* Restaurant Cost for Two */}
            {!isDish && costForTwo && (
              <Text style={styles.costForTwoText}>₹{costForTwo} for two</Text>
            )}

            {/* Closed Status */}
            {!isOpen && (
              <View style={styles.closedBadge}>
                <Text style={styles.closedText}>Closed</Text>
              </View>
            )}
          </View>
        </View>

        {/* Right: Action arrow */}
        <View style={styles.actionCol}>
          <View style={styles.arrowCircle}>
            <Ionicons
              name="chevron-forward"
              size={16}
              color={theme.colors.primary[500]}
            />
          </View>
        </View>
      </Pressable>
    );
  }
);

SearchedListCard.displayName = "SearchedListCard";

export default SearchedListCard;

const styles = StyleSheet.create({
  cardContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: theme.colors.surface.primary,
    borderRadius: theme.radius.lg,
    padding: theme.spacing[3],
    marginVertical: 4,
    borderWidth: 1,
    borderColor: theme.colors.border.light,
    gap: theme.spacing[3],
  },
  cardPressed: {
    backgroundColor: theme.colors.surface.secondary,
    transform: [{ scale: 0.99 }],
  },
  imageWrap: {
    position: "relative",
    width: IMAGE_SIZE,
    height: IMAGE_SIZE,
    borderRadius: theme.radius.md,
    overflow: "hidden",
    backgroundColor: theme.colors.surface.secondary,
  },
  thumbnail: {
    width: "100%",
    height: "100%",
  },
  placeholderImage: {
    width: "100%",
    height: "100%",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: theme.colors.surface.secondary,
  },
  vegBadgeOverlay: {
    position: "absolute",
    top: 4,
    left: 4,
    backgroundColor: "rgba(255, 255, 255, 0.92)",
    borderRadius: 3,
    padding: 1,
  },
  vegBadge: {
    width: 14,
    height: 14,
    borderWidth: 1.5,
    borderRadius: 3,
    alignItems: "center",
    justifyContent: "center",
  },
  vegBadgeGreen: {
    borderColor: "#16A34A",
  },
  vegBadgeRed: {
    borderColor: "#DC2626",
  },
  vegDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  vegDotGreen: {
    backgroundColor: "#16A34A",
  },
  vegDotRed: {
    backgroundColor: "#DC2626",
  },
  detailsCol: {
    flex: 1,
    gap: 3,
    justifyContent: "center",
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing[1],
  },
  titleText: {
    fontFamily: theme.typography.family.semiBold,
    fontSize: theme.typography.size.sm + 1,
    color: theme.colors.text.primary,
  },
  highlightText: {
    fontFamily: theme.typography.family.bold,
    color: theme.colors.primary[600],
    backgroundColor: theme.colors.primary[50],
  },
  subtitleText: {
    fontFamily: theme.typography.family.regular,
    fontSize: theme.typography.size.xs,
    color: theme.colors.text.secondary,
    lineHeight: 16,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing[2],
    marginTop: 2,
    flexWrap: "wrap",
  },
  ratingPill: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: theme.colors.success[500],
    paddingHorizontal: 6,
    paddingVertical: 1.5,
    borderRadius: theme.radius.xs,
    gap: 3,
  },
  ratingText: {
    fontFamily: theme.typography.family.bold,
    fontSize: theme.typography.size.xs - 1,
    color: "#FFFFFF",
  },
  priceText: {
    fontFamily: theme.typography.family.bold,
    fontSize: theme.typography.size.sm,
    color: theme.colors.text.primary,
  },
  infoBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
  },
  infoBadgeText: {
    fontFamily: theme.typography.family.medium,
    fontSize: theme.typography.size.xs,
    color: theme.colors.text.secondary,
  },
  costForTwoText: {
    fontFamily: theme.typography.family.regular,
    fontSize: theme.typography.size.xs,
    color: theme.colors.text.tertiary,
  },
  closedBadge: {
    backgroundColor: theme.colors.danger[50],
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: theme.radius.xs,
    borderWidth: 0.5,
    borderColor: theme.colors.danger[100],
  },
  closedText: {
    fontFamily: theme.typography.family.medium,
    fontSize: 10,
    color: theme.colors.danger[500],
  },
  actionCol: {
    justifyContent: "center",
    alignItems: "center",
  },
  arrowCircle: {
    width: 28,
    height: 28,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.surface.secondary,
    alignItems: "center",
    justifyContent: "center",
  },
});
