import { describe, it, expect, vi } from "vitest";

/**
 * Animation config regression tests for the shared motion system.
 *
 * We cannot run real Reanimated animations in a node test environment (they
 * require the native worklets/UI thread). Instead we mock
 * `react-native-reanimated` with chainable builder spies that RECORD how each
 * signature animation is configured. That lets us assert the brand motion
 * contract — durations, easing curves and initial values — so a future edit
 * that silently changes the "feel" (or drops a builder call) fails loudly.
 */

// A chainable builder spy. Every fluent call (.duration/.easing/.withInitialValues)
// records its argument and returns the same recorder so the chain continues.
function createBuilder(kind: string) {
  const record: {
    kind: string;
    duration?: number;
    easing?: unknown;
    initialValues?: unknown;
  } = { kind };

  const builder: any = {
    __record: record,
    duration(ms: number) {
      record.duration = ms;
      return builder;
    },
    easing(fn: unknown) {
      record.easing = fn;
      return builder;
    },
    withInitialValues(values: unknown) {
      record.initialValues = values;
      return builder;
    },
  };

  return builder;
}

// Track easing invocations so we can distinguish the two curves.
const easingBezier = vi.fn((...args: number[]) => ({ __easing: "bezier", args }));

vi.mock("react-native-reanimated", () => {
  return {
    // `Animated.View` is only referenced structurally; a stub is fine.
    default: { View: "Animated.View" },
    FadeIn: { duration: (ms: number) => createBuilder("FadeIn").duration(ms) },
    FadeOut: { duration: (ms: number) => createBuilder("FadeOut").duration(ms) },
    LinearTransition: {
      duration: (ms: number) => createBuilder("LinearTransition").duration(ms),
    },
    Easing: {
      bezier: easingBezier,
    },
  };
});

// Import AFTER the mock is registered so the module builds against our spies.
const ContainerModule = await import("@/components/layout/Container");

// Shape recorded by our chainable builder spies (see the mock above).
type RecordedBuilder = {
  __record: {
    kind: string;
    duration?: number;
    easing?: unknown;
    initialValues?: unknown;
  };
};

const { BRAND_MOTION } = ContainerModule;
const signatureEntering = ContainerModule.signatureEntering as unknown as RecordedBuilder;
const signatureExiting = ContainerModule.signatureExiting as unknown as RecordedBuilder;
const signatureLayout = ContainerModule.signatureLayout as unknown as RecordedBuilder;

describe("BRAND_MOTION tokens", () => {
  it("exposes the tuned enter/exit/layout durations", () => {
    expect(BRAND_MOTION.duration.enter).toBe(380);
    expect(BRAND_MOTION.duration.exit).toBe(260);
    expect(BRAND_MOTION.duration.layout).toBe(320);
  });

  it("keeps a positive vertical travel distance for the slide", () => {
    expect(BRAND_MOTION.distance).toBe(16);
    expect(BRAND_MOTION.distance).toBeGreaterThan(0);
  });

  it("exits faster than it enters (premium asymmetric timing)", () => {
    expect(BRAND_MOTION.duration.exit).toBeLessThan(BRAND_MOTION.duration.enter);
  });

  it("defines both easing curves via Easing.bezier", () => {
    expect(BRAND_MOTION.easing.standard).toBeDefined();
    expect(BRAND_MOTION.easing.exit).toBeDefined();
    expect(easingBezier).toHaveBeenCalled();
  });
});

describe("signatureEntering", () => {
  it("is configured with the enter duration", () => {
    expect(signatureEntering.__record.kind).toBe("FadeIn");
    expect(signatureEntering.__record.duration).toBe(BRAND_MOTION.duration.enter);
  });

  it("applies the standard easing curve", () => {
    expect(signatureEntering.__record.easing).toBe(BRAND_MOTION.easing.standard);
  });

  it("starts hidden and slid down, so it fades + slides up into place", () => {
    const initial = signatureEntering.__record.initialValues as {
      opacity: number;
      transform: { translateY: number }[];
    };
    expect(initial.opacity).toBe(0);
    expect(initial.transform[0].translateY).toBe(BRAND_MOTION.distance);
  });
});

describe("signatureExiting", () => {
  it("is configured with the exit duration and easing", () => {
    expect(signatureExiting.__record.kind).toBe("FadeOut");
    expect(signatureExiting.__record.duration).toBe(BRAND_MOTION.duration.exit);
    expect(signatureExiting.__record.easing).toBe(BRAND_MOTION.easing.exit);
  });
});

describe("signatureLayout", () => {
  it("is configured with the layout duration and standard easing", () => {
    expect(signatureLayout.__record.kind).toBe("LinearTransition");
    expect(signatureLayout.__record.duration).toBe(BRAND_MOTION.duration.layout);
    expect(signatureLayout.__record.easing).toBe(BRAND_MOTION.easing.standard);
  });
});
