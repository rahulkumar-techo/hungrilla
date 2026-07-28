import { useAnimatedStyle } from "react-native-reanimated";
import { tabBarProgress } from "@/store/tabBarVisibility";

/**
 * Custom Reanimated style hook that converts global `tabBarProgress` (0..1)
 * into hardware-accelerated animated styles (`translateY` and `opacity`).
 * 
 * @param fullHeight - The total height of the tab bar including safe area bottom inset.
 * @returns Reanimated animated style object to apply to `<Animated.View>` tab container.
 */
export function useAnimatedTabVisibility(fullHeight: number) {
  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
        {
          // Slide down off-screen by fullHeight when hidden (progress = 1)
          translateY: tabBarProgress.value * fullHeight,
        },
      ],
      // Fade out opacity smoothly as tab bar slides down
      opacity: 1 - tabBarProgress.value,
    };
  });

  return animatedStyle;
}