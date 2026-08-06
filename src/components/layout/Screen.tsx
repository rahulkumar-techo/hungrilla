import { ReactNode, useCallback } from "react";
import { KeyboardAvoidingView, Platform, RefreshControlProps, ScrollView, ScrollViewProps, StyleProp, View, ViewStyle } from "react-native";
import { Edge, SafeAreaView } from "react-native-safe-area-context";
import { theme } from "@/themes";

import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { useTabBarVisibility } from "@/context/TabBarVisibilityContext";
import { useFocusEffect } from "expo-router";
import { setTabBarHidden } from "@/store/tabBarVisibility";

type ScreenProps = {
  children: ReactNode;
  scroll?: boolean;
  keyboard?: boolean;
  safeArea?: Edge[];
  backgroundColor?: string;
  style?: StyleProp<ViewStyle>;
  contentContainerStyle?: StyleProp<ViewStyle>;
  scrollProps?: ScrollViewProps;
  stickyHeaderIndices?: number[];
  horizontalPadding?: number | boolean;
  /** Hide/show the tab bar based on this screen's scroll. Only applies when `scroll` is true. Default: true */
  trackTabBarOnScroll?: boolean;
  /**
   * Content rendered as a sibling of the scrollable/keyboard-avoiding tree,
   * inside the SafeAreaView but OUTSIDE the padded container.
   * Use this to host @gorhom/bottom-sheet's <BottomSheet>, since it:
   *  - needs an unclipped, non-padded, non-transformed ancestor to measure/position against
   *  - manages its own keyboard avoidance (keyboardBehavior prop) and shouldn't be
   *    nested inside RN's <KeyboardAvoidingView>, which would fight it.
   *
   * If you're using <BottomSheetModal> instead, this isn't required (it portals via
   * BottomSheetModalProvider), but it's still a safe place to put it.
   */
  overlay?: ReactNode;
    // 2. Add structural support type definition for passing a Native RefreshControl element
  refreshControl?: React.ReactElement<RefreshControlProps>; 

};

export default function Screen({
  children,
  scroll = false,
  keyboard = true,
  safeArea = ["top"],
  backgroundColor = theme.colors.background.primary,
  style,
  contentContainerStyle,
  stickyHeaderIndices,
  scrollProps,
  horizontalPadding,
  trackTabBarOnScroll = true,
  overlay,
  refreshControl
}: ScreenProps) {
  const tabBarCtx = useTabBarVisibility();

  /**
   * BUG: Tab bar stayed hidden after navigating back to a tab screen
   * (e.g. Restaurant Detail -> back -> Home, or About -> back -> Profile).
   *
   * ROOT CAUSE:
   * The tab bar's visibility was controlled by TWO independent animation
   * systems that were never kept in sync:
   *
   *   1. TabBarVisibilityContext's `translateY` (React Native Animated.Value)
   *      - driven by Screen's onScroll handler
   *      - animates the OUTER wrapper in _layout.tsx (AnimatedTabBar)
   *
   *   2. `tabBarProgress` (Reanimated global shared value, module-level mutable)
   *      - driven by useAnimatedTabVisibility / useHideOnScroll
   *      - animates the INNER wrapper inside CustomTabBar.tsx
   *
   * When a screen was scrolled down, BOTH systems were set to "hidden".
   * But when navigating back to a tab screen, only `translateY` was reset
   * back to visible (via ctx.show() on focus) — `tabBarProgress` is a
   * module-level global that persists across navigation/unmounts, and
   * nothing was resetting it. So the outer wrapper said "visible" while
   * the inner wrapper (the one actually rendering position) still said
   * "hidden" — net result: tab bar stayed invisible.
   *
   * FIX:
   * On every screen focus, reset BOTH systems, not just one:
   *   tabBarCtx?.show?.();     // resets translateY (System 1)
   *   setTabBarHidden(false);  // resets tabBarProgress (System 2)
   *
   * LONGER TERM:
   * Having two parallel visibility systems for the same UI element is a
   * recurring footgun — any future "hide tab bar" logic that only wires
   * up one system will reintroduce this bug. Should be consolidated into
   * a single Reanimated-driven system (tabBarProgress), with
   * TabBarVisibilityContext reduced to just exposing onScroll.
   */

  useFocusEffect(
    useCallback(() => {
      tabBarCtx?.show?.();       // System 1: translateY (outer wrapper)
      setTabBarHidden(false);    // System 2: tabBarProgress (inner wrapper)
    }, [tabBarCtx])
  );

  // Dynamic wrapper choice
  const Container =
    scroll && keyboard
      ? KeyboardAwareScrollView
      : scroll
        ? ScrollView
        : View;

  const padding =
    typeof horizontalPadding === "number"
      ? horizontalPadding
      : horizontalPadding === false
        ? 0
        : theme.layout.screenPadding;

  // Unify default layout styles based on wrapper type
  const containerStyle: StyleProp<ViewStyle> = [
    { paddingHorizontal: padding },
    scroll ? { flexGrow: 1 } : { flex: 1 },
    contentContainerStyle,
  ];

  // Compose tab-bar scroll tracking with any user-provided onScroll
  const handleScroll: ScrollViewProps["onScroll"] = (event) => {
    if (trackTabBarOnScroll) {
      tabBarCtx?.onScroll(event);
    }
    scrollProps?.onScroll?.(event);
  };

  // Fallback props only injected if scrolling
  const scrollSpecificProps = scroll
    ? {
      keyboardShouldPersistTaps: "handled" as const,
      showsVerticalScrollIndicator: false,
      stickyHeaderIndices,
      scrollEventThrottle: 16,
      refreshControl, // 4. Inject the control instance straight into the scrolling properties dictionary object
      ...scrollProps,
      onScroll: handleScroll,
    }
    : {};

  const content = (
    <Container
      style={!scroll ? containerStyle : undefined}
      contentContainerStyle={scroll ? containerStyle : undefined}
      {...scrollSpecificProps}
    >
      {children}
    </Container>
  );

  // KeyboardAvoidingView only ever wraps the scrollable/content tree,
  // never the overlay slot — bottom sheets manage their own keyboard behavior
  // and shouldn't be pushed around by this.
  const wrappedContent =
    keyboard && !scroll ? (
      // Note: KeyboardAwareScrollView already handles keyboard avoidance itself
      // when scroll+keyboard are both true, so we skip double-wrapping in that case.
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        {content}
      </KeyboardAvoidingView>
    ) : (
      content
    );

  return (
    <SafeAreaView edges={safeArea} style={[{ flex: 1, backgroundColor }, style]}>
      {wrappedContent}
      {overlay}
    </SafeAreaView>
  );
}