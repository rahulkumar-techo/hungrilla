import React from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from "react-native";
import { useRouter } from "expo-router";
import Ionicons from "@react-native-vector-icons/ionicons";

import { theme } from "@/themes";
import { useReview } from "../hooks/useReview.hook";
import type { Review } from "../review-types";
import { ReviewEmptyState } from "./ReviewEmptyState";
import { ReviewItem } from "./ReviewItem";
import { ReviewScoreBanner } from "./ReviewScoreBanner";

export interface ReviewCardProps {
  /** Restaurant ID to fetch reviews for */
  restaurantId: string;
  /** Callback fired when user taps on the card or 'See All' */
  onSeeAll?: () => void;
  /** Callback fired when user taps 'Write a Review' */
  onWriteReview?: () => void;
  /** Maximum number of review previews to show (defaults to 2) */
  maxPreviewCount?: number;
  /** Custom container style */
  style?: StyleProp<ViewStyle>;
}

/**
 * ReviewCard Component
 * Interactive rating overview card matching the 3-column design.
 * Tapping the card opens the full ReviewScreen with all reviews and filter options.
 */
export const ReviewCard = ({
  restaurantId,
  onSeeAll,
  onWriteReview,
  maxPreviewCount = 2,
  style,
}: ReviewCardProps) => {
  const router = useRouter();

  const { data, isLoading, error } = useReview(restaurantId, {
    enabled: !!restaurantId,
  });

  if (!restaurantId) return null;

  const reviews: Review[] = data?.reviews ?? [];
  const totalReviews = reviews.length;

  const avgRating =
    totalReviews > 0
      ? (
          reviews.reduce((acc, r) => acc + (r.rating || 0), 0) / totalReviews
        ).toFixed(1)
      : "0.0";

  const handleOpenReviews = () => {
    if (onSeeAll) {
      onSeeAll();
      return;
    }
    router.push(`/reviews?restaurantId=${restaurantId}` as any);
  };

  return (
    <View style={[styles.container, style]}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <Text style={styles.title}>Ratings & Reviews</Text>
          {totalReviews > 0 && (
            <View style={styles.countBadge}>
              <Text style={styles.countBadgeText}>{totalReviews}</Text>
            </View>
          )}
        </View>

        {totalReviews > 0 && (
          <Pressable
            hitSlop={8}
            style={styles.seeAllButton}
            onPress={handleOpenReviews}
          >
            <Text style={styles.seeAllText}>See All</Text>
            <Ionicons
              name="chevron-forward"
              size={16}
              color={theme.colors.primary[500]}
            />
          </Pressable>
        )}
      </View>

      {/* Content */}
      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="small" color={theme.colors.primary[500]} />
          <Text style={styles.loadingText}>Loading reviews...</Text>
        </View>
      ) : error ? (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Could not load reviews.</Text>
        </View>
      ) : totalReviews === 0 ? (
        <ReviewEmptyState onWriteReview={onWriteReview} />
      ) : (
        <View style={styles.content}>
          {/* Tappable Score Summary Banner */}
          <Pressable
            style={({ pressed }) => [
              styles.bannerPressable,
              pressed && { opacity: 0.8 },
            ]}
            onPress={handleOpenReviews}
          >
            <ReviewScoreBanner
              avgRating={avgRating}
              totalReviews={totalReviews}
              reviews={reviews}
            />
          </Pressable>

          {/* List Previews */}
          <View style={styles.reviewsList}>
            {reviews.slice(0, maxPreviewCount).map((review, index) => (
              <React.Fragment key={review.id || index}>
                {index > 0 && <View style={styles.divider} />}
                <ReviewItem review={review} />
              </React.Fragment>
            ))}
          </View>

          {/* View all footer button */}
          {totalReviews > maxPreviewCount && (
            <Pressable
              style={styles.footerButton}
              onPress={handleOpenReviews}
            >
              <Text style={styles.footerButtonText}>
                View all {totalReviews} reviews
              </Text>
              <Ionicons
                name="arrow-forward"
                size={14}
                color={theme.colors.primary[500]}
              />
            </Pressable>
          )}
        </View>
      )}
    </View>
  );
};

export default ReviewCard;

const styles = StyleSheet.create({
  container: {
    marginVertical: theme.spacing[3],
    backgroundColor: "transparent",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: theme.spacing[3],
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing[2],
  },
  title: {
    fontSize: theme.typography.size.lg,
    fontFamily: theme.typography.family.bold,
    color: theme.colors.text.primary,
  },
  countBadge: {
    backgroundColor: theme.colors.primary[50],
    paddingHorizontal: theme.spacing[2],
    paddingVertical: 2,
    borderRadius: theme.radius.full,
  },
  countBadgeText: {
    fontSize: theme.typography.size.xs,
    fontFamily: theme.typography.family.semiBold,
    color: theme.colors.primary[600],
  },
  seeAllButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
  },
  seeAllText: {
    fontSize: theme.typography.size.sm,
    fontFamily: theme.typography.family.medium,
    color: theme.colors.primary[500],
  },
  loadingContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: theme.spacing[6],
    gap: theme.spacing[2],
  },
  loadingText: {
    fontSize: theme.typography.size.sm,
    color: theme.colors.text.secondary,
    fontFamily: theme.typography.family.regular,
  },
  errorContainer: {
    alignItems: "center",
    paddingVertical: theme.spacing[4],
  },
  errorText: {
    fontSize: theme.typography.size.sm,
    color: theme.colors.danger[500],
    fontFamily: theme.typography.family.regular,
  },
  content: {
    gap: theme.spacing[3],
  },
  bannerPressable: {
    paddingVertical: theme.spacing[1],
  },
  reviewsList: {
    gap: theme.spacing[3],
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: theme.colors.border.light,
    marginVertical: theme.spacing[1],
  },
  footerButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: theme.spacing[2],
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: theme.colors.border.light,
    marginTop: theme.spacing[1],
    gap: theme.spacing[1],
  },
  footerButtonText: {
    fontSize: theme.typography.size.sm,
    fontFamily: theme.typography.family.medium,
    color: theme.colors.primary[500],
  },
});