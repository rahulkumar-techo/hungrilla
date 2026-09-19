import Ionicons from "@react-native-vector-icons/ionicons";
import { Image } from "expo-image";
import React, { forwardRef, useImperativeHandle } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { useCart } from "@/store/cart.store";
import { theme } from "@/themes";
import { useDeviceType } from "@/hooks/useDeviceType";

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
    const { isSmallMobile, isTablet, isDesktop } = useDeviceType();

    // Ref API preserved but inert — nothing left to animate/trigger.
    useImperativeHandle(ref, () => ({ addItem: () => {} }), []);

    if (count <= 0) return null;

    // Show up to 3 distinct item thumbnails, stacked/overlapping.
    const previewImages = items.slice(0, 3);
    const isWide = isTablet || isDesktop;

    const thumbSize = isSmallMobile ? 36 : 44;
    const thumbOffset = isSmallMobile ? 18 : 22;

    return (
      <View
        style={[styles.wrapper, isWide && styles.wrapperTablet]}
        pointerEvents="box-none"
      >
        <View style={[styles.card, isWide && styles.cardTablet]}>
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
          <Pressable
            style={[styles.continuePill, isSmallMobile && styles.continuePillSmall]}
            onPress={onPress}
          >
            <View
              style={[
                styles.thumbStack,
                {
                  width: thumbSize + thumbOffset * (previewImages.length > 0 ? previewImages.length - 1 : 0),
                  height: thumbSize,
                },
              ]}
            >
              {previewImages.map((item, index) => (
                <Image
                  key={item.id}
                  source={{ uri: item.image }}
                  style={[
                    styles.thumb,
                    {
                      width: thumbSize,
                      height: thumbSize,
                      borderRadius: thumbSize / 2,
                      left: index * thumbOffset,
                      zIndex: previewImages.length - index,
                    },
                  ]}
                  contentFit="cover"
                  transition={100}
                />
              ))}
            </View>

            <Text
              style={[
                styles.continueText,
                isSmallMobile && styles.continueTextSmall,
              ]}
              numberOfLines={1}
            >
              {count} {count === 1 ? "item" : "items"} added
            </Text>

            <View style={styles.continueRight}>
              <Text
                style={[
                  styles.continueLabel,
                  isSmallMobile && styles.continueLabelSmall,
                ]}
              >
                Continue
              </Text>
              <Ionicons name="chevron-forward" size={18} color={theme.colors.white} />
            </View>
          </Pressable>
        </View>
      </View>
    );
  },
);

CartAnimation.displayName = "CartAnimation";

const styles = StyleSheet.create({
  wrapper: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 20,
    width: "100%",
  },

  wrapperTablet: {
    alignItems: "center",
    bottom: 12,
  },

  card: {
    width: "100%",
  },

  cardTablet: {
    maxWidth: 600,
    alignSelf: "center",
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
    height: 60,
    borderRadius: 18,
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

  continuePillSmall: {
    height: 52,
    paddingHorizontal: 10,
    borderRadius: 14,
    margin: 6,
  },

  thumbStack: {
    justifyContent: "center",
  },

  thumb: {
    position: "absolute",
    borderWidth: 2,
    borderColor: theme.colors.primary[500],
  },

  continueText: {
    flex: 1,
    color: theme.colors.white,
    fontFamily: theme.typography.family.bold,
    fontSize: 16,
    marginLeft: 8,
  },

  continueTextSmall: {
    fontSize: 14,
    marginLeft: 6,
  },

  continueRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
  },

  continueLabel: {
    color: theme.colors.white,
    fontFamily: theme.typography.family.bold,
    fontSize: 15,
  },

  continueLabelSmall: {
    fontSize: 13,
  },
});

export default CartAnimation;