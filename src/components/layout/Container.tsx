import { ReactNode } from "react";
import { StyleProp, ViewStyle } from "react-native";
import Animated, {
  FadeIn,
  FadeOut,
  LinearTransition,
  Easing,
} from "react-native-reanimated";

/**
 * ── Brand Motion Tokens ──────────────────────────────────────
 * Centralizing these makes the animation feel consistent
 * everywhere it's used, and easy to tweak in one place if the
 * brand motion language evolves.
 */
const BRAND_MOTION = {
  duration: {
    enter: 380,
    exit: 260,
    layout: 320,
  },
  distance: 16, // px of vertical travel on enter/exit
  easing: {
    // A "premium" ease: fast start, long smooth settle.
    // Similar to Apple's / Linear's default easing curve.
    standard: Easing.bezier(0.22, 1, 0.36, 1),
    exit: Easing.bezier(0.4, 0, 1, 1),
  },
};

type ContainerProps = {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  entering?: ReturnType<typeof FadeIn.duration>;
  exiting?: ReturnType<typeof FadeOut.duration>;
  layout?: boolean;
};

// Signature enter: fade + slide up + gentle ease-out settle
const signatureEntering = FadeIn.duration(BRAND_MOTION.duration.enter)
  .easing(BRAND_MOTION.easing.standard)
  .withInitialValues({
    opacity: 0,
    transform: [{ translateY: BRAND_MOTION.distance }],
  } as any);

// Signature exit: fade + slide down slightly, quicker than enter
const signatureExiting = FadeOut.duration(BRAND_MOTION.duration.exit).easing(
  BRAND_MOTION.easing.exit
);

// Signature layout transition: smooth spring-like settle for
// reflows (list reordering, size changes, etc.)
const signatureLayout = LinearTransition.duration(
  BRAND_MOTION.duration.layout
).easing(BRAND_MOTION.easing.standard);

export default function Container({
  children,
  style,
  entering = signatureEntering,
  exiting = signatureExiting,
  layout = true,
}: ContainerProps) {
  return (
    <Animated.View
      entering={entering}
      exiting={exiting}
      layout={layout ? signatureLayout : undefined}
      style={style}
    >
      {children}
    </Animated.View>
  );
}

export { BRAND_MOTION, signatureEntering, signatureExiting, signatureLayout };