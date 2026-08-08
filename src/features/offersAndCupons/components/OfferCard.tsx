import Ionicons from "@react-native-vector-icons/ionicons";
import * as Clipboard from "expo-clipboard";
import React, { useMemo, useState } from "react";
import { Animated, Pressable, StyleSheet, Text, View } from "react-native";
import Svg, { Circle } from "react-native-svg";

export type OfferCardProps = {
  /** coupon code shown as the card heading, e.g. "FOODIE30" */
  code: string;
  /** full offer sentence, e.g. "Enjoy 30% OFF on All Orders" — the "X% OFF" part is auto-bolded */
  description: string;
  /** the numeric discount, used both for the stub label and to bold the matching part of description */
  discountPercent: number;
  /** amount still needed to unlock the offer, e.g. 12 */
  unlockAmount?: number;
  /** how many days are left */
  daysLeft: number;
  /** stub / accent color for this offer */
  accentColor?: string;
  isExpired?: boolean;
  currencySymbol?: string;
  onPressTerms?: () => void;
};

const CARD_HEIGHT = 150;
const STUB_WIDTH = 40;
const NOTCH_RADIUS = 13;
const TNC_COLOR = "#16A34A";
const EXPIRED_GRAY = "#9CA3AF";

function splitOnDiscount(description: string, discountPercent: number) {
  const re = new RegExp(`${discountPercent}%\\s*OFF`, "i");
  const match = description.match(re);
  if (!match || match.index == null) {
    return { before: description, bold: "", after: "" };
  }
  const before = description.slice(0, match.index);
  const bold = match[0];
  const after = description.slice(match.index + bold.length);
  return { before, bold, after };
}

export default function OfferCard({
  code,
  description,
  discountPercent,
  unlockAmount,
  daysLeft,
  accentColor = "#EA580C",
  isExpired = false,
  currencySymbol = "$",
  onPressTerms,
}: OfferCardProps) {
  const [copied, setCopied] = useState(false);
  const scale = useMemo(() => new Animated.Value(1), []);
  const iconScale = useMemo(() => new Animated.Value(1), []);

  const handleCopy = async () => {
    if (isExpired) return;
    try {
      await Clipboard.setStringAsync(code);
      setCopied(true);
      Animated.sequence([
        Animated.spring(iconScale, { toValue: 1.35, useNativeDriver: true, speed: 40, bounciness: 10 }),
        Animated.spring(iconScale, { toValue: 1, useNativeDriver: true, speed: 20, bounciness: 8 }),
      ]).start();
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // silently ignore — the icon simply won't flip to the copied state
    }
  };

  const pressIn = () => {
    if (isExpired) return;
    Animated.spring(scale, { toValue: 0.98, useNativeDriver: true, speed: 30, bounciness: 6 }).start();
  };
  const pressOut = () => {
    if (isExpired) return;
    Animated.spring(scale, { toValue: 1, useNativeDriver: true, speed: 20, bounciness: 8 }).start();
  };

  const { before, bold, after } = splitOnDiscount(description, discountPercent);
  const stubColor = isExpired ? EXPIRED_GRAY : accentColor;

  // 1 notch per ~34px of seam height, min 3, so tall/short cards both look right
  const notchCount = Math.max(3, Math.round(CARD_HEIGHT / 34));
  const notches = Array.from({ length: notchCount }, (_, i) => {
    const t = (i + 0.5) / notchCount;
    return CARD_HEIGHT * t;
  });

  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <Pressable
        disabled={isExpired}
        // onPress={handleCopy}
        onPressIn={pressIn}
        onPressOut={pressOut}
        style={styles.card}
        accessibilityRole="button"
        accessibilityState={{ disabled: isExpired }}
        accessibilityLabel={
          isExpired
            ? `${code} coupon, expired`
            : `${code} coupon, ${discountPercent} percent off. Tap to copy code`
        }
      >
        {/* stub */}
        <View style={[styles.stub, { backgroundColor: stubColor }]}>
          <Text style={styles.stubText} numberOfLines={1}>
            {isExpired ? "EXPIRED" : `${discountPercent}% OFF`}
          </Text>
        </View>

        {/* scalloped punch seam */}
        <Svg width={NOTCH_RADIUS * 2} height={CARD_HEIGHT} style={styles.seam} pointerEvents="none">
          {notches.map((y, i) => (
            <Circle key={i} cx={NOTCH_RADIUS} cy={y} r={NOTCH_RADIUS} fill="#FFFFFF" />
          ))}
        </Svg>

        {/* body — space-between so the extra card height doesn't leave a dead gap */}
        <View style={styles.body}>
          <View style={styles.topRow}>
            <View style={{ flex: 1, paddingRight: 10 }}>
              <Text style={[styles.code, isExpired && styles.mutedText]}>{code}</Text>
              <Text
                style={[styles.description, isExpired && styles.mutedText]}
                numberOfLines={2}
              >
                {before}
                <Text style={[styles.descriptionBold, isExpired && styles.mutedText]}>{bold}</Text>
                {after}
              </Text>
            </View>

            {!isExpired && (
              <Animated.View style={{ transform: [{ scale: iconScale }] }}>
                <Ionicons
                  name={copied ? "checkmark-circle" : "copy-outline"}
                  size={20}
                  color={copied ? TNC_COLOR : "#9CA3AF"}
                  onPress={handleCopy}

                />
              </Animated.View>
            )}
          </View>

          <View style={styles.middle}>
            <View style={styles.divider} />
            {!isExpired && unlockAmount != null && (
              <Text style={styles.unlockText}>
                Add items worth {currencySymbol}
                {unlockAmount} more to unlock
              </Text>
            )}
          </View>

          <View style={styles.footerRow}>
            {isExpired ? (
              <Text style={[styles.footerText, styles.mutedText]}>This offer has expired</Text>
            ) : (
              <Text style={styles.footerText}>
                Ends in {daysLeft} day{daysLeft === 1 ? "" : "s"}
              </Text>
            )}
            <Text style={styles.footerDot}> • </Text>
            <Pressable onPress={onPressTerms} hitSlop={6}>
              <Text style={[styles.tnc, isExpired && styles.mutedText]}>T&Cs Apply</Text>
            </Pressable>
          </View>
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    height: CARD_HEIGHT,
    borderRadius: 16,
    backgroundColor: "#FFFFFF",
    overflow: "hidden",
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "#ECEEF1",
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 2,
  },

  stub: {
    width: STUB_WIDTH,
    alignItems: "center",
    justifyContent: "center",
  },

  stubText: {
    color: "#FFFFFF",
    fontSize: 12.5,
    fontWeight: "800",
    letterSpacing: 0.5,
    transform: [{ rotate: "-90deg" }],
    width: CARD_HEIGHT - 16,
    textAlign: "center",
  },

  seam: {
    marginLeft: -NOTCH_RADIUS,
    marginRight: -NOTCH_RADIUS,
    zIndex: 1,
  },

  body: {
    flex: 1,
    paddingVertical: 16,
    paddingHorizontal: 16,
    justifyContent: "space-between",
  },

  topRow: {
    flexDirection: "row",
    alignItems: "flex-start",
  },

  middle: {
    justifyContent: "center",
  },

  code: {
    fontSize: 16,
    fontWeight: "800",
    color: "#111827",
    letterSpacing: 0.2,
  },

  description: {
    marginTop: 3,
    fontSize: 12.5,
    fontWeight: "400",
    color: "#6B7280",
    lineHeight: 17,
  },

  descriptionBold: {
    fontWeight: "700",
    color: "#374151",
  },

  mutedText: {
    color: "#9CA3AF",
  },

  divider: {
    marginBottom: 8,
    borderTopWidth: 1,
    borderStyle: "dashed",
    borderColor: "#E2E4E9",
  },

  unlockText: {
    fontSize: 11.5,
    fontWeight: "500",
    color: "#6B7280",
  },

  footerRow: {
    flexDirection: "row",
    alignItems: "center",
  },

  footerText: {
    fontSize: 11.5,
    fontWeight: "700",
    color: "#374151",
  },

  footerDot: {
    fontSize: 11.5,
    color: "#9CA3AF",
  },

  tnc: {
    fontSize: 11.5,
    fontWeight: "700",
    color: TNC_COLOR,
  },
});