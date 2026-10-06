import { useSocket } from "@/hooks/useSocket";
import { theme } from "@/themes";
import { onOrderUpdated, OrderUpdatedEnvelope } from "@/utils/socketEvents";
import Ionicons from "@react-native-vector-icons/ionicons";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Keyboard,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from "react-native";
import { useSubmitReview } from "../hooks/useReview.hook";
import type { ReviewType } from "../review-types";
import { useReviewModalStore } from "../store/reviewModal.store";

/**
 * GlobalDeliveryReviewModal
 *
 * Renders in the root `_layout.tsx` to handle post-delivery review & rating flow:
 * 1. Automatically listens to live Socket.IO `order:updated` events across the entire app.
 * 2. When an order status transitions to DELIVERED / COMPLETED, it automatically pops up
 *    the Review & Rating modal card.
 * 3. Allows the user to rate overall experience, food quality, delivery service,
 *    and leave written feedback before submitting to `POST /api/reviews`.
 */
export const GlobalDeliveryReviewModal: React.FC = () => {
  const { socket } = useSocket();
  const { height: windowHeight } = useWindowDimensions();
  const isOpen = useReviewModalStore((s) => s.isOpen);
  const orderData = useReviewModalStore((s) => s.orderData);
  const closeReviewModal = useReviewModalStore((s) => s.closeReviewModal);
  const openReviewModal = useReviewModalStore((s) => s.openReviewModal);
  const hasBeenPrompted = useReviewModalStore((s) => s.hasBeenPrompted);

  // Form State
  const [rating, setRating] = useState<number>(5);
  const [foodRating, setFoodRating] = useState<number>(5);
  const [deliveryRating, setDeliveryRating] = useState<number>(5);
  const [reviewType, setReviewType] = useState<ReviewType>("restaurant");
  const [reviewText, setReviewText] = useState<string>("");
  const [isInputFocused, setIsInputFocused] = useState<boolean>(false);
  const [keyboardHeight, setKeyboardHeight] = useState<number>(0);
  const scrollViewRef = useRef<ScrollView>(null);

  const submitMutation = useSubmitReview();

  // ---------------------------------------------------------------------------
  // 1. Listen for Real-Time Order Delivered Socket Events Globally
  // ---------------------------------------------------------------------------
  const handleOrderUpdated = useCallback(
    (envelope: OrderUpdatedEnvelope) => {
      const order = envelope?.order;
      if (!order || !order.id) return;

      const status = (order.orderStatus || "").toLowerCase().trim();
      const isDeliveredStatus =
        status === "delivered" || status === "completed" || status === "done";

      if (isDeliveredStatus && !hasBeenPrompted(order.id)) {
        openReviewModal({
          orderId: order.id,
          restaurantId: order.restaurantId || (order as any)?.restaurant_id || "",
          restaurantName: (order as any).restaurantName || "Restaurant",
          orderStatus: order.orderStatus,
        });
      }
    },
    [hasBeenPrompted, openReviewModal]
  );

  useEffect(() => {
    if (!socket) return;
    const unsub = onOrderUpdated(socket, handleOrderUpdated);
    return () => {
      unsub();
    };
  }, [socket, handleOrderUpdated]);

  useEffect(() => {
    if (!isOpen) {
      setKeyboardHeight(0);
      return;
    }

    const showEvent =
      Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow";
    const hideEvent =
      Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide";

    const showSub = Keyboard.addListener(showEvent, (e) => {
      setKeyboardHeight(e.endCoordinates.height);
      setTimeout(() => {
        scrollViewRef.current?.scrollToEnd({ animated: true });
      }, 50);
    });

    const hideSub = Keyboard.addListener(hideEvent, () => {
      setKeyboardHeight(0);
    });

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, [isOpen]);

const RATING_DESCRIPTIONS: Record<number, { label: string; emoji: string }> = {
  0: { label: "Tap to rate", emoji: "⭐" },
  1: { label: "Terrible", emoji: "😠" },
  2: { label: "Bad", emoji: "🙁" },
  3: { label: "Average", emoji: "😐" },
  4: { label: "Good", emoji: "😊" },
  5: { label: "Delicious / Excellent!", emoji: "😍" },
};

  const handleClose = () => {
    Keyboard.dismiss();
    setKeyboardHeight(0);
    setRating(0);
    setFoodRating(0);
    setDeliveryRating(0);
    setReviewType("restaurant");
    setReviewText("");
    setIsInputFocused(false);
    closeReviewModal();
  };

  const handleOverlayPress = () => {
    if (keyboardHeight > 0) {
      Keyboard.dismiss();
    } else {
      handleClose();
    }
  };

  const handleSubmit = async () => {
    const restaurantId = orderData?.restaurantId || undefined;
    const orderId = orderData?.orderId || "";

    if (!orderId) {
      Alert.alert("Order Error", "Could not identify order for review.");
      return;
    }

    if (rating < 1 || rating > 5) {
      Alert.alert(
        "Rating Required",
        "Please select a rating (1 to 5 stars) for your overall experience."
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
        "Your review has been submitted successfully. We appreciate your feedback!"
      );
      handleClose();
    } catch (error: any) {
      Alert.alert(
        "Submission Error",
        error?.response?.data?.message ||
          error?.message ||
          "Failed to submit review. Please try again."
      );
    }
  };

  if (!isOpen || !orderData) {
    return null;
  }

  const renderStarSelector = (
    label: string,
    currentValue: number,
    onChange: (val: number) => void,
    isPrimary: boolean = false
  ) => {
    const desc = RATING_DESCRIPTIONS[currentValue] || RATING_DESCRIPTIONS[0];

    return (
      <View style={[styles.ratingRow, isPrimary && styles.primaryRatingRow]}>
        <View style={styles.ratingHeaderRow}>
          <Text
            style={[styles.ratingLabel, isPrimary && styles.primaryRatingLabel]}
          >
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

  if (!isOpen || !orderData) return null;

  return (
    <Modal
      visible={isOpen}
      transparent
      animationType="slide"
      statusBarTranslucent
      onRequestClose={handleClose}
    >
      <View style={[styles.backdrop, { paddingBottom: keyboardHeight }]}>
        <Pressable style={styles.overlayPressable} onPress={handleOverlayPress} />
        <View
          style={[
            styles.container,
            {
              maxHeight:
                keyboardHeight > 0
                  ? Math.max(windowHeight - keyboardHeight - 40, 280)
                  : "88%",
            },
          ]}
        >
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerTitleWrap}>
              <View style={styles.deliveredBadge}>
                <Ionicons name="checkmark-circle" size={24} color="#10B981" />
                <Text style={styles.badgeText}>Order Delivered 🎉</Text>
              </View>
              <Text style={styles.subtitle}>
                How was your experience with{" "}
                <Text style={styles.restaurantNameHighlight}>
                  {orderData.restaurantName || "Restaurant"}
                </Text>
                ?
              </Text>
            </View>
            <Pressable onPress={handleClose} style={styles.closeBtn}>
              <Ionicons
                name="close"
                size={22}
                color={theme.colors.text.secondary}
              />
            </Pressable>
          </View>

          <ScrollView
            ref={scrollViewRef}
            style={styles.scroll}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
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
            <Text style={styles.sectionTitle}>Rate Your Experience</Text>
            <View style={styles.ratingsCard}>
              {renderStarSelector("Overall Experience *", rating, setRating, true)}
              <View style={styles.ratingDivider} />
              {renderStarSelector("Food Quality (Optional)", foodRating, setFoodRating, false)}
              {renderStarSelector("Delivery Service (Optional)", deliveryRating, setDeliveryRating, false)}
            </View>

            {/* Feedback Text Input */}
            <View style={styles.inputSection}>
              <View style={styles.inputHeaderRow}>
                <Text style={styles.sectionTitle}>Write your feedback (optional)</Text>
                <View style={styles.inputHeaderRight}>
                  {keyboardHeight > 0 && (
                    <Pressable
                      onPress={() => Keyboard.dismiss()}
                      hitSlop={8}
                      style={styles.doneBtn}
                    >
                      <Text style={styles.doneBtnText}>Done</Text>
                    </Pressable>
                  )}
                  <Text style={styles.charCountText}>{reviewText.length}/500</Text>
                </View>
              </View>
              <TextInput
                style={[
                  styles.textInput,
                  isInputFocused && styles.textInputFocused,
                ]}
                multiline
                numberOfLines={4}
                maxLength={500}
                placeholder="Tell others what you enjoyed or how the food was..."
                placeholderTextColor={theme.colors.text.tertiary}
                value={reviewText}
                onChangeText={setReviewText}
                onFocus={() => {
                  setIsInputFocused(true);
                  setTimeout(() => {
                    scrollViewRef.current?.scrollToEnd({ animated: true });
                  }, 100);
                }}
                onBlur={() => setIsInputFocused(false)}
                textAlignVertical="top"
              />
            </View>
          </ScrollView>

          {/* Action Buttons */}
          <View style={styles.footer}>
            <View style={styles.actionButtonsRow}>
              <Pressable
                onPress={handleClose}
                style={styles.skipBtn}
              >
                <Text style={styles.skipBtnText}>Maybe Later</Text>
              </Pressable>

              <Pressable
                onPress={handleSubmit}
                disabled={submitMutation.isPending}
                style={[
                  styles.submitBtn,
                  submitMutation.isPending && styles.submitBtnDisabled,
                ]}
              >
                {submitMutation.isPending ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Text style={styles.submitBtnText}>Submit Review</Text>
                )}
              </Pressable>
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default GlobalDeliveryReviewModal;

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.55)",
    justifyContent: "flex-end",
  },
  overlayPressable: {
    ...StyleSheet.absoluteFill,
  },
  container: {
    backgroundColor: theme.colors.surface.primary,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: theme.spacing[4],
    paddingTop: theme.spacing[4],
    paddingBottom: Platform.OS === "ios" ? theme.spacing[6] : theme.spacing[5],
    flexShrink: 1,
    ...theme.shadow.lg,
  },
  header: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    marginBottom: theme.spacing[3],
    paddingBottom: theme.spacing[2],
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: theme.colors.border.light,
  },
  headerTitleWrap: {
    flex: 1,
    paddingRight: theme.spacing[2],
  },
  deliveredBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 4,
  },
  badgeText: {
    fontFamily: theme.typography.family.bold,
    fontSize: theme.typography.size.lg,
    color: theme.colors.text.primary,
  },
  subtitle: {
    fontFamily: theme.typography.family.regular,
    fontSize: theme.typography.size.sm,
    color: theme.colors.text.secondary,
    lineHeight: 20,
  },
  restaurantNameHighlight: {
    fontFamily: theme.typography.family.bold,
    color: theme.colors.primary[600],
  },
  closeBtn: {
    padding: theme.spacing[1],
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.surface.secondary,
  },
  scroll: {
    flexShrink: 1,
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
  inputSection: {
    gap: 6,
  },
  inputHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  inputHeaderRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  doneBtn: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: theme.radius.sm,
    backgroundColor: theme.colors.primary[50],
  },
  doneBtnText: {
    fontFamily: theme.typography.family.bold,
    fontSize: theme.typography.size.xs,
    color: theme.colors.primary[500],
  },
  charCountText: {
    fontFamily: theme.typography.family.regular,
    fontSize: theme.typography.size.xs,
    color: theme.colors.text.tertiary,
  },
  textInput: {
    backgroundColor: theme.colors.surface.secondary,
    borderRadius: theme.radius.md,
    padding: theme.spacing[3],
    fontFamily: theme.typography.family.regular,
    fontSize: theme.typography.size.sm,
    color: theme.colors.text.primary,
    minHeight: 100,
    maxHeight: 140,
    borderWidth: 1.5,
    borderColor: theme.colors.border.light,
  },
  textInputFocused: {
    borderColor: theme.colors.primary[500],
    backgroundColor: theme.colors.surface.primary,
  },
  footer: {
    paddingTop: theme.spacing[2],
  },
  actionButtonsRow: {
    flexDirection: "row",
    gap: theme.spacing[3],
  },
  skipBtn: {
    flex: 1,
    height: theme.button.height.md,
    backgroundColor: theme.colors.surface.secondary,
    borderRadius: theme.button.radius,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: theme.colors.border.light,
  },
  skipBtnText: {
    fontFamily: theme.typography.family.medium,
    fontSize: theme.typography.size.base,
    color: theme.colors.text.secondary,
  },
  submitBtn: {
    flex: 2,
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
