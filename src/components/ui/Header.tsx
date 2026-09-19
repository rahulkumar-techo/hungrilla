import React, { memo, useState, useEffect, useMemo, useCallback } from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  Vibration,
} from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
} from "react-native-reanimated";
import Ionicons from "@react-native-vector-icons/ionicons";

import { theme } from "@/themes";
import { useHungrillaWeather, WeatherStatus } from "@/hooks/useHungrillaWeather";
import { useUserStore } from "@/store/user.store";


interface HeaderProps {
  userName: string;
  location: string;
  wantNotification?: boolean;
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
  "🍕 Buy 1 Get 1 Free on Desserts",
];

type HeaderItem =
  | { type: "LOCATION"; text: string; subLabel: string }
  | { type: "GREETING"; text: string; subLabel: string }
  | { type: "WEATHER"; text: string; subLabel: string }
  | { type: "PROMO"; text: string; subLabel: string };

function getTimeOfDayInfo() {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) {
    return {
      greeting: "Good Morning",
      defaultTagline: "Good Morning! Perfect time for breakfast 🥐☕",
    };
  }
  if (hour >= 12 && hour < 17) {
    return {
      greeting: "Good Afternoon",
      defaultTagline: "Good Afternoon! Enjoy a satisfying lunch 🍛",
    };
  }
  if (hour >= 17 && hour < 21) {
    return {
      greeting: "Good Evening",
      defaultTagline: "Good Evening! Time for snacks & hot chai ☕",
    };
  }
  return {
    greeting: "Good Night",
    defaultTagline: "Late night cravings? Order dinner & desserts 🍕",
  };
}

function getWeatherIconInfo(weather: WeatherStatus | null) {
  const hour = new Date().getHours();
  const isNight = hour >= 21 || hour < 5;

  if (weather?.isRaining) {
    return {
      iconName: "rainy-outline" as const,
      color: "#2563EB",
      bg: "#EFF6FF",
      title: "Monsoon Rain 🌧️",
      recommendation:
        "It's raining outside! Perfect for hot chai, crispy pakodas & warm breakfast ☕🥐",
    };
  }
  if (weather?.temperature && weather.temperature >= 33) {
    return {
      iconName: "sunny-outline" as const,
      color: "#D97706",
      bg: "#FEF3C7",
      title: "Sunny & Warm ☀️",
      recommendation:
        "Beat the heat with refreshing ice-creams, smoothies & cold beverages 🥤🍦",
    };
  }
  if (weather?.temperature && weather.temperature <= 18) {
    return {
      iconName: "snow-outline" as const,
      color: "#0284C7",
      bg: "#E0F2FE",
      title: "Cool Breeze 🥣",
      recommendation:
        "Cool weather outside! Warm up with hot soup, tea & spicy biryani 🍲",
    };
  }
  if (isNight) {
    return {
      iconName: "moon-outline" as const,
      color: "#7C3AED",
      bg: "#F3E8FF",
      title: "Clear Night 🌙",
      recommendation:
        "Enjoy a relaxed evening meal or midnight snacks & desserts 🍕",
    };
  }
  return {
    iconName: "cloudy-outline" as const,
    color: "#0D9488",
    bg: "#CCFBF1",
    title: "Pleasant Weather 🌤️",
    recommendation:
      "Great weather to enjoy your favorite meals from top restaurants 🍔",
  };
}

function Header({
  userName,
  location,
  wantNotification=false,
  notificationCount = 0,
  onLocationPress,
  onNotificationPress,
}: HeaderProps) {
  const userLat = useUserStore((s) => s.user?.currentLocation?.lat);
  const userLng = useUserStore((s) => s.user?.currentLocation?.lng);
  const { weather } = useHungrillaWeather(userLat, userLng);

  const [bottomSheetVisible, setBottomSheetVisible] = useState(false);

  const timeInfo = useMemo(() => getTimeOfDayInfo(), []);
  const weatherInfo = useMemo(() => getWeatherIconInfo(weather), [weather]);

  // Rotational Timeline configuration
  const rotationalTimeline = useMemo((): HeaderItem[] => {
    const timeline: HeaderItem[] = [
      { type: "LOCATION", subLabel: "DELIVER TO", text: location || "Select Location" },
      {
        type: "GREETING",
        subLabel: "HUNGRILLA",
        text: `${timeInfo.greeting}, ${userName || "User"} 👋`,
      },
    ];

    if (weather?.message) {
      timeline.push({
        type: "WEATHER",
        subLabel: "WEATHER & TEMP",
        text: `${weather.temperature ? `${weather.temperature}°C · ` : ""}${weather.message}`,
      });
    } else {
      timeline.push({
        type: "WEATHER",
        subLabel: "WEATHER & HIGHLIGHTS",
        text: `${timeInfo.defaultTagline}`,
      });
    }

    DEFAULT_PROMOS.forEach((promo) => {
      timeline.push({
        type: "PROMO",
        subLabel: "SPECIAL OFFER",
        text: promo,
      });
    });

    return timeline;
  }, [location, userName, weather, timeInfo]);

  const [activeIndex, setActiveIndex] = useState(0);
  const currentItem = rotationalTimeline[activeIndex] || rotationalTimeline[0];

  const translateY = useSharedValue(0);
  const opacity = useSharedValue(1);

  const rotateToNextTitle = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % rotationalTimeline.length);
    translateY.value = 15;
    opacity.value = 0;
    translateY.value = withTiming(0, { duration: ANIMATION_DURATION_MS });
    opacity.value = withTiming(1, { duration: ANIMATION_DURATION_MS });
  }, [rotationalTimeline.length]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    let animationTimer: NodeJS.Timeout;

    const timer = setInterval(() => {
      translateY.value = withTiming(-15, { duration: ANIMATION_DURATION_MS });
      opacity.value = withTiming(0, { duration: ANIMATION_DURATION_MS });

      animationTimer = setTimeout(() => {
        rotateToNextTitle();
      }, ANIMATION_DURATION_MS);
    }, ROTATION_INTERVAL_MS);

    return () => {
      clearInterval(timer);
      if (animationTimer) clearTimeout(animationTimer);
    };
  }, [rotateToNextTitle, translateY, opacity]);

  const animatedTitleStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
    opacity: opacity.value,
  }));

  const handleHeaderPress = useCallback(() => {
    Vibration.vibrate(30);
    setBottomSheetVisible(true);
  }, []);

  const handleNotificationPress = useCallback(() => {
    Vibration.vibrate(30);
    if (onNotificationPress) onNotificationPress();
  }, [onNotificationPress]);

  return (
    <>
      <View style={styles.container}>
        {/* Left Frame Area: Main Premium Ticker Header */}
        <Pressable
          style={styles.contentFrame}
          onPress={handleHeaderPress}
          android_ripple={{ color: theme.colors.primary[50], borderless: false }}
        >
          <View style={styles.subLabelRow}>
            <Text style={styles.subLabel}>{currentItem.subLabel}</Text>
            {weather && (
              <View style={[styles.weatherPill, { backgroundColor: weatherInfo.bg }]}>
                <Ionicons
                  name={weatherInfo.iconName}
                  size={12}
                  color={weatherInfo.color}
                />
                <Text style={[styles.weatherPillText, { color: weatherInfo.color }]}>
                  {weather.temperature}°C
                </Text>
              </View>
            )}
          </View>

          <Animated.View style={[styles.titleWrapper, animatedTitleStyle]}>
            {currentItem.type === "LOCATION" && (
              <Ionicons
                name="location"
                size={18}
                color={theme.colors.primary[500]}
                style={styles.iconSpacer}
              />
            )}

            {currentItem.type === "WEATHER" && (
              <Ionicons
                name={weatherInfo.iconName}
                size={18}
                color={weatherInfo.color}
                style={styles.iconSpacer}
              />
            )}

            <Text
              numberOfLines={1}
              style={[
                styles.mainTitle,
                (currentItem.type === "PROMO" || currentItem.type === "WEATHER") &&
                styles.promoHighlight,
              ]}
            >
              {currentItem.text}
            </Text>

            <Ionicons
              name="chevron-down"
              size={14}
              color={theme.colors.text.secondary}
              style={styles.chevronSpacer}
            />
          </Animated.View>
        </Pressable>

        {/* Right Frame Area: Persistent Premium Notification Button */}
        {wantNotification && <Pressable
          onPress={handleNotificationPress}
          style={({ pressed }) => [
            styles.notificationButton,
            pressed && styles.pressed,
          ]}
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
        </Pressable>}


      </View>

      {/* Premium Bottom Sheet Info Modal */}
      <Modal
        visible={bottomSheetVisible}
        transparent
        animationType="slide"
        statusBarTranslucent
        onRequestClose={() => setBottomSheetVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <Pressable
            style={styles.modalOverlayPressable}
            onPress={() => setBottomSheetVisible(false)}
          />
          <View style={styles.bottomSheetContainer}>
            {/* Sheet Handle */}
            <View style={styles.handleBar} />

            <View style={styles.sheetHeader}>
              <View style={styles.sheetHeaderTitleRow}>
                <Ionicons
                  name="sparkles"
                  size={20}
                  color={theme.colors.primary[500]}
                />
                <Text style={styles.sheetTitle}>Today&apos;s Info &amp; Highlights</Text>
              </View>

              <Pressable
                onPress={() => setBottomSheetVisible(false)}
                style={styles.closeSheetButton}
              >
                <Ionicons
                  name="close"
                  size={20}
                  color={theme.colors.text.secondary}
                />
              </Pressable>
            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.sheetScrollContent}
            >
              {/* Weather & Greeting Highlight Card */}
              <View
                style={[
                  styles.highlightCard,
                  { backgroundColor: weatherInfo.bg },
                ]}
              >
                <View style={styles.highlightHeaderRow}>
                  <View
                    style={[
                      styles.weatherIconCircle,
                      { backgroundColor: theme.colors.surface.primary },
                    ]}
                  >
                    <Ionicons
                      name={weatherInfo.iconName}
                      size={26}
                      color={weatherInfo.color}
                    />
                  </View>

                  <View style={styles.highlightHeaderText}>
                    <Text style={styles.greetingTitle}>
                      {timeInfo.greeting}, {userName || "Explorer"} 👋
                    </Text>
                    <Text
                      style={[
                        styles.weatherBadgeText,
                        { color: weatherInfo.color },
                      ]}
                    >
                      {weatherInfo.title}
                      {weather?.temperature ? ` · ${weather.temperature}°C` : ""}
                    </Text>
                  </View>
                </View>

                <View style={styles.recommendationBox}>
                  <Ionicons
                    name="restaurant-outline"
                    size={16}
                    color={theme.colors.text.primary}
                    style={styles.recommendationIcon}
                  />
                  <Text style={styles.recommendationText}>
                    {weatherInfo.recommendation}
                  </Text>
                </View>
              </View>

              {/* Delivery Address Section */}
              <View style={styles.infoSectionCard}>
                <View style={styles.sectionHeaderRow}>
                  <View style={styles.sectionIconWrap}>
                    <Ionicons
                      name="location-outline"
                      size={18}
                      color={theme.colors.primary[500]}
                    />
                  </View>
                  <Text style={styles.sectionTitleText}>Delivering To</Text>
                </View>

                <Text style={styles.addressFullText} numberOfLines={2}>
                  {location || "Select your delivery location"}
                </Text>

                <Pressable
                  onPress={() => {
                    setBottomSheetVisible(false);
                    if (onLocationPress) onLocationPress();
                  }}
                  style={styles.changeAddressButton}
                >
                  <Ionicons
                    name="navigate-outline"
                    size={16}
                    color={theme.colors.primary[500]}
                  />
                  <Text style={styles.changeAddressButtonText}>
                    Change Delivery Address
                  </Text>
                </Pressable>
              </View>

              {/* Special Offers Section */}
              <View style={styles.infoSectionCard}>
                <View style={styles.sectionHeaderRow}>
                  <View style={styles.sectionIconWrap}>
                    <Ionicons
                      name="gift-outline"
                      size={18}
                      color={theme.colors.primary[500]}
                    />
                  </View>
                  <Text style={styles.sectionTitleText}>Active Offers & Specials</Text>
                </View>

                <View style={styles.offersList}>
                  {DEFAULT_PROMOS.map((promo, idx) => (
                    <View key={idx} style={styles.offerItemRow}>
                      <Ionicons
                        name="checkmark-circle"
                        size={16}
                        color={theme.colors.primary[500]}
                        style={styles.offerCheckmarkIcon}
                      />
                      <Text style={styles.offerItemText}>{promo}</Text>
                    </View>
                  ))}
                </View>
              </View>
            </ScrollView>

            <Pressable
              onPress={() => setBottomSheetVisible(false)}
              style={styles.sheetDoneButton}
            >
              <Text style={styles.sheetDoneButtonText}>Got It</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </>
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
    borderBottomLeftRadius: theme.radius.xl ?? 24,
    borderBottomRightRadius: theme.radius.xl ?? 24,
  },
  contentFrame: {
    flex: 1,
    marginRight: theme.spacing[3],
    height: 48,
    justifyContent: "center",
  },
  subLabelRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 2,
  },
  subLabel: {
    fontFamily: theme.typography.family.medium,
    fontSize: 10,
    color: theme.colors.text.secondary,
    letterSpacing: 0.8,
    textTransform: "uppercase",
    marginRight: theme.spacing[2],
  },
  weatherPill: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 6,
    paddingVertical: 1.5,
    borderRadius: theme.radius.full,
    gap: 4,
  },
  weatherPillText: {
    fontSize: 10,
    fontFamily: theme.typography.family.semiBold,
  },
  titleWrapper: {
    flexDirection: "row",
    alignItems: "center",
    height: 24,
  },
  iconSpacer: {
    marginRight: 6,
  },
  chevronSpacer: {
    marginLeft: 4,
  },
  mainTitle: {
    fontFamily: theme.typography.family.bold,
    fontSize: 15,
    color: theme.colors.text.primary,
    maxWidth: "85%",
  },
  promoHighlight: {
    color: theme.colors.primary[500],
    fontSize: 14,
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
    ...theme.shadow.sm,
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

  /* Modal Bottom Sheet Styles */
  modalBackdrop: {
    flex: 1,
    backgroundColor: theme.colors.overlay.dark ?? "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  modalOverlayPressable: {
    flex: 1,
  },
  bottomSheetContainer: {
    backgroundColor: theme.colors.surface.primary,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: theme.spacing[5],
    paddingTop: theme.spacing[3],
    paddingBottom: theme.spacing[6],
    maxHeight: "82%",
    maxWidth: 640,
    width: "100%",
    alignSelf: "center",
    ...theme.shadow.lg,
  },
  handleBar: {
    width: 38,
    height: 4,
    borderRadius: 2,
    backgroundColor: theme.colors.border.medium ?? "#D1D5DB",
    alignSelf: "center",
    marginBottom: theme.spacing[3],
  },
  sheetHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: theme.spacing[4],
  },
  sheetHeaderTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing[2],
  },
  sheetTitle: {
    fontFamily: theme.typography.family.bold,
    fontSize: theme.typography.size.lg,
    color: theme.colors.text.primary,
  },
  closeSheetButton: {
    padding: theme.spacing[1],
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.surface.secondary ?? "#F3F4F6",
  },
  sheetScrollContent: {
    paddingBottom: theme.spacing[4],
    gap: theme.spacing[4],
  },
  highlightCard: {
    borderRadius: theme.radius.lg,
    padding: theme.spacing[4],
    borderWidth: 1,
    borderColor: theme.colors.border.light,
  },
  highlightHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: theme.spacing[3],
  },
  weatherIconCircle: {
    width: 46,
    height: 46,
    borderRadius: 23,
    justifyContent: "center",
    alignItems: "center",
    marginRight: theme.spacing[3],
    ...theme.shadow.sm,
  },
  highlightHeaderText: {
    flex: 1,
  },
  greetingTitle: {
    fontFamily: theme.typography.family.bold,
    fontSize: theme.typography.size.base,
    color: theme.colors.text.primary,
  },
  weatherBadgeText: {
    fontFamily: theme.typography.family.semiBold,
    fontSize: theme.typography.size.sm,
    marginTop: 2,
  },
  recommendationBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: theme.colors.surface.primary,
    borderRadius: theme.radius.md,
    padding: theme.spacing[3],
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: theme.colors.border.light,
  },
  recommendationIcon: {
    marginRight: 6,
    marginTop: 2,
  },
  recommendationText: {
    flex: 1,
    fontFamily: theme.typography.family.medium,
    fontSize: theme.typography.size.sm,
    color: theme.colors.text.primary,
    lineHeight: theme.typography.lineHeight.sm ?? 18,
  },
  infoSectionCard: {
    backgroundColor: theme.colors.surface.secondary,
    borderRadius: theme.radius.lg,
    padding: theme.spacing[4],
    borderWidth: 1,
    borderColor: theme.colors.border.light,
  },
  sectionHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: theme.spacing[2],
  },
  sectionIconWrap: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: theme.colors.primary[50],
    justifyContent: "center",
    alignItems: "center",
    marginRight: theme.spacing[2],
  },
  sectionTitleText: {
    fontFamily: theme.typography.family.semiBold,
    fontSize: theme.typography.size.sm,
    color: theme.colors.text.secondary,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  addressFullText: {
    fontFamily: theme.typography.family.medium,
    fontSize: theme.typography.size.base,
    color: theme.colors.text.primary,
    lineHeight: theme.typography.lineHeight.base ?? 20,
    marginBottom: theme.spacing[3],
  },
  changeAddressButton: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: theme.spacing[1],
    paddingVertical: theme.spacing[1],
    paddingHorizontal: theme.spacing[3],
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.primary[50],
  },
  changeAddressButtonText: {
    fontFamily: theme.typography.family.semiBold,
    fontSize: theme.typography.size.xs ?? 12,
    color: theme.colors.primary[500],
  },
  offersList: {
    gap: theme.spacing[2],
  },
  offerItemRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  offerCheckmarkIcon: {
    marginRight: 8,
  },
  offerItemText: {
    fontFamily: theme.typography.family.medium,
    fontSize: theme.typography.size.sm,
    color: theme.colors.text.primary,
  },
  sheetDoneButton: {
    width: "100%",
    height: theme.button.height.md,
    borderRadius: theme.button.radius,
    backgroundColor: theme.colors.primary[500],
    justifyContent: "center",
    alignItems: "center",
    marginTop: theme.spacing[2],
  },
  sheetDoneButtonText: {
    color: theme.colors.text.inverse,
    fontFamily: theme.typography.family.bold,
    fontSize: theme.typography.size.base,
  },
});
