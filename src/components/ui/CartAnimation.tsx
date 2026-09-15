import Ionicons from "@react-native-vector-icons/ionicons";
import { Image } from "expo-image";
import React, { forwardRef, useImperativeHandle } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { useCart } from "@/store/cart.store";
import { theme } from "@/themes";

/**
 * `CartAnimation` — kept as the export name for backward compatibility with
 * existing call sites (`<CartAnimation ref={...} count={...} onPress={...} />`).
 *
 * Previously: a draggable, animated floating cart FAB (react-native-reanimated
 * + react-native-gesture-handler) with a confetti burst, pulse ring, bump/wiggle
 * feedback, and a numeric badge, fired whenever `count` increased.
 *
 * Now: no animation, no gestures, no confetti. Renders a static, non-draggable
 * full-width bar pinned to the bottom of the screen (matching Swiggy/Zomato-style
 * "N items added → Continue"), with an optional coupon-unlock strip above it.
 * No decorative container background/shadow — only the functional pill/badge
 * colors remain. Hidden entirely when the cart is empty.
 *
 * `addItem()` on the ref is kept as a no-op so any caller still invoking it
 * (from the old confetti-trigger flow) doesn't crash — it has nothing to
 * animate anymore.
 */

export type CartAnimationRef = {
  /** No-op, kept only so existing ref.current?.addItem() calls don't break. */
  addItem: () => void;
};

type CartAnimationProps = {
  /** Total quantity of items currently in the cart. */
  count: number;
  /** Called when the user taps the "Continue" pill. */
  onPress?: () => void;
  /** Flat discount amount unlocked, e.g. 100 for "Flat ₹100 OFF". Omit/0 to hide the coupon strip. */
  unlockedDiscount?: number;
};

const CartAnimation = forwardRef<CartAnimationRef, CartAnimationProps>(
  ({ count, onPress, unlockedDiscount = 0 }, ref) => {
    const items = useCart((s) => s.items) ?? [];

    // Ref API preserved but inert — nothing left to animate/trigger.
    useImperativeHandle(ref, () => ({ addItem: () => {} }), []);

    if (count <= 0) return null;

    // Show up to 3 distinct item thumbnails, stacked/overlapping.
    const previewImages = items.slice(0, 3);

    return (
      <View style={styles.wrapper} pointerEvents="box-none">
        <View style={styles.card}>
          {/* Coupon unlock strip — only shown when a discount is actually unlocked */}
          {unlockedDiscount > 0 && (
            <View style={styles.couponRow}>
              <View style={styles.couponBadge}>
                <Ionicons name="pricetag" size={18} color={theme.colors.white} />
              </View>
              <View style={styles.couponTextGroup}>
                <Text style={styles.couponTitle}>
                  You have unlocked Flat ₹{unlockedDiscount} OFF
                </Text>
                <Text style={styles.couponSubtitle}>Apply coupon on cart</Text>
              </View>
            </View>
          )}

          {/* Continue pill */}
          <Pressable style={styles.continuePill} onPress={onPress}>
            <View style={styles.thumbStack}>
              {previewImages.map((item, index) => (
                <Image
                  key={item.id}
                  source={{ uri: item.image }}
                  style={[styles.thumb, { left: index * 22, zIndex: previewImages.length - index }]}
                  contentFit="cover"
                  transition={100}
                />
              ))}
            </View>

            <Text style={styles.continueText}>
              {count} {count === 1 ? "item" : "items"} added
            </Text>

            <View style={styles.continueRight}>
              <Text style={styles.continueLabel}>Continue</Text>
              <Ionicons name="chevron-forward" size={20} color={theme.colors.white} />
            </View>
          </Pressable>
        </View>
      </View>
    );
  },
);

CartAnimation.displayName = "CartAnimation";

const THUMB_SIZE = 44;

const styles = StyleSheet.create({
  wrapper: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 20,
    width: "100%",
  },

  // No background/shadow/elevation/radius here — purely a layout wrapper.
  card: {
    width: "100%",
  },

  couponRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "rgba(255,255,255,0.12)",
  },

  couponBadge: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: theme.colors.primary[500],
    justifyContent: "center",
    alignItems: "center",
  },

  couponTextGroup: {
    flex: 1,
  },

  couponTitle: {
    color: theme.colors.primary[200] ?? "#FFD0A6",
    fontFamily: theme.typography.family.bold,
    fontSize: 15,
  },

  couponSubtitle: {
    color: theme.colors.white,
    fontFamily: theme.typography.family.medium,
    fontSize: 14,
    marginTop: 2,
  },

  continuePill: {
    margin: 8,
    height: 64,
    borderRadius: 16,
    backgroundColor: theme.colors.primary[500],
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    shadowColor: theme.colors.primary[700],
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 6,
  },

  thumbStack: {
    width: THUMB_SIZE + 22 * 2,
    height: THUMB_SIZE,
    justifyContent: "center",
  },

  thumb: {
    position: "absolute",
    width: THUMB_SIZE,
    height: THUMB_SIZE,
    borderRadius: THUMB_SIZE / 2,
    borderWidth: 2,
    borderColor: theme.colors.primary[500],
  },

  continueText: {
    flex: 1,
    color: theme.colors.white,
    fontFamily: theme.typography.family.bold,
    fontSize: 18,
    marginLeft: 4,
  },

  continueRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
  },

  continueLabel: {
    color: theme.colors.white,
    fontFamily: theme.typography.family.bold,
    fontSize: 16,
  },
});

export default CartAnimation;