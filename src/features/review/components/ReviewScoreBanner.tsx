import React, { memo } from "react";
import { StyleSheet, Text, View } from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";

import { theme } from "@/themes";
import type { Review } from "../review-types";

export interface ReviewScoreBannerProps {
  avgRating: string;
  totalReviews: number;
  reviews?: Review[];
}

/** Helper to format review count (e.g. 2300 -> 2.3K) */
const formatCount = (count: number): string => {
  if (count >= 1000) {
    return `${(count / 1000).toFixed(1)}K reviews`;
  }
  return `${count} ${count === 1 ? "review" : "reviews"}`;
};

/**
 * ReviewScoreBanner Component
 * Replicates the 3-column rating overview:
 * 1. Score & total count (Left)
 * 2. 5-to-1 star distribution progress bars (Center)
 * 3. Recommendation badge box (Right)
 */
export const ReviewScoreBanner = memo(
  ({ avgRating, totalReviews, reviews = [] }: ReviewScoreBannerProps) => {
    // Calculate star count distribution
    const counts: Record<number, number> = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    let positiveCount = 0;

    reviews.forEach((r) => {
      const star = Math.min(5, Math.max(1, Math.round(r.rating || 5)));
      counts[star] = (counts[star] || 0) + 1;
      if ((r.rating || 0) >= 4) {
        positiveCount += 1;
      }
    });

    // Calculate recommendation percentage (ratings >= 4)
    const recommendPercent =
      totalReviews > 0
        ? Math.round((positiveCount / totalReviews) * 100)
        : 0;

    return (
      <View style={styles.container}>
        {/* Left Column: Star + Score + Total Reviews */}
        <View style={styles.leftColumn}>
          <View style={styles.ratingRow}>
            <Ionicons name="star" size={26} color={theme.colors.warning[500]} />
            <Text style={styles.scoreText}>{avgRating || "0.0"}</Text>
          </View>
          <Text style={styles.reviewsCountText}>
            {formatCount(totalReviews)}
          </Text>
        </View>

        {/* Center Column: 5 to 1 Star Progress Bars */}
        <View style={styles.centerColumn}>
          {[5, 4, 3, 2, 1].map((star) => {
            const count = counts[star] || 0;
            const percentage =
              totalReviews > 0 ? (count / totalReviews) * 100 : 0;

            return (
              <View key={star} style={styles.barRow}>
                <Text style={styles.starNumber}>{star}</Text>
                <Ionicons
                  name="star"
                  size={10}
                  color={theme.colors.success[600]}
                  style={styles.starIcon}
                />
                <View style={styles.track}>
                  <View
                    style={[
                      styles.fill,
                      {
                        width: `${Math.max(percentage, count > 0 ? 8 : 0)}%`,
                      },
                    ]}
                  />
                </View>
              </View>
            );
          })}
        </View>

        {/* Right Column: Recommendation Box */}
        <View style={styles.rightColumn}>
          <View style={styles.recommendBox}>
            <View style={styles.percentBadge}>
              <Text style={styles.percentText}>{recommendPercent}%</Text>
              <Ionicons
                name="thumbs-up"
                size={11}
                color={theme.colors.success[600]}
              />
            </View>
            <Text style={styles.recommendLabel}>users</Text>
            <Text style={styles.recommendLabel}>recommend</Text>
          </View>
        </View>
      </View>
    );
  }
);

ReviewScoreBanner.displayName = "ReviewScoreBanner";

export default ReviewScoreBanner;

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: theme.spacing[2],
    backgroundColor: "transparent",
  },
  leftColumn: {
    alignItems: "flex-start",
    justifyContent: "center",
    minWidth: 80,
  },
  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  scoreText: {
    fontSize: 28,
    fontFamily: theme.typography.family.bold,
    color: theme.colors.text.primary,
    lineHeight: 34,
  },
  reviewsCountText: {
    fontSize: theme.typography.size.xs,
    fontFamily: theme.typography.family.medium,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  centerColumn: {
    flex: 1,
    marginHorizontal: theme.spacing[3],
    gap: 3,
  },
  barRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  starNumber: {
    fontSize: 11,
    fontFamily: theme.typography.family.medium,
    color: theme.colors.text.primary,
    width: 8,
    textAlign: "center",
  },
  starIcon: {
    marginLeft: 2,
    marginRight: 6,
  },
  track: {
    flex: 1,
    height: 5,
    backgroundColor: theme.colors.border.light,
    borderRadius: theme.radius.full,
    overflow: "hidden",
  },
  fill: {
    height: "100%",
    backgroundColor: theme.colors.success[600],
    borderRadius: theme.radius.full,
  },
  rightColumn: {
    alignItems: "center",
    justifyContent: "center",
  },
  recommendBox: {
    borderWidth: 1,
    borderColor: theme.colors.border.light,
    borderRadius: theme.radius.md,
    paddingVertical: theme.spacing[2],
    paddingHorizontal: theme.spacing[3],
    alignItems: "center",
    justifyContent: "center",
    minWidth: 85,
    backgroundColor: theme.colors.surface.primary,
  },
  percentBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: theme.colors.success[50],
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: theme.radius.full,
    gap: 3,
    marginBottom: 4,
  },
  percentText: {
    fontSize: 11,
    fontFamily: theme.typography.family.bold,
    color: theme.colors.success[600],
  },
  recommendLabel: {
    fontSize: 10,
    fontFamily: theme.typography.family.medium,
    color: theme.colors.text.tertiary,
    lineHeight: 13,
    textAlign: "center",
  },
});
