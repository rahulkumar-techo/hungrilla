import Ionicons from "@react-native-vector-icons/ionicons";
import { Image } from "expo-image";
import { memo, useState } from "react";
import { ActivityIndicator, Alert, Pressable, StyleSheet, Text, View } from "react-native";

import Avatar from "@/components/ui/Avatar";
import { theme } from "@/themes";
import { useReportAbuse } from "../hooks/useReview.hook";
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
 * Displays a single customer review with user info, rating, tags, comment, images, admin reply,
 * and Report Abuse action for community safety.
 */
export const ReviewItem = memo(({ review }: ReviewItemProps) => {
  const [isReportedLocally, setIsReportedLocally] = useState(Boolean(review.isReported));
  const reportMutation = useReportAbuse();

  const isReported = isReportedLocally || Boolean(review.isReported);

  const handleReport = () => {
    if (isReported) {
      Alert.alert("Already Reported", "You have already reported this review. Our moderation team is reviewing it.");
      return;
    }

    Alert.alert(
      "Report Review",
      "Why are you reporting this review?",
      [
        {
          text: "Inappropriate / Offensive",
          onPress: () => submitReport("Inappropriate / Offensive Content"),
        },
        {
          text: "Spam / Fake Review",
          onPress: () => submitReport("Spam / Fake Review"),
        },
        {
          text: "Harassment / Abusive",
          onPress: () => submitReport("Harassment or Abusive Behavior"),
        },
        {
          text: "Cancel",
          style: "cancel",
        },
      ],
      { cancelable: true }
    );
  };

  const submitReport = async (reason: string) => {
    try {
      await reportMutation.mutateAsync({
        reviewId: review.id,
        payload: { reportReason: reason },
      });
      setIsReportedLocally(true);
      Alert.alert(
        "Report Submitted",
        "Thank you. This review has been reported and will be reviewed by our team."
      );
    } catch (err: any) {
      Alert.alert(
        "Report Failed",
        err?.response?.data?.message || err?.message || "Failed to submit report. Please try again."
      );
    }
  };

  return (
    <View style={styles.reviewItem}>
      {/* Header: User Avatar, Name, Date, Rating Badge & Report Action */}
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

        <View style={styles.headerRight}>
          {/* Rating Pill */}
          <View style={styles.ratingBadge}>
            <Ionicons name="star" size={13} color={theme.colors.surface.primary} />
            <Text style={styles.ratingBadgeText}>
              {(review.rating ?? 5).toFixed(1)}
            </Text>
          </View>

          {/* Report Abuse Button / Reported Badge */}
          {isReported ? (
            <View style={styles.reportedBadge}>
              <Ionicons name="flag" size={12} color={theme.colors.warning[500]} />
              <Text style={styles.reportedBadgeText}>Reported</Text>
            </View>
          ) : (
            <Pressable
              hitSlop={8}
              onPress={handleReport}
              disabled={reportMutation.isPending}
              style={({ pressed }) => [
                styles.reportBtn,
                pressed && { opacity: 0.6 },
              ]}
              accessibilityLabel="Report review"
              accessibilityRole="button"
            >
              {reportMutation.isPending ? (
                <ActivityIndicator size="small" color={theme.colors.text.tertiary} />
              ) : (
                <Ionicons
                  name="flag-outline"
                  size={16}
                  color={theme.colors.text.tertiary}
                />
              )}
            </Pressable>
          )}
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
  headerRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing[2],
  },
  reportBtn: {
    padding: theme.spacing[1],
    borderRadius: theme.radius.full,
  },
  reportedBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: theme.colors.warning[50],
    borderWidth: 1,
    borderColor: theme.colors.warning[100],
    paddingHorizontal: theme.spacing[2],
    paddingVertical: 2,
    borderRadius: theme.radius.xs,
    gap: 3,
  },
  reportedBadgeText: {
    fontSize: theme.typography.size.xs,
    fontFamily: theme.typography.family.medium,
    color: theme.colors.warning[500],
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
