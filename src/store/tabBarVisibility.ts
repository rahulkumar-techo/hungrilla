import { makeMutable, withTiming, Easing } from "react-native-reanimated";

/**
 * GLOBAL TAB BAR VISIBILITY STATE (Reanimated UI-thread Shared Values)
 * 
 * Replaces Zustand (`ui.store.ts`) to avoid React re-renders on every scroll frame.
 * All state updates happen directly on the UI thread for 60/120 FPS animations.
 *
 * DUAL-SYSTEM ARCHITECTURE:
 * This shared value works alongside TabBarVisibilityContext (React Native Animated.Value).
 * CustomTabBar applies BOTH:
 *   - The outer Animated.View uses ctx.translateY (from Screen.onScroll)
 *   - The inner Animated.View uses tabBarProgress (from useHideOnScroll / useAnimatedTabVisibility)
 *
 * Because tabBarProgress is a module-level mutable, it survives login/logout cycles and
 * tab navigator remounts. If left at 1 (hidden), the tab bar stays invisible after login
 * until the app restarts. Always reset via showTabBarImmediately() when mounting the
 * tab navigator (see TabBarVisibilityProvider).
 */

/**
 * Normalized animation progress value:
 * 0.0 = Tab bar is fully visible (translateY = 0)
 * 1.0 = Tab bar is fully hidden (translateY = fullHeight)
 */
export const tabBarProgress = makeMutable(0);

/**
 * Tracks the intended target visibility state:
 * false = target is Visible
 * true  = target is Hidden
 * 
 * Used to avoid restarting `withTiming` if an animation is already in flight toward the same destination.
 */
export const tabBarHiddenTarget = makeMutable<boolean>(false);

/**
 * Smoothly animates the tab bar visibility on the UI thread.
 * 
 * @param hidden - `true` to hide the tab bar, `false` to show it.
 * 
 * Performance Note: If the requested `hidden` state matches `tabBarHiddenTarget.value`,
 * this function immediately no-ops so `withTiming` is never interrupted or restarted unnecessarily.
 */
export function setTabBarHidden(hidden: boolean) {
  "worklet";
  // No-op if we are already targeting this requested state
  if (tabBarHiddenTarget.value === hidden) {
    return;
  }

  tabBarHiddenTarget.value = hidden;

  // Animate progress smoothly over 320ms with custom cubic-bezier easing
  tabBarProgress.value = withTiming(hidden ? 1 : 0, {
    duration: 320,
    easing: Easing.bezier(0.2, 0.8, 0.2, 1),
  });
}

/**
 * Instantly snaps the tab bar back to visible without any animation delay.
 * Typically invoked when the user scrolls back to the very top of a screen (y <= 0).
 */
export function showTabBarImmediately() {
  "worklet";
  tabBarHiddenTarget.value = false;
  tabBarProgress.value = 0;
}
