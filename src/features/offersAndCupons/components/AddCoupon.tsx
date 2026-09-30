// src/features/offersAndCupons/components/AddCoupon.tsx
import Ionicons from "@react-native-vector-icons/ionicons";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Animated,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { theme } from "@/themes";
import { useCoupons } from "../hooks/useCoupon";
import type { Coupon } from "../api/coupon-types";

export type AddCouponCardProps = {
  /**
   * Currently active coupon code from parent state/store
   */
  appliedCode?: string | null;
  /**
   * Currently applied discount amount in rupees
   */
  appliedDiscount?: number;
  /**
   * Current cart items subtotal for available coupons calculation
   */
  subtotal?: number;
  /**
   * Restaurant ID for restaurant-specific coupons
   */
  restaurantId?: string;
  /**
   * Validate / apply a coupon code. Return the discount amount (> 0) on
   * success, or return 0 to indicate an invalid code.
   */
  onApply?: (code: string) => Promise<number> | number;
  /**
   * Callback when customer removes the applied coupon
   */
  onRemove?: () => void;
  /**
   * Parent loading indicator for coupon validation API
   */
  isLoading?: boolean;
};

export default function AddCouponCard({
  appliedCode,
  appliedDiscount = 0,
  subtotal,
  restaurantId,
  onApply,
  onRemove,
  isLoading = false,
}: AddCouponCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [applyingCode, setApplyingCode] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [localApplied, setLocalApplied] = useState<{
    code: string;
    discount: number;
  } | null>(null);

  const [rotation] = useState(new Animated.Value(0));

  // Query live available coupons from backend
  const { data: couponsData, isLoading: isLoadingCoupons } = useCoupons({
    restaurantId,
    subtotal,
  });

  const availableCoupons: Coupon[] =
    couponsData?.coupons ?? couponsData?.Coupons ?? [];

  const activeApplied =
    appliedCode !== undefined
      ? appliedCode && appliedDiscount > 0
        ? { code: appliedCode, discount: appliedDiscount }
        : null
      : localApplied;

  const toggleExpanded = (next: boolean) => {
    setExpanded(next);
    Animated.timing(rotation, {
      toValue: next ? 1 : 0,
      duration: 200,
      useNativeDriver: true,
    }).start();
  };

  const handleHeaderPress = () => {
    if (activeApplied) return;
    toggleExpanded(!expanded);
    setError(null);
  };

  // Direct Apply 1-tap handler for listed coupons
  const handleDirectApply = async (couponCodeToApply: string) => {
    setError(null);
    setApplyingCode(couponCodeToApply);
    try {
      const discountAmount = onApply ? await onApply(couponCodeToApply) : 0;
      if (!discountAmount || discountAmount <= 0) {
        setError("This coupon code is invalid or does not meet minimum order requirements.");
        return;
      }
      setLocalApplied({ code: couponCodeToApply, discount: discountAmount });
      setCode("");
      toggleExpanded(false);
    } catch (err: any) {
      setError(err?.message || "Unable to validate coupon. Please try again.");
    } finally {
      setApplyingCode(null);
    }
  };

  // Manual input apply
  const handleApply = async () => {
    const trimmed = code.trim().toUpperCase();
    if (!trimmed) {
      setError("Please enter a valid coupon code");
      return;
    }

    setError(null);
    setLoading(true);
    try {
      const discountAmount = onApply ? await onApply(trimmed) : 0;
      if (!discountAmount || discountAmount <= 0) {
        setError("This coupon code is invalid or does not meet minimum order requirements.");
        return;
      }
      setLocalApplied({ code: trimmed, discount: discountAmount });
      setCode("");
      toggleExpanded(false);
    } catch (err: any) {
      setError(err?.message || "Unable to validate coupon. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = () => {
    setLocalApplied(null);
    setCode("");
    setError(null);
    onRemove?.();
  };

  const chevronRotate = rotation.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "180deg"],
  });

  const isBusy = loading || isLoading || Boolean(applyingCode);

  return (
    <View style={styles.couponCard}>
      {/* Header */}
      <Pressable style={styles.couponHeader} onPress={handleHeaderPress}>
        <View style={styles.couponLeft}>
          <View
            style={[
              styles.couponIcon,
              activeApplied && styles.couponIconSuccess,
            ]}
          >
            <Ionicons
              name={activeApplied ? "checkmark-circle" : "pricetag"}
              size={18}
              color={activeApplied ? "#16A34A" : theme.colors.primary[500]}
            />
          </View>
          <View>
            <Text style={styles.couponTitle}>
              {activeApplied ? activeApplied.code : "Apply Coupon"}
            </Text>
            <Text style={styles.couponSubtitle}>
              {activeApplied
                ? `You saved ₹${activeApplied.discount.toFixed(2)}`
                : availableCoupons.length > 0
                ? `${availableCoupons.length} coupon${availableCoupons.length > 1 ? "s" : ""} available · Tap to view & apply`
                : "Have a promo code? Add it here"}
            </Text>
          </View>
        </View>

        {activeApplied ? (
          <Pressable
            hitSlop={8}
            onPress={handleRemove}
            accessibilityRole="button"
            accessibilityLabel="Remove coupon"
          >
            <Text style={styles.removeText}>Remove</Text>
          </Pressable>
        ) : (
          <Animated.View style={{ transform: [{ rotate: chevronRotate }] }}>
            <Ionicons
              name="chevron-down"
              size={20}
              color={theme.colors.text.tertiary}
            />
          </Animated.View>
        )}
      </Pressable>

      {/* Expanded Content */}
      {expanded && !activeApplied && (
        <View style={styles.couponBody}>
          {/* Error Banner */}
          {error && (
            <View style={styles.errorRow}>
              <Ionicons name="alert-circle" size={15} color="#DC2626" />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}

          {/* Loading State for available coupons */}
          {isLoadingCoupons && (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="small" color={theme.colors.primary[500]} />
              <Text style={styles.loadingText}>Fetching available coupons...</Text>
            </View>
          )}

          {/* Available Coupons List (Direct Apply) */}
          {!isLoadingCoupons && availableCoupons.length > 0 && (
            <View style={styles.couponsList}>
              <Text style={styles.sectionHeader}>Available Coupons</Text>
              {availableCoupons.map((item) => {
                const isItemApplying = applyingCode === item.code;
                const isEligible = item.isEligible !== false;

                return (
                  <View key={item.id || item.code} style={styles.availableCouponItem}>
                    <View style={styles.availableCouponLeft}>
                      <View style={styles.badgeRow}>
                        <View style={styles.codeBadge}>
                          <Text style={styles.codeBadgeText}>{item.code}</Text>
                        </View>
                        {item.title ? (
                          <Text style={styles.couponOfferTitle}>{item.title}</Text>
                        ) : null}
                      </View>

                      {item.estimatedDiscount ? (
                        <Text style={styles.savingsText}>
                          Save ₹{item.estimatedDiscount} on this order
                        </Text>
                      ) : null}

                      {item.minOrderAmount ? (
                        <Text style={styles.minOrderText}>
                          Min. order amount: ₹{item.minOrderAmount}
                        </Text>
                      ) : null}

                      {!isEligible && item.unmetReason ? (
                        <Text style={styles.unmetText}>{item.unmetReason}</Text>
                      ) : null}
                    </View>

                    {/* Direct Apply Button */}
                    <Pressable
                      style={[
                        styles.directApplyButton,
                        (!isEligible || isBusy) && styles.directApplyButtonDisabled,
                      ]}
                      onPress={() => handleDirectApply(item.code)}
                      disabled={!isEligible || isBusy}
                      accessibilityRole="button"
                      accessibilityLabel={`Apply coupon ${item.code}`}
                    >
                      {isItemApplying ? (
                        <ActivityIndicator size="small" color={theme.colors.primary[500]} />
                      ) : (
                        <Text
                          style={[
                            styles.directApplyButtonText,
                            !isEligible && styles.directApplyButtonTextDisabled,
                          ]}
                        >
                          APPLY
                        </Text>
                      )}
                    </Pressable>
                  </View>
                );
              })}
            </View>
          )}

          {/* Optional Manual Input Toggle or Area */}
          <View style={styles.manualInputSection}>
            {!showCustomInput && availableCoupons.length > 0 ? (
              <Pressable
                style={styles.toggleInputButton}
                onPress={() => setShowCustomInput(true)}
              >
                <Ionicons name="add-circle-outline" size={16} color={theme.colors.primary[500]} />
                <Text style={styles.toggleInputText}>Have a different coupon code? (Optional)</Text>
              </Pressable>
            ) : (
              <View style={styles.inputContainer}>
                {availableCoupons.length > 0 && (
                  <View style={styles.manualHeaderRow}>
                    <Text style={styles.manualInputLabel}>Enter coupon code (Optional)</Text>
                    <Pressable onPress={() => setShowCustomInput(false)}>
                      <Text style={styles.hideText}>Hide</Text>
                    </Pressable>
                  </View>
                )}
                <View style={styles.inputRow}>
                  <TextInput
                    value={code}
                    onChangeText={(text) => {
                      setCode(text);
                      if (error) setError(null);
                    }}
                    placeholder="e.g. WELCOME50"
                    placeholderTextColor={theme.colors.text.tertiary}
                    autoCapitalize="characters"
                    autoCorrect={false}
                    style={[styles.input, error && styles.inputError]}
                    editable={!isBusy}
                    onSubmitEditing={handleApply}
                    returnKeyType="done"
                  />
                  <Pressable
                    style={[
                      styles.inlineApplyButton,
                      (isBusy || !code.trim()) && styles.applyButtonDisabled,
                    ]}
                    onPress={handleApply}
                    disabled={isBusy || !code.trim()}
                  >
                    {loading ? (
                      <ActivityIndicator size="small" color="#FFFFFF" />
                    ) : (
                      <Text style={styles.inlineApplyButtonText}>Apply</Text>
                    )}
                  </Pressable>
                </View>
              </View>
            )}
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  couponCard: {
    backgroundColor: theme.colors.surface.primary,
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    borderColor: theme.colors.border.light,
    overflow: "hidden",
    marginBottom: theme.spacing[2],
  },
  couponHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: theme.spacing[4],
  },
  couponLeft: {
    flexDirection: "row",
    alignItems: "center",
    flexShrink: 1,
  },
  couponIcon: {
    width: 36,
    height: 36,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.primary[50],
    justifyContent: "center",
    alignItems: "center",
    marginRight: theme.spacing[3],
  },
  couponIconSuccess: {
    backgroundColor: "#DCFCE7",
  },
  couponTitle: {
    fontFamily: theme.typography.family.semiBold,
    fontSize: theme.typography.size.md,
    color: theme.colors.text.primary,
  },
  couponSubtitle: {
    marginTop: 2,
    fontFamily: theme.typography.family.regular,
    fontSize: theme.typography.size.sm,
    color: theme.colors.text.secondary,
  },
  removeText: {
    fontFamily: theme.typography.family.medium,
    fontSize: theme.typography.size.sm,
    color: "#DC2626",
  },
  couponBody: {
    paddingHorizontal: theme.spacing[4],
    paddingBottom: theme.spacing[4],
  },
  sectionHeader: {
    fontFamily: theme.typography.family.semiBold,
    fontSize: 13,
    color: theme.colors.text.secondary,
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: theme.spacing[2],
  },
  loadingContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    gap: 8,
  },
  loadingText: {
    fontFamily: theme.typography.family.regular,
    fontSize: theme.typography.size.sm,
    color: theme.colors.text.secondary,
  },
  couponsList: {
    marginBottom: theme.spacing[3],
  },
  availableCouponItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#F9FAFB",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: theme.radius.md,
    padding: 12,
    marginBottom: 8,
  },
  availableCouponLeft: {
    flex: 1,
    paddingRight: 12,
  },
  badgeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 4,
  },
  codeBadge: {
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: theme.colors.primary[500],
    backgroundColor: theme.colors.primary[50],
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  codeBadgeText: {
    fontFamily: theme.typography.family.bold,
    fontSize: 12,
    color: theme.colors.primary[500],
    letterSpacing: 0.5,
  },
  couponOfferTitle: {
    fontFamily: theme.typography.family.semiBold,
    fontSize: 13,
    color: theme.colors.text.primary,
  },
  savingsText: {
    fontFamily: theme.typography.family.medium,
    fontSize: 12,
    color: "#16A34A",
    marginTop: 2,
  },
  minOrderText: {
    fontFamily: theme.typography.family.regular,
    fontSize: 11,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  unmetText: {
    fontFamily: theme.typography.family.regular,
    fontSize: 11,
    color: "#D97706",
    marginTop: 2,
  },
  directApplyButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 6,
    backgroundColor: theme.colors.primary[50],
    borderWidth: 1,
    borderColor: theme.colors.primary[500],
    alignItems: "center",
    justifyContent: "center",
    minWidth: 70,
  },
  directApplyButtonDisabled: {
    backgroundColor: "#F3F4F6",
    borderColor: "#E5E7EB",
  },
  directApplyButtonText: {
    fontFamily: theme.typography.family.bold,
    fontSize: 12,
    color: theme.colors.primary[500],
  },
  directApplyButtonTextDisabled: {
    color: "#9CA3AF",
  },
  manualInputSection: {
    marginTop: 4,
  },
  toggleInputButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 8,
    gap: 6,
  },
  toggleInputText: {
    fontFamily: theme.typography.family.medium,
    fontSize: 12,
    color: theme.colors.primary[500],
  },
  inputContainer: {
    marginTop: 4,
  },
  manualHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  manualInputLabel: {
    fontFamily: theme.typography.family.medium,
    fontSize: 12,
    color: theme.colors.text.secondary,
  },
  hideText: {
    fontFamily: theme.typography.family.regular,
    fontSize: 11,
    color: theme.colors.text.tertiary,
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: theme.colors.border.light,
    borderRadius: theme.radius.md,
    paddingHorizontal: theme.spacing[3],
    paddingVertical: 10,
    fontFamily: theme.typography.family.regular,
    fontSize: theme.typography.size.sm,
    color: theme.colors.text.primary,
  },
  inputError: {
    borderColor: "#DC2626",
  },
  inlineApplyButton: {
    backgroundColor: theme.colors.primary[500],
    borderRadius: theme.radius.md,
    paddingHorizontal: 16,
    paddingVertical: 11,
    alignItems: "center",
    justifyContent: "center",
  },
  inlineApplyButtonText: {
    fontFamily: theme.typography.family.semiBold,
    fontSize: theme.typography.size.sm,
    color: theme.colors.surface.primary,
  },
  applyButtonDisabled: {
    opacity: 0.6,
  },
  errorRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: theme.spacing[3],
    backgroundColor: "#FEE2E2",
    padding: 8,
    borderRadius: 6,
  },
  errorText: {
    marginLeft: 6,
    fontFamily: theme.typography.family.regular,
    fontSize: theme.typography.size.sm,
    color: "#DC2626",
    flex: 1,
  },
});