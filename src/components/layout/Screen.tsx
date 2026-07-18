import { ReactNode } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, ScrollViewProps, StyleProp, View, ViewStyle } from "react-native";
import { Edge, SafeAreaView } from "react-native-safe-area-context";
import Animated from "react-native-reanimated";

import { signatureEntering, signatureExiting } from "@/components/layout/Container";
import { theme } from "@/themes";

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
  /**
   * Whether to play the shared premium content entrance animation (fade +
   * slide-up) when the screen mounts. On by default so every screen feels
   * consistent — including tab switches, which have no native stack
   * transition. Disable for screens that manage their own entrance.
   */
  animate?: boolean;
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
  animate = true,
}: ScreenProps) {
  // Dynamic wrapper choice 
  const Container = scroll ? ScrollView : View;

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

  // Fallback props only injected if scrolling
 const scrollSpecificProps = scroll
  ? {
      keyboardShouldPersistTaps: "handled" as const,
      showsVerticalScrollIndicator: false,
      stickyHeaderIndices,
      ...scrollProps,
    }
  : {};

  const content = (
    <Container style={!scroll ? containerStyle : undefined} contentContainerStyle={scroll ? containerStyle : undefined} {...scrollSpecificProps}>
      {children}
    </Container>
  );

  // Wrap the whole screen in the shared entrance/exit animation so navigation
  // (including tab switches) always has the same premium feel.
  const animatedWrapper = animate ? (
    <Animated.View
      style={{ flex: 1 }}
      entering={signatureEntering}
      exiting={signatureExiting}
    >
      {content}
    </Animated.View>
  ) : (
    content
  );

  // Clean wrap with conditional KeyboardAvoidingView
  return (
    <SafeAreaView edges={safeArea} style={[{ flex: 1, backgroundColor }, style]}>
      {keyboard ? (
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
          {animatedWrapper}
        </KeyboardAvoidingView>
      ) : (
        animatedWrapper
      )}
    </SafeAreaView>
  );
}