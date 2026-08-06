import React, { memo, useState, useEffect, useMemo, useCallback } from "react";
import { Pressable, StyleSheet, Text, View, Vibration } from "react-native";
import Animated, { 
  useSharedValue, 
  useAnimatedStyle, 
  withTiming, 
  runOnJS 
} from "react-native-reanimated";
import Ionicons from "@react-native-vector-icons/ionicons";

import { theme } from "@/themes";
import { useHungrillaWeather } from "@/hooks/useHungrillaWeather";
import { useUserStore } from "@/store/user.store";

interface HeaderProps {
  userName: string;
  location: string;
  notificationCount?: number;
  onLocationPress?: () => void;
  onNotificationPress?: () => void;
}

const ROTATION_INTERVAL_MS = 4000;
const ANIMATION_DURATION_MS = 350;

const DEFAULT_PROMOS = [
  "⚡ Free Delivery above ₹149!",
  "🏷️ Flat ₹125 OFF on Premium Restaurants",
  "💰 Get up to ₹50 Cashback",
  "🍕 Buy 1 Get 1 Free on Desserts"
];

// Helper type to manage different header view states smoothly
type HeaderItem = 
  | { type: "LOCATION"; text: string }
  | { type: "GREETING"; text: string }
  | { type: "WEATHER_PROMO"; text: string };

function Header({
  userName,
  location,
  notificationCount = 0,
  onLocationPress,
  onNotificationPress,
}: HeaderProps) {
  const user = useUserStore((s) => s.user);
  const { weather } = useHungrillaWeather(
    user?.currentLocation?.lat, 
    user?.currentLocation?.lng
  );

  // 1. Core Logic: Build a single flat timeline array containing all titles sequentially
  const rotationalTimeline = useMemo((): HeaderItem[] => {
    const timeline: HeaderItem[] = [
      { type: "LOCATION", text: location },
      { type: "GREETING", text: `Hello, ${userName} 👋` }
    ];

    if (weather?.message) {
      timeline.push({ type: "WEATHER_PROMO", text: weather.message });
    }

    // Inject the fallback promotional lines into the same single sequence pool
    DEFAULT_PROMOS.forEach(promo => {
      timeline.push({ type: "WEATHER_PROMO", text: promo });
    });

    return timeline;
  }, [location, userName, weather]);

  const [activeIndex, setActiveIndex] = useState(0);
  const currentItem = rotationalTimeline[activeIndex] || { type: "LOCATION", text: location };

  // 2. Shared Values for Fluid Transition Mechanics
  const translateY = useSharedValue(0);
  const opacity = useSharedValue(1);

const rotateToNextTitle = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % rotationalTimeline.length);
    
    // Entrance Animation from bottom
    translateY.value = 15;
    opacity.value = 0;
    translateY.value = withTiming(0, { duration: ANIMATION_DURATION_MS });
    opacity.value = withTiming(1, { duration: ANIMATION_DURATION_MS });
  }, [rotationalTimeline.length]); // eslint-disable-line react-hooks/exhaustive-deps

  // 3. Infinite Rotation Ticker Lifecycle Loop
  useEffect(() => {
    const timer = setInterval(() => {
      // Exit Animation upwards
      translateY.value = withTiming(-15, { duration: ANIMATION_DURATION_MS });
      opacity.value = withTiming(0, { duration: ANIMATION_DURATION_MS }, (finished) => {
        if (finished) {
          runOnJS(rotateToNextTitle)();
        }
      });
    }, ROTATION_INTERVAL_MS);

    return () => clearInterval(timer);
  }, [rotateToNextTitle, translateY, opacity]);

  // 4. Custom Interpolated Style Rules
  const animatedTitleStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
    opacity: opacity.value,
  }));

  const handleMainTitlePress = useCallback(() => {
    Vibration.vibrate(40); // Native Motorola feedback pulse
    // If user clicks while location title is active, launch picker options
    if (currentItem.type === "LOCATION" && onLocationPress) {
      onLocationPress();
    }
  }, [currentItem.type, onLocationPress]);

  const handleNotificationPress = useCallback(() => {
    Vibration.vibrate(40);
    if (onNotificationPress) onNotificationPress();
  }, [onNotificationPress]);

  return (
    <View style={styles.container}>
      {/* ---- Left Frame Area: Houses exactly ONE title node at any given millisecond ---- */}
      <Pressable 
        style={styles.contentFrame} 
        onPress={handleMainTitlePress}
        disabled={currentItem.type !== "LOCATION"}
      >
        <Text style={styles.subLabel}>
          {currentItem.type === "LOCATION" ? "DELIVER TO" : "HUNGRILLA"}
        </Text>

        <Animated.View style={[styles.titleWrapper, animatedTitleStyle]}>
          {currentItem.type === "LOCATION" && (
            <Ionicons
              name="location"
              size={18}
              color={theme.colors.primary[500]}
              style={styles.iconSpacer}
            />
          )}

          <Text 
            numberOfLines={1} 
            style={[
              styles.mainTitle,
              currentItem.type === "WEATHER_PROMO" && styles.promoHighlight
            ]}
          >
            {currentItem.text}
          </Text>

          {currentItem.type === "LOCATION" && (
            <Ionicons
              name="chevron-down"
              size={14}
              color={theme.colors.text.secondary}
              style={styles.chevronSpacer}
            />
          )}
        </Animated.View>
      </Pressable>

      {/* ---- Right Frame Area: Persistent Premium Notification Button ---- */}
      <Pressable
        onPress={handleNotificationPress}
        style={({ pressed }) => [styles.notificationButton, pressed && styles.pressed]}
      >
        <Ionicons
          name="notifications-outline"
          size={22}
          color={theme.colors.text.primary}
        />
        {notificationCount > 0 && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>
              {notificationCount > 99 ? "99+" : notificationCount}
            </Text>
          </View>
        )}
      </Pressable>
    </View>
  );
}

export default memo(Header);

const styles = StyleSheet.create({
  container: {
    paddingVertical: theme.spacing[2],
    paddingHorizontal: theme.spacing[4],
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    // backgroundColor: theme.colors.background.primary,
    borderBottomLeftRadius: theme.radius.xl ?? 24,
    borderBottomRightRadius: theme.radius.xl ?? 24,
  },
  contentFrame: {
    flex: 1,
    marginRight: theme.spacing[4],
    height: 44, // Secure fixed structural envelope height
    justifyContent: "center",
  },
  subLabel: {
    fontFamily: theme.typography.family.medium,
    fontSize: 10,
    color: theme.colors.text.secondary,
    letterSpacing: 0.8,
    textTransform: "uppercase",
    marginBottom: 2,
  },
  titleWrapper: {
    flexDirection: "row",
    alignItems: "center",
    height: 24,
  },
  iconSpacer: {
    marginRight: 4,
  },
  chevronSpacer: {
    marginLeft: 2,
  },
  mainTitle: {
    fontFamily: theme.typography.family.bold,
    fontSize: 16,
    color: theme.colors.text.primary,
    maxWidth: "85%",
  },
  promoHighlight: {
    color: theme.colors.primary[500], // Highlights offers and weather lines dynamically
    fontSize: 15,
  },
  notificationButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: theme.colors.surface.primary ?? "#F3F4F6",
    justifyContent: "center",
    alignItems: "center",
    position: "relative",
    borderWidth: 1,
    borderColor: theme.colors.border.light ?? "#E5E7EB",
  },
  badge: {
    position: "absolute",
    top: -2,
    right: -2,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: theme.colors.danger[500],
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 4,
    borderWidth: 1.5,
    borderColor: theme.colors.background.primary,
  },
  badgeText: {
    color: theme.colors.white,
    fontFamily: theme.typography.family.bold,
    fontSize: 9,
    fontWeight: "700",
  },
  pressed: {
    opacity: 0.7,
  },
});
