import React, { memo } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";

import { theme } from "@/themes";

export interface ReviewEmptyStateProps {
  onWriteReview?: () => void;
}

/**
 * ReviewEmptyState Component
 * Friendly empty placeholder rendered when a restaurant has zero customer reviews.
 */
export const ReviewEmptyState = memo(({ onWriteReview }: ReviewEmptyStateProps) => {
  return (
    <View style={styles.emptyContainer}>
      <Ionicons
        name="chatbubble-outline"
        size={32}
        color={theme.colors.text.tertiary}
      />
      <Text style={styles.emptyTitle}>No Reviews Yet</Text>
      <Text style={styles.emptySubtitle}>
        Be the first customer to share your dining experience!
      </Text>
      {onWriteReview && (
        <Pressable style={styles.writeButton} onPress={onWriteReview}>
          <Ionicons
            name="create-outline"
            size={16}
            color={theme.colors.surface.primary}
          />
          <Text style={styles.writeButtonText}>Write a Review</Text>
        </Pressable>
      )}
    </View>
  );
});

ReviewEmptyState.displayName = "ReviewEmptyState";

export default ReviewEmptyState;

const styles = StyleSheet.create({
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: theme.spacing[6],
    paddingHorizontal: theme.spacing[4],
  },
  emptyTitle: {
    fontSize: theme.typography.size.base,
    fontFamily: theme.typography.family.semiBold,
    color: theme.colors.text.primary,
    marginTop: theme.spacing[2],
  },
  emptySubtitle: {
    fontSize: theme.typography.size.xs,
    fontFamily: theme.typography.family.regular,
    color: theme.colors.text.tertiary,
    textAlign: "center",
    marginTop: 4,
    marginBottom: theme.spacing[3],
  },
  writeButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: theme.colors.primary[500],
    paddingHorizontal: theme.spacing[4],
    paddingVertical: theme.spacing[2],
    borderRadius: theme.radius.full,
    gap: theme.spacing[1],
  },
  writeButtonText: {
    fontSize: theme.typography.size.sm,
    fontFamily: theme.typography.family.semiBold,
    color: theme.colors.surface.primary,
  },
});
