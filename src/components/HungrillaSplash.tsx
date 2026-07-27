import React from 'react';
import { StyleSheet, View, Text, ViewStyle, TextStyle } from 'react-native';
import Animated, { useAnimatedStyle, interpolate, Extrapolation } from 'react-native-reanimated';

import { useSplashAnimation } from '@/hooks/usesplashanimation';
import { colors, typography, radius } from '@/themes';

interface SplashScreenProps {
  /** True once fonts/theme/auth/config are all ready. Splash won't exit before this AND the
   *  minimum choreography duration have both elapsed. */
  isAppReady: boolean;
  /** Fires the instant this layer has mounted, so RootLayout can safely hide the native splash. */
  onReadyToDisplay?: () => void;
  /** Fires after the exit animation has fully finished — safe point to unmount this component. */
  onAnimationComplete?: () => void;
}

const WORDMARK_WIDTH = 190; // measured width budget for "HUNGRILLA" at titleText size

export default function HungrillaSplash({
  isAppReady,
  onReadyToDisplay,
  onAnimationComplete,
}: SplashScreenProps): React.JSX.Element {
  const {
    leftSpoonX,
    leftSpoonRot,
    rightSpoonX,
    rightSpoonRot,
    mergeScale,
    shineOpacity,
    shineScale,
    containerX,
    revealWidth,
    textOpacity,
    textX,
    shimmerX,
    exitOpacity,
    exitScale,
  } = useSplashAnimation({ isAppReady, onReadyToDisplay, onAnimationComplete });

  const animatedLeftSpoon = useAnimatedStyle(() => ({
    transform: [
      { translateX: leftSpoonX.value },
      { rotate: `${leftSpoonRot.value}deg` },
      { scale: mergeScale.value },
    ],
  }));

  const animatedRightSpoon = useAnimatedStyle(() => ({
    transform: [
      { translateX: rightSpoonX.value },
      { rotate: `${rightSpoonRot.value}deg` },
      { scale: mergeScale.value },
    ],
  }));

  const animatedShine = useAnimatedStyle(() => ({
    opacity: shineOpacity.value,
    transform: [{ scale: shineScale.value }],
  }));

  const animatedContainer = useAnimatedStyle(() => ({
    opacity: exitOpacity.value,
    transform: [{ translateX: containerX.value }, { scale: exitScale.value }],
  }));

  // "Drawn out" wordmark: the reveal clip widens while text glides in and fades up,
  // instead of a flat opacity fade.
  const animatedRevealClip = useAnimatedStyle(() => ({
    width: interpolate(revealWidth.value, [0, 1], [0, WORDMARK_WIDTH], Extrapolation.CLAMP),
  }));

  const animatedText = useAnimatedStyle(() => ({
    opacity: textOpacity.value,
    transform: [{ translateX: textX.value }],
  }));

  const animatedShimmer = useAnimatedStyle(() => ({
    transform: [
      { translateX: interpolate(shimmerX.value, [-1, 2], [-WORDMARK_WIDTH, WORDMARK_WIDTH * 2]) },
      { rotate: '20deg' },
    ],
  }));

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.brandContainer, animatedContainer]}>
        {/* Phase 2: metallic shine burst at the point of impact */}
        <Animated.View style={[styles.shine, animatedShine]} />

        {/* Phase 1 + 2: crossed spoons */}
        <View style={styles.spoonWrapper}>
          <Animated.View style={[styles.spoon, animatedLeftSpoon]}>
            <View style={styles.spoonBowl} />
          </Animated.View>
          <Animated.View style={[styles.spoon, animatedRightSpoon]}>
            <View style={styles.spoonBowl} />
          </Animated.View>
        </View>

        {/* Phase 3: wordmark drawn out from behind the spoons */}
        <Animated.View style={[styles.revealClip, animatedRevealClip]}>
          <Animated.View style={[styles.textWrapper, animatedText]}>
            <Text style={styles.titleText} numberOfLines={1}>
              HUNGRI
              <Text style={styles.accentText}>LLA</Text>
            </Text>

            {/* Phase 4: shimmer sweep while the app finishes booting */}
            <Animated.View style={[styles.shimmer, animatedShimmer]} pointerEvents="none" />
          </Animated.View>
        </Animated.View>
      </Animated.View>
    </View>
  );
}

interface Styles {
  container: ViewStyle;
  brandContainer: ViewStyle;
  spoonWrapper: ViewStyle;
  spoon: ViewStyle;
  spoonBowl: ViewStyle;
  shine: ViewStyle;
  revealClip: ViewStyle;
  textWrapper: ViewStyle;
  titleText: TextStyle;
  accentText: TextStyle;
  shimmer: ViewStyle;
}

const styles = StyleSheet.create<Styles>({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  spoonWrapper: {
    width: 60,
    height: 60,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 5,
  },
  spoon: {
    position: 'absolute',
    width: 6,
    height: 44,
    backgroundColor: colors.text.primary,
    borderRadius: radius.full,
    alignItems: 'center',
  },
  spoonBowl: {
    position: 'absolute',
    top: -12,
    width: 18,
    height: 24,
    backgroundColor: colors.text.primary,
    borderRadius: radius.full,
  },
  shine: {
    position: 'absolute',
    width: 16,
    height: 16,
    borderRadius: radius.full,
    borderWidth: 2,
    borderColor: colors.primary[500],
    zIndex: 2,
  },
  revealClip: {
    marginLeft: 20,
    overflow: 'hidden',
    height: typography.lineHeight['4xl'],
    justifyContent: 'center',
  },
  textWrapper: {
    position: 'relative',
  },
  titleText: {
    fontSize: typography.size['4xl'],
    fontFamily: typography.family.bold,
    fontWeight: typography.weight.bold as TextStyle['fontWeight'],
    color: colors.text.primary,
    letterSpacing: 2,
  },
  accentText: {
    color: colors.primary[500],
  },
  shimmer: {
    position: 'absolute',
    top: -20,
    bottom: -20,
    width: 40,
    backgroundColor: colors.white,
    opacity: 0.35,
  },
});