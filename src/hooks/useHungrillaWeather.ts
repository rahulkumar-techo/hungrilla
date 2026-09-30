export interface WeatherStatus {
  temperature?: number;
  isRaining?: boolean;
  message: string;
  bannerColor: string;
}

export interface TimeOfDayInfo {
  greeting: string;
  subLabel: string;
  message: string;
  tagline: string;
  recommendation: string;
  iconName: "sunny-outline" | "restaurant-outline" | "cafe-outline" | "moon-outline";
  color: string;
  bg: string;
  bannerColor: string;
}

/**
 * Calculates current time of day greeting and food recommendation purely on device clock.
 * No external weather APIs or network requests needed.
 */
export function getTimeOfDayInfo(): TimeOfDayInfo {
  const hour = new Date().getHours();

  // Morning: 5:00 AM - 11:59 AM
  if (hour >= 5 && hour < 12) {
    return {
      greeting: "Good Morning",
      subLabel: "BREAKFAST SPECIALS",
      message: "Good Morning! Perfect time for fresh breakfast & hot chai 🥐☕",
      tagline: "Start your day with healthy breakfast, parathas & hot coffee ☕",
      recommendation: "Breakfast specials are live! Enjoy hot idli, dosas, parathas & coffee 🥐",
      iconName: "sunny-outline",
      color: "#D97706",
      bg: "#FEF3C7",
      bannerColor: "#FFFBEB",
    };
  }

  // Afternoon: 12:00 PM - 4:59 PM
  if (hour >= 12 && hour < 17) {
    return {
      greeting: "Good Afternoon",
      subLabel: "LUNCH SPECIALS",
      message: "Good Afternoon! Enjoy a satisfying lunch & cooling drinks 🍛🥗",
      tagline: "Time for a power lunch! Delicious thalis, biryani & bowls 🍲",
      recommendation: "Lunch is served! Order hot biryanis, curries, meals & cool drinks 🍛",
      iconName: "restaurant-outline",
      color: "#EA580C",
      bg: "#FFEDD5",
      bannerColor: "#FFF7ED",
    };
  }

  // Evening: 5:00 PM - 8:59 PM
  if (hour >= 17 && hour < 21) {
    return {
      greeting: "Good Evening",
      subLabel: "SNACKS & CHAI",
      message: "Good Evening! Time for crispy evening snacks & hot chai ☕🥪",
      tagline: "Evening cravings? Enjoy samosas, momos, rolls & fresh tea 🥪",
      recommendation: "Snack time! Treat yourself to crispy rolls, chaat, momos & tea ☕",
      iconName: "cafe-outline",
      color: "#0D9488",
      bg: "#CCFBF1",
      bannerColor: "#F0FDFA",
    };
  }

  // Night: 9:00 PM - 4:59 AM
  return {
    greeting: "Good Night",
    subLabel: "DINNER & CRAVINGS",
    message: "Late night cravings? Order hot dinner, pizza & desserts 🍕🍰",
    tagline: "Satisfy your late night cravings with comfort food & sweet treats 🍨",
    recommendation: "Late night kitchen open! Order piping hot pizzas, rolls & desserts 🍕",
    iconName: "moon-outline",
    color: "#7C3AED",
    bg: "#F3E8FF",
    bannerColor: "#FAF5FF",
  };
}

/**
 * Clean, synchronous time-of-day food highlight hook.
 * Replaces external Open-Meteo weather API with zero network overhead.
 */
export function useHungrillaWeather(_lat?: number, _lon?: number) {
  const timeInfo = getTimeOfDayInfo();

  return {
    weather: {
      message: timeInfo.message,
      bannerColor: timeInfo.bannerColor,
    },
    loading: false,
  };
}