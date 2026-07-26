import * as Clipboard from "expo-clipboard";
import { Image } from "expo-image";
import React, { useState } from "react";
import {
  Alert,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

type OfferCardProps = {
  title: string;
  description: string;
  code: string;
  image: string;
  backgroundColor?: string;
  onPress?: () => void;
};

export default function OfferCard({
  title,
  description,
  code,
  image,
  backgroundColor = "#FF6B00",
  onPress,
}: OfferCardProps) {
  const [copied, setCopied] = useState(false);

  const copyCoupon = async () => {
    try {
      await Clipboard.setStringAsync(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      Alert.alert("Couldn't copy", "Please try copying the code again.");
    }
  };

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.container,
        { backgroundColor, opacity: pressed ? 0.96 : 1 },
      ]}
      accessibilityRole="button"
      accessibilityLabel={`${title} offer. Code ${code}`}
    >
      {/* subtle decorative circle for visual depth */}
      <View style={styles.decorCircle} pointerEvents="none" />

      <View style={styles.content}>
        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>

        <Text numberOfLines={2} style={styles.description}>
          {description}
        </Text>

        <Text style={styles.label}>USE CODE</Text>

        <View style={styles.codeRow}>
          <View style={styles.codeContainer}>
            <Text style={styles.code} numberOfLines={1}>
              {code}
            </Text>
          </View>

          <Pressable
            onPress={copyCoupon}
            hitSlop={8}
            style={({ pressed }) => [
              styles.copyButton,
              copied && styles.copyButtonActive,
              pressed && { opacity: 0.75 },
            ]}
            accessibilityRole="button"
            accessibilityLabel="Copy coupon code"
          >
            <Text style={styles.copyText}>{copied ? "Copied ✓" : "Copy"}</Text>
          </Pressable>
        </View>
      </View>

      <View style={styles.imageWrap}>
        <Image
          source={image}
          style={styles.image}
          contentFit="contain"
          transition={200}
        />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 16,
    marginVertical: 8,
    padding: 20,
    borderRadius: 24,
    flexDirection: "row",
    alignItems: "center",
    overflow: "hidden",

    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOpacity: 0.18,
        shadowRadius: 16,
        shadowOffset: { width: 0, height: 8 },
      },
      android: {
        elevation: 6,
      },
    }),
  },

  decorCircle: {
    position: "absolute",
    top: -40,
    right: -30,
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: "rgba(255,255,255,0.08)",
  },

  content: {
    flex: 1,
    paddingRight: 14,
  },

  title: {
    color: "#FFF",
    fontSize: 22,
    fontWeight: "800",
    letterSpacing: 0.2,
  },

  description: {
    color: "rgba(255,255,255,0.92)",
    fontSize: 13.5,
    lineHeight: 19,
    marginTop: 6,
  },

  label: {
    marginTop: 16,
    color: "rgba(255,255,255,0.75)",
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1.2,
  },

  codeRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 8,
  },

  codeContainer: {
    backgroundColor: "#FFF",
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderWidth: 1.5,
    borderColor: "rgba(0,0,0,0.06)",
    borderStyle: "dashed",
    maxWidth: 140,
  },

  code: {
    color: "#1A1A1A",
    fontWeight: "800",
    letterSpacing: 1.2,
    fontSize: 14,
  },

  copyButton: {
    marginLeft: 10,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 10,
    backgroundColor: "rgba(255,255,255,0.16)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.35)",
  },

  copyButtonActive: {
    backgroundColor: "rgba(255,255,255,0.30)",
    borderColor: "rgba(255,255,255,0.55)",
  },

  copyText: {
    color: "#FFF",
    fontWeight: "700",
    fontSize: 12.5,
  },

  imageWrap: {
    width: 100,
    height: 100,
    borderRadius: 16,
    backgroundColor: "rgba(255,255,255,0.12)",
    alignItems: "center",
    justifyContent: "center",
  },

  image: {
    width: 76,
    height: 76,
  },
});