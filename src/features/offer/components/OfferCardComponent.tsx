import React, { useEffect, useMemo } from "react";
import {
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
import { useDeviceType } from "@/hooks/useDeviceType";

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
  const { width, isSmallMobile, isTablet, isDesktop } = useDeviceType();

  const cardWidth = useMemo(() => {
    if (isDesktop) return 360;
    if (isTablet) return Math.min(width * 0.42, 380);
    if (isSmallMobile) return Math.max(width * 0.82, 260);
    return Math.min(width * 0.76, 320);
  }, [width, isSmallMobile, isTablet, isDesktop]);

  const cardHeight = useMemo(() => {
    if (isTablet || isDesktop) return 160;
    if (isSmallMobile) return 138;
    return 145;
  }, [isSmallMobile, isTablet, isDesktop]);

  const fade = useSharedValue(0);
  const translate = useSharedValue(16);

  useEffect(() => {
    fade.value = withTiming(1, {
      duration: 450,
      easing: Easing.out(Easing.ease),
    });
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
    <Animated.View
      style={[
        styles.container,
        { width: cardWidth, height: cardHeight },
        animatedStyle,
      ]}
    >
      <ImageBackground
        source={image}
        resizeMode="cover"
        style={styles.image}
        imageStyle={styles.imageRadius}
      >
        <View style={styles.content}>
          <Text
            style={[
              styles.title,
              isSmallMobile && styles.titleSmall,
              (isTablet || isDesktop) && styles.titleTablet,
            ]}
            numberOfLines={1}
          >
            {title}
          </Text>

          <Text
            style={[styles.subtitle, isSmallMobile && styles.subtitleSmall]}
            numberOfLines={2}
          >
            {subtitle}
          </Text>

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
              numberOfLines={1}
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

const styles = StyleSheet.create({
  container: {
    borderRadius: 20,
    overflow: "hidden",
    marginRight: 14,
  },

  image: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: 16,
  },

  imageRadius: {
    borderRadius: 20,
  },

  content: {
    width: "60%",
  },

  title: {
    fontSize: 22,
    fontWeight: "900",
    color: "#111827",
    letterSpacing: -0.5,
  },

  titleSmall: {
    fontSize: 18,
  },

  titleTablet: {
    fontSize: 26,
  },

  subtitle: {
    marginTop: 2,
    marginBottom: 8,
    fontSize: 12,
    lineHeight: 16,
    color: "#475569",
    fontWeight: "600",
  },

  subtitleSmall: {
    fontSize: 11,
    lineHeight: 14,
    marginBottom: 6,
  },

  coupon: {
    alignSelf: "flex-start",
    borderWidth: 1.5,
    borderStyle: "dashed",
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
    backgroundColor: "rgba(255,255,255,0.75)",
  },

  couponText: {
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 0.8,
  },

  footer: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 8,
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