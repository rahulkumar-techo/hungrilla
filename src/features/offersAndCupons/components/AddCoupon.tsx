// src/features/offersAndCupons/components/AddCoupon.tsx
import Ionicons from "@react-native-vector-icons/ionicons";
import React, { useEffect, useState } from "react";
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
  onApply,
  onRemove,
  isLoading = false,
}: AddCouponCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [localApplied, setLocalApplied] = useState<{
    code: string;
    discount: number;
  } | null>(null);

  const [rotation] = useState(new Animated.Value(0));

  // Sync with external applied code
  useEffect(() => {
    if (appliedCode && appliedDiscount > 0) {
      setLocalApplied({ code: appliedCode, discount: appliedDiscount });
    } else if (!appliedCode) {
      setLocalApplied(null);
    }
  }, [appliedCode, appliedDiscount]);

  const activeApplied = appliedCode
    ? { code: appliedCode, discount: appliedDiscount }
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

  const isBusy = loading || isLoading;

  return (
    <View style={styles.couponCard}>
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

      {expanded && !activeApplied && (
        <View style={styles.couponBody}>
          <TextInput
            value={code}
            onChangeText={(text) => {
              setCode(text);
              if (error) setError(null);
            }}
            placeholder="Enter coupon code (e.g. WELCOME50)"
            placeholderTextColor={theme.colors.text.tertiary}
            autoCapitalize="characters"
            autoCorrect={false}
            style={[styles.input, error && styles.inputError]}
            editable={!isBusy}
            onSubmitEditing={handleApply}
            returnKeyType="done"
          />

          {error && (
            <View style={styles.errorRow}>
              <Ionicons name="alert-circle" size={14} color="#DC2626" />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}

          <Pressable
            style={[
              styles.applyButton,
              (isBusy || !code.trim()) && styles.applyButtonDisabled,
            ]}
            onPress={handleApply}
            disabled={isBusy || !code.trim()}
          >
            {isBusy ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <Text style={styles.applyButtonText}>Apply Coupon</Text>
            )}
          </Pressable>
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
  input: {
    borderWidth: 1,
    borderColor: theme.colors.border.light,
    borderRadius: theme.radius.md,
    paddingHorizontal: theme.spacing[4],
    paddingVertical: 12,
    marginBottom: theme.spacing[3],
    fontFamily: theme.typography.family.regular,
    fontSize: theme.typography.size.sm,
    color: theme.colors.text.primary,
  },
  inputError: {
    borderColor: "#DC2626",
  },
  errorRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: -theme.spacing[2],
    marginBottom: theme.spacing[3],
  },
  errorText: {
    marginLeft: 6,
    fontFamily: theme.typography.family.regular,
    fontSize: theme.typography.size.sm,
    color: "#DC2626",
    flex: 1,
  },
  applyButton: {
    backgroundColor: theme.colors.primary[500],
    borderRadius: theme.radius.md,
    paddingVertical: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  applyButtonDisabled: {
    opacity: 0.6,
  },
  applyButtonText: {
    fontFamily: theme.typography.family.semiBold,
    fontSize: theme.typography.size.sm,
    color: theme.colors.surface.primary,
  },
});