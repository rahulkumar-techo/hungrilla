import React, { useEffect } from "react";
import {
  Dimensions,
  ImageBackground,
  ImageSourcePropType,
  StyleSheet,
  Text,
  View,
} from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  withSpring,
  Easing,
} from "react-native-reanimated";

const { width } = Dimensions.get("window");

export interface OfferCardProps {
  title: string;
  subtitle: string;
  couponCode: string;
  validTill: string;
  image: ImageSourcePropType;
  accentColor?: string;
}

export default function OfferCard({
  title,
  subtitle,
  couponCode,
  validTill,
  image,
  accentColor = "#16A34A",
}: OfferCardProps) {
  const fade = useSharedValue(0);
  const translate = useSharedValue(16);

  useEffect(() => {
    fade.value = withTiming(1, { duration: 450, easing: Easing.out(Easing.ease) });
    translate.value = withSpring(0, {
      damping: 18,
      stiffness: 100,
      mass: 1,
    });
  }, [fade, translate]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: fade.value,
    transform: [{ translateY: translate.value }],
  }));

  return (
    <Animated.View style={[styles.container, animatedStyle]}>
      <ImageBackground
        source={image}
        resizeMode="cover"
        style={styles.image}
        imageStyle={styles.imageRadius}
      >
        <View style={styles.content}>
          <Text style={styles.title}>{title}</Text>

          <Text style={styles.subtitle}>{subtitle}</Text>

          <View
            style={[
              styles.coupon,
              {
                borderColor: accentColor,
              },
            ]}
          >
            <Text
              style={[
                styles.couponText,
                {
                  color: accentColor,
                },
              ]}
            >
              {couponCode}
            </Text>
          </View>

          <View style={styles.footer}>
            <Text style={styles.clock}>🕒</Text>

            <Text style={styles.valid}>{validTill}</Text>
          </View>
        </View>
      </ImageBackground>
    </Animated.View>
  );
}
const CARD_WIDTH = width * 0.75;

const styles = StyleSheet.create({
  container: {
    width: CARD_WIDTH,
    height: 145,
    borderRadius: 20,
    overflow: "hidden",
    marginRight: 14,
  },

  image: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: 18,
  },

  imageRadius: {
    borderRadius: 20,
  },

  content: {
    width: "55%",
  },

  title: {
    fontSize: 24,
    fontWeight: "900",
    color: "#111827",
    letterSpacing: -0.5,
  },

  subtitle: {
    marginTop: 2,
    marginBottom: 10,
    fontSize: 12,
    lineHeight: 16,
    color: "#475569",
    fontWeight: "600",
  },

  coupon: {
    alignSelf: "flex-start",
    borderWidth: 1.5,
    borderStyle: "dashed",
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 5,
    backgroundColor: "rgba(255,255,255,0.55)",
  },

  couponText: {
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 0.8,
  },

  footer: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 10,
  },

  clock: {
    fontSize: 11,
    marginRight: 4,
  },

  valid: {
    fontSize: 10,
    color: "#64748B",
    fontWeight: "600",
  },
});