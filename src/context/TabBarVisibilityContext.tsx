import React, { createContext, useContext, useEffect, useRef, useState } from "react";
import { Animated, NativeSyntheticEvent, NativeScrollEvent } from "react-native";
import { showTabBarImmediately } from "@/store/tabBarVisibility";

type TabBarVisibilityContextType = {
  translateY: Animated.Value;
  onScroll: (event: NativeSyntheticEvent<NativeScrollEvent>) => void;
  show: () => void;
};

const TabBarVisibilityContext = createContext<TabBarVisibilityContextType | null>(null);

// ignore tiny jitters so it doesn't flicker on micro-scrolls
const SCROLL_THRESHOLD = 10;
const ANIMATION_DURATION = 220;

export function TabBarVisibilityProvider({
  children,
  tabBarHeight,
}: {
  children: React.ReactNode;
  tabBarHeight: number;
}) {
  const translateY = useState(() => new Animated.Value(0))[0];
  const lastOffset = useRef(0);
  const isHidden = useRef(false);

  useEffect(() => {
    showTabBarImmediately();
  }, []);

  // NOTE: There are two parallel tab-bar visibility systems in this codebase:
  // 1. This context + Screen.onScroll → updates a React Native Animated.Value
  // 2. tabBarProgress (Reanimated makeMutable) + useHideOnScroll → updates a UI-thread shared value
  //
  // System 2 is a global mutable that persists across login/logout and tab navigator
  // remounts. If the user hid the tab bar (e.g., scrolled down on Profile) and then
  // logged out/in, tabBarProgress stays at 1 (hidden) and the tab bar never reappears
  // until the app restarts. Resetting it here guarantees the tab bar starts visible
  // whenever the tab navigator mounts.
  const animateTo = (toValue: number, hidden: boolean) => {
    isHidden.current = hidden;
    Animated.timing(translateY, {
      toValue,
      duration: ANIMATION_DURATION,
      useNativeDriver: true,
    }).start();
  };

  const show = () => {
    if (isHidden.current) animateTo(0, false);
  };

  const onScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const currentOffset = event.nativeEvent.contentOffset.y;
    const diff = currentOffset - lastOffset.current;

    // always show when near the top
    if (currentOffset <= 0) {
      if (isHidden.current) animateTo(0, false);
      lastOffset.current = currentOffset;
      return;
    }

    if (Math.abs(diff) < SCROLL_THRESHOLD) return;

    if (diff > 0 && !isHidden.current) {
      // scrolling down -> hide
      animateTo(tabBarHeight, true);
    } else if (diff < 0 && isHidden.current) {
      // scrolling up -> show
      animateTo(0, false);
    }

    lastOffset.current = currentOffset;
  };

  return (
    <TabBarVisibilityContext.Provider value={{ translateY, onScroll, show }}>
      {children}
    </TabBarVisibilityContext.Provider>
  );
}

/**
 * Must be used within a TabBarVisibilityProvider.
 * Returns null (no-op) safely if used outside, so screens can be reused
 * outside the tab navigator without crashing.
 */
export function useTabBarVisibility() {
  return useContext(TabBarVisibilityContext);
}