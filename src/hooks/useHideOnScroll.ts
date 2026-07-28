import {
  useAnimatedScrollHandler,
  useSharedValue,
} from "react-native-reanimated";
import {
  setTabBarHidden,
  showTabBarImmediately,
} from "@/store/tabBarVisibility";

export interface UseHideOnScrollOptions {
  /** Accumulated scroll distance in downward direction required to hide tab bar (default: 90px) */
  hideThreshold?: number;
  /** Accumulated scroll distance in upward direction required to show tab bar (default: 50px) */
  showThreshold?: number;
  /** Minimum per-frame delta (in px) required to process scroll event and ignore finger jitter (default: 3px) */
  jitterThreshold?: number;
}

/**
 * Custom Reanimated worklet hook to show/hide the tab bar based on user scroll behavior.
 * 
 * Features:
 * - Runs 100% on the UI thread via `useAnimatedScrollHandler`
 * - Direction Locking & Accumulation: direction reversals reset the distance accumulator so small wobbles don't trigger state changes
 * - Momentum Jitter Filter: widens jitter filter 1.5x during fling deceleration to prevent flicker
 * - Over-scroll Guard: ignores rubber-band elastic bounces past content boundaries
 * - Short Content Guard: disables hiding on screens with content height < 1.15x screen layout height
 * - Top Snap: instantly reveals tab bar when scrolled to top boundary (y <= 0)
 */
export function useHideOnScroll(options?: UseHideOnScrollOptions) {
  const hideThreshold = options?.hideThreshold ?? 90;
  const showThreshold = options?.showThreshold ?? 50;
  const jitterThreshold = options?.jitterThreshold ?? 3;

  // UI-thread tracking state across scroll events
  const lastY = useSharedValue(0);
  const direction = useSharedValue<"up" | "down" | null>(null);
  const distance = useSharedValue(0);
  const isMomentum = useSharedValue(false);

  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (event) => {
      const y = event.contentOffset.y;
      const contentHeight = event.contentSize.height;
      const layoutHeight = event.layoutMeasurement.height;

      // 1. INSTANT SNAP VISIBLE AT TOP
      // Matching LinkedIn / Instagram / YouTube behavior when reaching the top boundary
      if (y <= 0) {
        showTabBarImmediately();
        lastY.value = y;
        direction.value = null;
        distance.value = 0;
        return;
      }

      // 2. RUBBER-BAND OVERSCROLL GUARD
      // Ignore elastic bottom overscroll on iOS / Android bounce effects
      if (layoutHeight > 0 && y + layoutHeight > contentHeight) {
        return;
      }

      // 3. SHORT CONTENT GUARD
      // Do not hide the tab bar if the scroll container doesn't have significant content (< 1.15x viewport)
      if (layoutHeight > 0 && contentHeight < layoutHeight * 1.15) {
        return;
      }

      // 4. MOMENTUM-AWARE JITTER FILTERING
      const delta = y - lastY.value;
      const effectiveJitter = isMomentum.value
        ? jitterThreshold * 1.5 // Widen filter ~1.5x during momentum fling deceleration to avoid direction flips
        : jitterThreshold;

      // Ignore minor finger micro-movements
      if (Math.abs(delta) < effectiveJitter) {
        lastY.value = y;
        return;
      }

      const currentDirection = delta > 0 ? "down" : "up";

      // 5. DIRECTION LOCKING & ACCUMULATED DISTANCE HYSTERESIS
      // Reset distance accumulator if user changes scroll direction mid-scroll
      if (direction.value !== currentDirection) {
        direction.value = currentDirection;
        distance.value = 0;
      }

      distance.value += Math.abs(delta);

      // 6. TRIGGER VISIBILITY CHANGES BASED ON ACCUMULATED DISTANCE THRESHOLDS
      if (currentDirection === "down" && distance.value >= hideThreshold) {
        setTabBarHidden(true);
        distance.value = 0;
      } else if (currentDirection === "up" && distance.value >= showThreshold) {
        setTabBarHidden(false);
        distance.value = 0;
      }

      lastY.value = y;
    },

    // Track scroll gesture phases to dynamically adjust jitter filter
    onBeginDrag: () => {
      isMomentum.value = false;
    },
    onMomentumBegin: () => {
      isMomentum.value = true;
    },
    onMomentumEnd: () => {
      isMomentum.value = false;
    },
  });

  return scrollHandler;
}