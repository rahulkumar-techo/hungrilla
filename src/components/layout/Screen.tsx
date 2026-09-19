import { ReactNode, useCallback, useMemo, useRef } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  RefreshControlProps,
  ScrollView,
  ScrollViewProps,
  StyleProp,
  View,
  ViewStyle,
} from "react-native";
import { Edge, SafeAreaView } from "react-native-safe-area-context";
import { theme } from "@/themes";
import { useDeviceType } from "@/hooks/useDeviceType";

import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { useFocusEffect } from "expo-router";
import {
  setTabBarHidden,
  showTabBarImmediately,
} from "@/store/tabBarVisibility";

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
   */
  overlay?: ReactNode;
  refreshControl?: React.ReactElement<RefreshControlProps>;
  /** Center content with responsive max-width on tablet/desktop */
  centerContentOnTablet?: boolean;
};

const DEFAULT_SAFE_AREA: Edge[] = ["top"];
const KEYBOARD_AVOIDING_STYLE = { flex: 1 };

export default function Screen({
  children,
  scroll = false,
  keyboard = true,
  safeArea = DEFAULT_SAFE_AREA,
  backgroundColor = theme.colors.background.primary,
  style,
  contentContainerStyle,
  stickyHeaderIndices,
  scrollProps,
  horizontalPadding,
  trackTabBarOnScroll = true,
  overlay,
  refreshControl,
  centerContentOnTablet = false,
}: ScreenProps) {
  const lastOffset = useRef(0);
  const isHidden = useRef(false);
  const { isSmallMobile, isTablet, isDesktop } = useDeviceType();

  // Instantly reveal tab bar on screen focus
  useFocusEffect(
    useCallback(() => {
      showTabBarImmediately();
      isHidden.current = false;
    }, [])
  );

  // Dynamic wrapper choice
  const Container =
    scroll && keyboard
      ? KeyboardAwareScrollView
      : scroll
        ? ScrollView
        : View;

  // Responsive default padding based on device class
  const defaultPadding = useMemo(() => {
    if (isSmallMobile) return 8;
    if (isTablet) return 20;
    if (isDesktop) return 24;
    return theme.layout.screenPadding;
  }, [isSmallMobile, isTablet, isDesktop]);

  const padding =
    typeof horizontalPadding === "number"
      ? horizontalPadding
      : horizontalPadding === false
        ? 0
        : defaultPadding;

  // Tablet content constraint styles
  const tabletConstraint = useMemo<ViewStyle | undefined>(() => {
    if (centerContentOnTablet && (isTablet || isDesktop)) {
      return {
        maxWidth: isDesktop ? 960 : 720,
        width: "100%",
        alignSelf: "center",
      };
    }
    return undefined;
  }, [centerContentOnTablet, isTablet, isDesktop]);

  // Unify default layout styles based on wrapper type
  const containerStyle = useMemo<StyleProp<ViewStyle>>(
    () => [
      { paddingHorizontal: padding },
      scroll ? { flexGrow: 1 } : { flex: 1 },
      tabletConstraint,
      contentContainerStyle,
    ],
    [padding, scroll, tabletConstraint, contentContainerStyle]
  );

  const userOnScroll = scrollProps?.onScroll;

  // Scroll tracking driven by Reanimated single source of truth
  const handleScroll = useCallback<NonNullable<ScrollViewProps["onScroll"]>>(
    (event) => {
      if (trackTabBarOnScroll) {
        const currentOffset = event.nativeEvent.contentOffset.y;
        const diff = currentOffset - lastOffset.current;

        if (currentOffset <= 0) {
          showTabBarImmediately();
          isHidden.current = false;
        } else if (Math.abs(diff) >= 10) {
          if (diff > 0 && !isHidden.current) {
            setTabBarHidden(true);
            isHidden.current = true;
          } else if (diff < 0 && isHidden.current) {
            setTabBarHidden(false);
            isHidden.current = false;
          }
        }
        lastOffset.current = currentOffset;
      }
      userOnScroll?.(event);
    },
    [trackTabBarOnScroll, userOnScroll]
  );

  // Fallback props only injected if scrolling
  const scrollSpecificProps = useMemo(
    () =>
      scroll
        ? {
            keyboardShouldPersistTaps: "handled" as const,
            showsVerticalScrollIndicator: false,
            stickyHeaderIndices,
            scrollEventThrottle: 16,
            refreshControl,
            ...scrollProps,
            onScroll: handleScroll,
          }
        : {},
    [scroll, stickyHeaderIndices, refreshControl, scrollProps, handleScroll]
  );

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
      <KeyboardAvoidingView
        style={KEYBOARD_AVOIDING_STYLE}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        {content}
      </KeyboardAvoidingView>
    ) : (
      content
    );

  return (
    <SafeAreaView
      edges={safeArea}
      style={[{ flex: 1, backgroundColor }, style]}
    >
      {wrappedContent}
      {overlay}
    </SafeAreaView>
  );
}