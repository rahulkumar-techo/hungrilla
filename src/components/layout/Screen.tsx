import { ReactNode } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, ScrollViewProps, StyleProp, View, ViewStyle } from "react-native";
import { Edge, SafeAreaView } from "react-native-safe-area-context";
import { theme } from "@/themes";

import {
  KeyboardAwareScrollView,
} from "react-native-keyboard-controller";
import { useTabBarVisibility } from "@/context/TabBarVisibilityContext";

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
}: ScreenProps) {
  const tabBarCtx = useTabBarVisibility();

  // Dynamic wrapper choice 
  const Container =
  scroll && keyboard
    ? KeyboardAwareScrollView
    : scroll
    ? ScrollView
    : View;

  const padding = typeof horizontalPadding === "number"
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
      ...scrollProps,
      onScroll: handleScroll,
    }
  : {};

  const content = (
    <Container style={!scroll ? containerStyle : undefined} contentContainerStyle={scroll ? containerStyle : undefined} {...scrollSpecificProps}>
      {children}
    </Container>
  );

  // Clean wrap with conditional KeyboardAvoidingView
  return (
    <SafeAreaView edges={safeArea} style={[{ flex: 1, backgroundColor }, style]}>
      {keyboard ? (
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
          {content}
        </KeyboardAvoidingView>
      ) : (
        content
      )}
    </SafeAreaView>
  );
}