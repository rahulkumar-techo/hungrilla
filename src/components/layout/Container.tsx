import { ReactNode, useMemo } from "react";
import { StyleProp, StyleSheet, View, ViewStyle } from "react-native";
import {
  Easing,
  FadeIn,
  FadeOut,
  LinearTransition,
} from "react-native-reanimated";
import { useDeviceType } from "@/hooks/useDeviceType";
import { theme } from "@/themes";

const BRAND_MOTION = {
  duration: {
    enter: 380,
    exit: 380,
    layout: 320,
  },
  distance: 16,
  easing: {
    standard: Easing.bezier(0.22, 1, 0.36, 1),
    exit: Easing.bezier(0.22, 1, 0.36, 1),
  },
};

const signatureEntering = FadeIn.duration(BRAND_MOTION.duration.enter)
  .easing(BRAND_MOTION.easing.standard)
  .withInitialValues({
    opacity: 0,
    transform: [{ translateY: BRAND_MOTION.distance }],
  } as any);

const signatureExiting = FadeOut.duration(BRAND_MOTION.duration.exit).easing(
  BRAND_MOTION.easing.exit
);

const signatureLayout = LinearTransition.duration(
  BRAND_MOTION.duration.layout
).easing(BRAND_MOTION.easing.standard);

type ContainerProps = {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  /** Disable max-width centering constraint on tablets */
  fluid?: boolean;
  maxWidth?: number;
};

export default function Container({
  children,
  style,
  fluid = false,
  maxWidth,
}: ContainerProps) {
  const { isTablet, isDesktop } = useDeviceType();

  const containerStyle = useMemo<StyleProp<ViewStyle>>(() => {
    if (fluid || (!isTablet && !isDesktop)) {
      return [styles.base, style];
    }

    const effectiveMaxWidth =
      maxWidth ?? (isDesktop ? 960 : theme.layout.maxWidth ?? 720);

    return [
      styles.base,
      {
        maxWidth: effectiveMaxWidth,
        width: "100%",
        alignSelf: "center" as const,
      },
      style,
    ];
  }, [fluid, isTablet, isDesktop, maxWidth, style]);

  return <View style={containerStyle}>{children}</View>;
}

const styles = StyleSheet.create({
  base: {
    width: "100%",
  },
});

export { BRAND_MOTION, signatureEntering, signatureExiting, signatureLayout };
