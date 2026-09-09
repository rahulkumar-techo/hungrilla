import React, { memo } from "react";
import { StyleSheet, Text, View } from "react-native";
import { Image } from "expo-image";
import Ionicons from "@react-native-vector-icons/ionicons";

import Avatar from "@/components/ui/Avatar";
import { theme } from "@/themes";
import type { Review } from "../review-types";

export interface ReviewItemProps {
  review: Review;
}

const formatReviewDate = (isoDateString?: string): string => {
  if (!isoDateString) return "";
  try {
    const date = new Date(isoDateString);
    return date.toLocaleDateString("en-IN", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  } catch {
    return "";
  }
};

/**
 * ReviewItem Component
 * Displays a single customer review with user info, rating, tags, comment, images, and admin reply.
 */
export const ReviewItem = memo(({ review }: ReviewItemProps) => {
  return (
    <View style={styles.reviewItem}>
      {/* Header: User Avatar, Name, Date & Rating Badge */}
      <View style={styles.reviewHeader}>
        <View style={styles.userInfo}>
          <Avatar
            source={review.userImage ? { uri: review.userImage } : undefined}
            name={review.userName || "Customer"}
            size={36}
          />
          <View style={styles.userMeta}>
            <Text style={styles.userName} numberOfLines={1}>
              {review.userName || "Verified Customer"}
            </Text>
            <Text style={styles.reviewDate}>
              {formatReviewDate(review.createdAt)}
            </Text>
          </View>
        </View>

        {/* Rating Pill */}
        <View style={styles.ratingBadge}>
          <Ionicons name="star" size={13} color={theme.colors.surface.primary} />
          <Text style={styles.ratingBadgeText}>
            {(review.rating ?? 5).toFixed(1)}
          </Text>
        </View>
      </View>

      {/* Review Type Tag */}
      {review.reviewType && (
        <View style={styles.tagRow}>
          <View style={styles.typeChip}>
            <Text style={styles.typeChipText}>
              {review.reviewType.charAt(0).toUpperCase() +
                review.reviewType.slice(1)}{" "}
              Review
            </Text>
          </View>
        </View>
      )}

      {/* Review Text */}
      {!!review.reviewText && (
        <Text style={styles.reviewText} numberOfLines={3}>
          {review.reviewText}
        </Text>
      )}

      {/* Uploaded Images Preview */}
      {!!review.images && review.images.length > 0 && (
        <View style={styles.imagesRow}>
          {review.images.slice(0, 3).map((imgUri, index) => (
            <Image
              key={`${imgUri}-${index}`}
              source={{ uri: imgUri }}
              style={styles.reviewThumbnail}
              contentFit="cover"
              transition={200}
            />
          ))}
          {review.images.length > 3 && (
            <View style={styles.moreImagesOverlay}>
              <Text style={styles.moreImagesText}>
                +{review.images.length - 3}
              </Text>
            </View>
          )}
        </View>
      )}

      {/* Admin / Restaurant Response Box */}
      {!!review.adminResponse && (
        <View style={styles.responseContainer}>
          <View style={styles.responseHeader}>
            <Ionicons
              name="chatbubble-ellipses"
              size={14}
              color={theme.colors.primary[500]}
            />
            <Text style={styles.responseAuthor}>Restaurant Response</Text>
          </View>
          <Text style={styles.responseText}>{review.adminResponse}</Text>
        </View>
      )}
    </View>
  );
});

ReviewItem.displayName = "ReviewItem";

export default ReviewItem;

const styles = StyleSheet.create({
  reviewItem: {
    paddingVertical: theme.spacing[1],
  },
  reviewHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  userInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing[2],
    flex: 1,
  },
  userMeta: {
    flex: 1,
  },
  userName: {
    fontSize: theme.typography.size.sm,
    fontFamily: theme.typography.family.semiBold,
    color: theme.colors.text.primary,
  },
  reviewDate: {
    fontSize: theme.typography.size.xs,
    fontFamily: theme.typography.family.regular,
    color: theme.colors.text.tertiary,
    marginTop: 1,
  },
  ratingBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: theme.colors.success[500],
    paddingHorizontal: theme.spacing[2],
    paddingVertical: 3,
    borderRadius: theme.radius.xs,
    gap: 3,
  },
  ratingBadgeText: {
    fontSize: theme.typography.size.xs,
    fontFamily: theme.typography.family.bold,
    color: theme.colors.surface.primary,
  },
  tagRow: {
    flexDirection: "row",
    marginTop: theme.spacing[1],
  },
  typeChip: {
    backgroundColor: theme.colors.background.tertiary,
    paddingHorizontal: theme.spacing[2],
    paddingVertical: 2,
    borderRadius: theme.radius.xs,
  },
  typeChipText: {
    fontSize: theme.typography.size.xs,
    fontFamily: theme.typography.family.medium,
    color: theme.colors.text.secondary,
  },
  reviewText: {
    fontSize: theme.typography.size.sm,
    fontFamily: theme.typography.family.regular,
    color: theme.colors.text.secondary,
    lineHeight: theme.typography.lineHeight.sm,
    marginTop: theme.spacing[2],
  },
  imagesRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing[2],
    marginTop: theme.spacing[2],
  },
  reviewThumbnail: {
    width: 60,
    height: 60,
    borderRadius: theme.radius.sm,
  },
  moreImagesOverlay: {
    width: 60,
    height: 60,
    borderRadius: theme.radius.sm,
    backgroundColor: theme.colors.overlay.dark,
    alignItems: "center",
    justifyContent: "center",
  },
  moreImagesText: {
    fontSize: theme.typography.size.sm,
    fontFamily: theme.typography.family.bold,
    color: theme.colors.surface.primary,
  },
  responseContainer: {
    backgroundColor: theme.colors.primary[50],
    borderRadius: theme.radius.sm,
    padding: theme.spacing[3],
    marginTop: theme.spacing[2],
    borderLeftWidth: 3,
    borderLeftColor: theme.colors.primary[500],
  },
  responseHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing[1],
    marginBottom: 4,
  },
  responseAuthor: {
    fontSize: theme.typography.size.xs,
    fontFamily: theme.typography.family.semiBold,
    color: theme.colors.primary[700],
  },
  responseText: {
    fontSize: theme.typography.size.xs,
    fontFamily: theme.typography.family.regular,
    color: theme.colors.text.secondary,
    lineHeight: theme.typography.lineHeight.xs,
  },
});
