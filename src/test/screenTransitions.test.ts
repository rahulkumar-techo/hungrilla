import { describe, it, expect } from "@jest/globals";

import {
  screenTransition as screenTransitionRaw,
  fadeTransition as fadeTransitionRaw,
} from "@/lib/screenTransitions";
import { theme } from "@/themes";

/**
 * These tests lock down the app-wide navigation transition config.
 *
 * `screenTransition` / `fadeTransition` are plain option objects spread into
 * every expo-router Stack. If any of these values silently change (wrong
 * animation name, timing drift, lost back-swipe gesture, transparent
 * background causing a white flash), navigation feel breaks across the whole
 * app but nothing throws — so we assert the contract explicitly here.
 */

// The exported options are typed as a broad Stack options union that doesn't
// statically expose the native-stack fields we assert on. Read them through a
// narrow shape for the tests (the runtime values are what we care about).
type TransitionShape = {
  animation?: string;
  headerShown?: boolean;
  gestureEnabled?: boolean;
  animationDuration?: number;
  contentStyle?: { backgroundColor?: string };
};

const screenTransition = screenTransitionRaw as TransitionShape;
const fadeTransition = fadeTransitionRaw as TransitionShape;

// Animation names accepted by react-native-screens. Keep this in sync with the
// StackAnimation union; a typo would only surface as a broken transition.
const VALID_STACK_ANIMATIONS: readonly string[] = [
  "default",
  "flip",
  "simple_push",
  "none",
  "fade",
  "slide_from_right",
  "slide_from_left",
  "slide_from_bottom",
  "fade_from_bottom",
  "ios_from_right",
  "ios_from_left",
];

describe("screenTransition", () => {
  it("uses a native horizontal slide", () => {
    expect(screenTransition.animation).toBe("slide_from_right");
  });

  it("uses a valid react-native-screens animation name", () => {
    expect(VALID_STACK_ANIMATIONS).toContain(screenTransition.animation);
  });

  it("hides the default header", () => {
    expect(screenTransition.headerShown).toBe(false);
  });

  it("keeps the interactive back-swipe gesture enabled", () => {
    expect(screenTransition.gestureEnabled).toBe(true);
  });

  it("has a positive, finite animation duration", () => {
    const duration = screenTransition.animationDuration;
    expect(typeof duration).toBe("number");
    expect(duration).toBeGreaterThan(0);
    expect(Number.isFinite(duration)).toBe(true);
  });

  it("pins the transition duration to the tuned value (guards timing drift)", () => {
    expect(screenTransition.animationDuration).toBe(150);
  });

  it("paints a solid themed background during the transition (no white flash)", () => {
    const contentStyle = screenTransition.contentStyle;
    expect(contentStyle).toBeDefined();
    expect(contentStyle?.backgroundColor).toBe(theme.colors.background.primary);
    // Must not be transparent, which is what causes the flash.
    expect(contentStyle?.backgroundColor).not.toBe("transparent");
    expect(contentStyle?.backgroundColor).toBeTruthy();
  });
});

describe("fadeTransition", () => {
  it("uses a fade animation", () => {
    expect(fadeTransition.animation).toBe("fade");
  });

  it("uses a valid react-native-screens animation name", () => {
    expect(VALID_STACK_ANIMATIONS).toContain(fadeTransition.animation);
  });

  it("inherits every non-animation option from screenTransition", () => {
    // Only `animation` should differ between the two presets.
    const { animation: _slideAnim, ...slideRest } = screenTransition;
    const { animation: _fadeAnim, ...fadeRest } = fadeTransition;
    expect(fadeRest).toEqual(slideRest);
  });

  it("keeps the same duration, gesture and background as the base transition", () => {
    expect(fadeTransition.animationDuration).toBe(
      screenTransition.animationDuration
    );
    expect(fadeTransition.gestureEnabled).toBe(screenTransition.gestureEnabled);
    expect(fadeTransition.contentStyle).toEqual(screenTransition.contentStyle);
  });
});
