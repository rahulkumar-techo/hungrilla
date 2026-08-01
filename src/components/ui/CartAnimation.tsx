import Ionicons from "@react-native-vector-icons/ionicons";
import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import { Animated, Dimensions, StyleSheet, Text, View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import ReanimatedView, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  Easing,
  withTiming,
} from "react-native-reanimated";

import { theme } from "@/themes";

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get("window");

const CART_SIZE = 60;
const EDGE_MARGIN = 14;
const TOP_BOUND = 70;
const BOTTOM_BOUND = SCREEN_H - CART_SIZE - 120;
const DEFAULT_LEFT = SCREEN_W - CART_SIZE - EDGE_MARGIN;
const DEFAULT_TOP = SCREEN_H * 0.6;

// Party-popper style palette — pink/purple/blue/gold/teal.
const CONFETTI_COLORS = ["#FF3D9A", "#8B5CF6", "#3B82F6", "#FFC93C", "#22D3EE", "#F97316"];
const PARTICLES_PER_BURST = 14;
const BURST_MIN_DISTANCE = 42;
const BURST_MAX_DISTANCE = 92;

type ConfettiShape = "circle" | "square" | "ribbon";

type ConfettiParticle = {
  id: number;
  cx: number;
  cy: number;
  dx: number; // final x offset from center
  dy: number; // final y offset from center (includes gravity drift)
  rotateDeg: number;
  size: number;
  color: string;
  shape: ConfettiShape;
  progress: Animated.Value;
};

export type CartAnimationRef = {
  /**
   * Manually fire a confetti burst (e.g. for a "buy now" flow that doesn't
   * go through the `count` prop). Not required for normal add-to-cart —
   * bursts fire automatically whenever `count` increases.
   */
  addItem: () => void;
};

type CartAnimationProps = {
  /** Total quantity of items currently in the cart. Bursts fire whenever this increases. */
  count: number;
  /** Called when the user taps (not drags) the floating cart button. */
  onPress?: () => void;
};

const clamp = (value: number, min: number, max: number) => {
  "worklet";
  return Math.min(Math.max(value, min), max);
};

let particleUid = 0;

const CartAnimation = forwardRef<CartAnimationRef, CartAnimationProps>(
  ({ count, onPress }, ref) => {
    // --- position (draggable, runs on the UI thread) ---
    const translateX = useSharedValue(DEFAULT_LEFT);
    const translateY = useSharedValue(DEFAULT_TOP);
    const startX = useSharedValue(DEFAULT_LEFT);
    const startY = useSharedValue(DEFAULT_TOP);

    // --- feedback animations ---
    const bump = useSharedValue(1);
    const wiggle = useSharedValue(0);
    const ringScale = useSharedValue(0);
    const ringOpacity = useSharedValue(0);
    const containerOpacity = useSharedValue(count > 0 ? 1 : 0);

    const [particles, setParticles] = useState<ConfettiParticle[]>([]);
    const prevCount = useRef(count);
    const isVisible = count > 0;

    // Fade the whole FAB in the first time an item lands in the cart.
    useEffect(() => {
      containerOpacity.value = withTiming(isVisible ? 1 : 0, { duration: 220 });
      // Reanimated shared values are stable; including them as React deps
      // triggers false immutability errors when assigning `.value`.
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isVisible]);

    const playLandingFeedback = useCallback(() => {
      bump.value = withSequence(
        withTiming(1.32, { duration: 130, easing: Easing.out(Easing.quad) }),
        withSpring(1, { damping: 6, stiffness: 190 }),
      );
      wiggle.value = withSequence(
        withTiming(-10, { duration: 60 }),
        withTiming(10, { duration: 110 }),
        withTiming(0, { duration: 90 }),
      );
      ringScale.value = 1;
      ringOpacity.value = 0.55;
      ringScale.value = withTiming(2.1, { duration: 480, easing: Easing.out(Easing.quad) });
      ringOpacity.value = withTiming(0, { duration: 480, easing: Easing.out(Easing.quad) });
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // --- confetti burst, fired from the cart's own current position ---
    const burstConfetti = useCallback(() => {
      const cx = translateX.value + CART_SIZE / 2;
      const cy = translateY.value + CART_SIZE / 2;
      const shapes: ConfettiShape[] = ["circle", "square", "ribbon"];

      const burst: ConfettiParticle[] = Array.from({ length: PARTICLES_PER_BURST }).map(() => {
        const angle = Math.random() * Math.PI * 2;
        const distance = BURST_MIN_DISTANCE + Math.random() * (BURST_MAX_DISTANCE - BURST_MIN_DISTANCE);
        return {
          id: particleUid++,
          cx,
          cy,
          dx: Math.cos(angle) * distance,
          dy: Math.sin(angle) * distance + 24, // slight downward gravity drift
          rotateDeg: Math.random() * 360 * (Math.random() > 0.5 ? 1 : -1),
          size: 6 + Math.random() * 7,
          color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
          shape: shapes[Math.floor(Math.random() * shapes.length)],
          progress: new Animated.Value(0),
        };
      });

      setParticles((prev) => [...prev, ...burst]);

      burst.forEach((p) => {
        Animated.timing(p.progress, {
          toValue: 1,
          duration: 620 + Math.random() * 220,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }).start(() => {
          setParticles((prev) => prev.filter((x) => x.id !== p.id));
        });
      });

      playLandingFeedback();
      // Reanimated `.value` reads intentionally sample the current UI-thread position.
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [playLandingFeedback]);

    // This is the actual fix: fire the burst directly off the count diff,
    // so no caller needs to invoke addItem() with button coordinates.
    useEffect(() => {
      if (count > prevCount.current) {
        burstConfetti();
      }
      prevCount.current = count;
    }, [count, burstConfetti]);

    useImperativeHandle(ref, () => ({ addItem: burstConfetti }), [burstConfetti]);

    // --- drag gesture (UI thread) ---
    const pan = Gesture.Pan()
      .onStart(() => {
        startX.value = translateX.value;
        startY.value = translateY.value;
      })
      .onUpdate((e) => {
        translateX.value = clamp(
          startX.value + e.translationX,
          EDGE_MARGIN,
          SCREEN_W - CART_SIZE - EDGE_MARGIN,
        );
        translateY.value = clamp(startY.value + e.translationY, TOP_BOUND, BOTTOM_BOUND);
      })
      .onEnd((e) => {
        const moved = Math.abs(e.translationX) + Math.abs(e.translationY);
        // Treat tiny movements as a tap rather than a drag.
        // (Deliberately no nested <Pressable> here — GestureDetector claims
        // the responder first, so a Pressable's onPress would never fire anyway.)
        if (moved < 6) {
          if (onPress) runOnJS(onPress)();
          return;
        }
        // Snap to whichever screen edge is nearer, like a real FAB.
        const snapLeft = translateX.value + CART_SIZE / 2 < SCREEN_W / 2;
        translateX.value = withSpring(
          snapLeft ? EDGE_MARGIN : SCREEN_W - CART_SIZE - EDGE_MARGIN,
          { damping: 16, stiffness: 160 },
        );
      });

    const cartStyle = useAnimatedStyle(() => ({
      opacity: containerOpacity.value,
      transform: [
        { translateX: translateX.value },
        { translateY: translateY.value },
        { scale: bump.value },
        { rotate: `${wiggle.value}deg` },
      ],
    }));

    const ringStyle = useAnimatedStyle(() => ({
      opacity: ringOpacity.value,
      transform: [
        { translateX: translateX.value },
        { translateY: translateY.value },
        { scale: ringScale.value },
      ],
    }));

    return (
      <>
        {/* Confetti burst, sits above everything, ignores touches */}
        <View style={StyleSheet.absoluteFill} pointerEvents="none">
          {particles.map((p) => (
            <ConfettiPiece key={p.id} particle={p} />
          ))}
        </View>

        {/* Pulse ring shown when a burst fires */}
        <ReanimatedView.View pointerEvents="none" style={[styles.ring, ringStyle]} />

        {/* The draggable cart FAB */}
        <GestureDetector gesture={pan}>
          <ReanimatedView.View style={[styles.fab, cartStyle]}>
            <Ionicons name="cart" size={26} color={theme.colors.white} onPress={onPress} />
            {count > 0 && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{count > 99 ? "99+" : count}</Text>
              </View>
            )}
          </ReanimatedView.View>
        </GestureDetector>
      </>
    );
  },
);

CartAnimation.displayName = "CartAnimation";

function getShapeStyle(shape: ConfettiShape, size: number) {
  switch (shape) {
    case "circle":
      return { width: size, height: size, borderRadius: size / 2 };
    case "square":
      return { width: size, height: size, borderRadius: 2 };
    case "ribbon":
    default:
      return { width: size * 0.45, height: size * 1.8, borderRadius: 2 };
  }
}

function ConfettiPiece({ particle }: { particle: ConfettiParticle }) {
  const { cx, cy, dx, dy, rotateDeg, size, color, shape, progress } = particle;

  const translateX = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [cx, cx + dx],
  });
  const translateY = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [cy, cy + dy],
  });
  const scale = progress.interpolate({
    inputRange: [0, 0.15, 1],
    outputRange: [0.2, 1, 0.5],
  });
  const opacity = progress.interpolate({
    inputRange: [0, 0.1, 0.75, 1],
    outputRange: [0, 1, 1, 0],
  });
  const rotate = progress.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", `${rotateDeg}deg`],
  });

  return (
    <Animated.View
      style={[
        styles.particle,
        getShapeStyle(shape, size),
        {
          backgroundColor: color,
          transform: [{ translateX }, { translateY }, { scale }, { rotate }],
          opacity,
        },
      ]}
    />
  );
}

const styles = StyleSheet.create({
  fab: {
    position: "absolute",
    top: 0,
    left: 0,
    width: CART_SIZE,
    height: CART_SIZE,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.primary[500],
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 8,
    zIndex: 50,
  },

  ring: {
    position: "absolute",
    top: 0,
    left: 0,
    width: CART_SIZE,
    height: CART_SIZE,
    borderRadius: theme.radius.full,
    borderWidth: 2,
    borderColor: theme.colors.primary[500],
    zIndex: 40,
  },

  badge: {
    position: "absolute",
    top: -4,
    right: -4,
    minWidth: 22,
    height: 22,
    paddingHorizontal: 5,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.danger[500],
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: theme.colors.white,
  },

  badgeText: {
    color: theme.colors.white,
    fontSize: 11,
    fontFamily: theme.typography.family.bold,
  },

  particle: {
    position: "absolute",
    zIndex: 60,
  },
});

export default CartAnimation;
