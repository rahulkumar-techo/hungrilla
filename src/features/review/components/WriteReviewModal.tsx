import { theme } from "@/themes";
import Ionicons from "@react-native-vector-icons/ionicons";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSubmitReview } from "../hooks/useReview.hook";
import type { ReviewType } from "../review-types";

export interface WriteReviewModalProps {
  visible: boolean;
  onClose: () => void;
  restaurantId: string;
  orderId?: string;
  restaurantName?: string;
}

const RATING_DESCRIPTIONS: Record<number, { label: string; emoji: string }> = {
  0: { label: "Tap a star to rate", emoji: "⭐" },
  1: { label: "Terrible", emoji: "😠" },
  2: { label: "Bad", emoji: "🙁" },
  3: { label: "Average", emoji: "😐" },
  4: { label: "Good", emoji: "😊" },
  5: { label: "Delicious / Excellent!", emoji: "😍" },
};

export const WriteReviewModal = ({
  visible,
  onClose,
  restaurantId,
  orderId,
  restaurantName = "Restaurant",
}: WriteReviewModalProps) => {
  const [rating, setRating] = useState(0);
  const [foodRating, setFoodRating] = useState(0);
  const [deliveryRating, setDeliveryRating] = useState(0);
  const [reviewType, setReviewType] = useState<ReviewType>("restaurant");
  const [reviewText, setReviewText] = useState("");

  const submitMutation = useSubmitReview();

  // Reset local state whenever modal is opened
  useEffect(() => {
    if (visible) {
      setRating(0);
      setFoodRating(0);
      setDeliveryRating(0);
      setReviewType("restaurant");
      setReviewText("");
    }
  }, [visible]);

  const handleSubmit = async () => {
    if (!orderId) {
      Alert.alert(
        "Order Required",
        "You can only review restaurants you have placed a delivered order from."
      );
      return;
    }

    if (rating < 1 || rating > 5) {
      Alert.alert(
        "Rating Required",
        "Please tap a star (1 to 5) to rate your overall experience."
      );
      return;
    }

    try {
      await submitMutation.mutateAsync({
        orderId,
        ...(restaurantId ? { restaurantId } : {}),
        rating,
        foodRating: foodRating > 0 ? foodRating : undefined,
        deliveryRating: deliveryRating > 0 ? deliveryRating : undefined,
        reviewType,
        reviewText: reviewText.trim() || undefined,
        images: [],
      });

      Alert.alert(
        "Thank You! 🎉",
        "Your review has been submitted successfully."
      );
      setReviewText("");
      onClose();
    } catch (error: any) {
      Alert.alert(
        "Submission Error",
        error?.response?.data?.message ||
          error?.message ||
          "Failed to submit review. Please try again."
      );
    }
  };

  const renderInteractiveStars = (
    label: string,
    currentValue: number,
    onChange: (val: number) => void,
    isPrimary: boolean = false
  ) => {
    const desc = RATING_DESCRIPTIONS[currentValue] || RATING_DESCRIPTIONS[0];

    return (
      <View style={[styles.ratingRow, isPrimary && styles.primaryRatingRow]}>
        <View style={styles.ratingHeaderRow}>
          <Text style={[styles.ratingLabel, isPrimary && styles.primaryRatingLabel]}>
            {label}
          </Text>
          {isPrimary && (
            <View style={styles.scorePill}>
              <Text style={styles.scorePillEmoji}>{desc.emoji}</Text>
              <Text style={styles.scorePillText}>{desc.label}</Text>
            </View>
          )}
        </View>

        <View style={styles.starsContainer}>
          {[1, 2, 3, 4, 5].map((star) => {
            const isSelected = star <= currentValue;
            return (
              <Pressable
                key={star}
                hitSlop={8}
                onPress={() => onChange(star)}
                style={({ pressed }) => [
                  styles.starBtn,
                  isPrimary && styles.primaryStarBtn,
                  pressed && { transform: [{ scale: 0.92 }] },
                ]}
                accessibilityLabel={`${star} stars`}
                accessibilityRole="button"
              >
                <Ionicons
                  name={isSelected ? "star" : "star-outline"}
                  size={isPrimary ? 34 : 26}
                  color={
                    isSelected
                      ? theme.colors.warning[500]
                      : theme.colors.border.medium
                  }
                />
              </Pressable>
            );
          })}
        </View>
      </View>
    );
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <Pressable style={styles.overlayPressable} onPress={onClose} />
        <View style={styles.container}>
          {/* Header */}
          <View style={styles.header}>
            <View>
              <Text style={styles.title}>Write a Review</Text>
              <Text style={styles.subtitle}>{restaurantName}</Text>
            </View>
            <Pressable onPress={onClose} style={styles.closeBtn}>
              <Ionicons
                name="close"
                size={22}
                color={theme.colors.text.secondary}
              />
            </Pressable>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
          >
            {/* Review Type Tabs */}
            <Text style={styles.sectionTitle}>What are you reviewing?</Text>
            <View style={styles.typeTabsRow}>
              {(["restaurant", "food", "delivery"] as ReviewType[]).map((type) => (
                <Pressable
                  key={type}
                  onPress={() => setReviewType(type)}
                  style={[
                    styles.typeTab,
                    reviewType === type && styles.typeTabActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.typeTabText,
                      reviewType === type && styles.typeTabTextActive,
                    ]}
                  >
                    {type.charAt(0).toUpperCase() + type.slice(1)}
                  </Text>
                </Pressable>
              ))}
            </View>

            {/* Ratings */}
            <Text style={styles.sectionTitle}>Your Ratings</Text>
            <View style={styles.ratingsCard}>
              {renderInteractiveStars(
                "Overall Experience *",
                rating,
                setRating,
                true
              )}
              <View style={styles.ratingDivider} />
              {renderInteractiveStars(
                "Food Quality (Optional)",
                foodRating,
                setFoodRating,
                false
              )}
              {renderInteractiveStars(
                "Delivery Service (Optional)",
                deliveryRating,
                setDeliveryRating,
                false
              )}
            </View>

            {/* Feedback Text Input */}
            <Text style={styles.sectionTitle}>Write your feedback</Text>
            <TextInput
              style={styles.textInput}
              multiline
              numberOfLines={4}
              placeholder="Tell others what you enjoyed or how the food was..."
              placeholderTextColor={theme.colors.text.tertiary}
              value={reviewText}
              onChangeText={setReviewText}
              textAlignVertical="top"
            />
          </ScrollView>

          {/* Submit Action Button */}
          <View style={styles.footer}>
            <Pressable
              onPress={handleSubmit}
              disabled={submitMutation.isPending || rating === 0}
              style={[
                styles.submitBtn,
                (submitMutation.isPending || rating === 0) &&
                  styles.submitBtnDisabled,
              ]}
            >
              {submitMutation.isPending ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Text style={styles.submitBtnText}>
                  {rating === 0 ? "Select Rating to Submit" : "Submit Review"}
                </Text>
              )}
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default WriteReviewModal;

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  overlayPressable: {
    flex: 1,
  },
  container: {
    backgroundColor: theme.colors.surface.primary,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: theme.spacing[4],
    paddingTop: theme.spacing[4],
    paddingBottom: theme.spacing[6],
    maxHeight: "85%",
    ...theme.shadow.lg,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: theme.spacing[3],
    paddingBottom: theme.spacing[2],
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: theme.colors.border.light,
  },
  title: {
    fontFamily: theme.typography.family.bold,
    fontSize: theme.typography.size.lg,
    color: theme.colors.text.primary,
  },
  subtitle: {
    fontFamily: theme.typography.family.medium,
    fontSize: theme.typography.size.xs,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  closeBtn: {
    padding: theme.spacing[1],
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.surface.secondary,
  },
  scrollContent: {
    gap: theme.spacing[3],
    paddingBottom: theme.spacing[4],
  },
  sectionTitle: {
    fontFamily: theme.typography.family.bold,
    fontSize: theme.typography.size.sm,
    color: theme.colors.text.primary,
    marginTop: 4,
  },
  typeTabsRow: {
    flexDirection: "row",
    gap: theme.spacing[2],
  },
  typeTab: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.surface.secondary,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: theme.colors.border.light,
  },
  typeTabActive: {
    backgroundColor: theme.colors.primary[50],
    borderColor: theme.colors.primary[500],
  },
  typeTabText: {
    fontFamily: theme.typography.family.medium,
    fontSize: theme.typography.size.sm,
    color: theme.colors.text.secondary,
  },
  typeTabTextActive: {
    fontFamily: theme.typography.family.bold,
    color: theme.colors.primary[500],
  },
  ratingsCard: {
    backgroundColor: theme.colors.surface.secondary,
    borderRadius: theme.radius.lg,
    padding: theme.spacing[3],
    gap: theme.spacing[3],
  },
  ratingRow: {
    gap: theme.spacing[1],
  },
  primaryRatingRow: {
    backgroundColor: theme.colors.surface.primary,
    padding: theme.spacing[3],
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border.light,
    gap: theme.spacing[2],
  },
  ratingHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  ratingLabel: {
    fontFamily: theme.typography.family.medium,
    fontSize: theme.typography.size.sm,
    color: theme.colors.text.secondary,
  },
  primaryRatingLabel: {
    fontFamily: theme.typography.family.semiBold,
    fontSize: theme.typography.size.base,
    color: theme.colors.text.primary,
  },
  scorePill: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: theme.colors.warning[50],
    paddingHorizontal: theme.spacing[2],
    paddingVertical: 3,
    borderRadius: theme.radius.full,
    gap: 4,
  },
  scorePillEmoji: {
    fontSize: 13,
  },
  scorePillText: {
    fontFamily: theme.typography.family.bold,
    fontSize: theme.typography.size.xs,
    color: theme.colors.warning[500],
  },
  starsContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 2,
  },
  starBtn: {
    padding: 2,
  },
  primaryStarBtn: {
    padding: 4,
  },
  ratingDivider: {
    height: 1,
    backgroundColor: theme.colors.border.light,
  },
  textInput: {
    backgroundColor: theme.colors.surface.secondary,
    borderRadius: theme.radius.md,
    padding: theme.spacing[3],
    fontFamily: theme.typography.family.regular,
    fontSize: theme.typography.size.sm,
    color: theme.colors.text.primary,
    minHeight: 90,
    borderWidth: 1,
    borderColor: theme.colors.border.light,
  },
  footer: {
    paddingTop: theme.spacing[2],
  },
  submitBtn: {
    height: theme.button.height.md,
    backgroundColor: theme.colors.primary[500],
    borderRadius: theme.button.radius,
    alignItems: "center",
    justifyContent: "center",
  },
  submitBtnDisabled: {
    opacity: 0.7,
  },
  submitBtnText: {
    fontFamily: theme.typography.family.bold,
    fontSize: theme.typography.size.base,
    color: "#FFFFFF",
  },
});
