import React, { createContext, useContext, useRef, useState } from "react";
import { Animated, NativeSyntheticEvent, NativeScrollEvent } from "react-native";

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