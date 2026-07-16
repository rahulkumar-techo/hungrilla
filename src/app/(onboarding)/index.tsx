// OnboardingScreen.tsx
import React, { useCallback, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  FlatList,
  Image,
  ImageSourcePropType,
  ListRenderItemInfo,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  StyleSheet,
  Text,
  View,
  ViewToken,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { theme } from '@/themes';
import { useUserStore } from '@/store/user.store';
import { ONBOARDING_DATA, OnboardingItem } from '@/features/onboarding/constants';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const { colors, spacing, radius, typography, shadow } = theme;


const VIEWABILITY_CONFIG = { viewAreaCoveragePercentThreshold: 60 };

/* -------------------------------------------------------------------------- */
/*                                Sub Components                              */
/* -------------------------------------------------------------------------- */

interface SlideProps {
  item: OnboardingItem;
}

const Slide = React.memo(({ item }: SlideProps) => (
  <View style={styles.slide}>
    <View style={styles.illustrationWrapper}>
      <Image
        source={item.image}
        style={styles.illustration}
        resizeMode="contain"
      />
    </View>

    <View style={styles.textWrapper}>
      <Text style={styles.title}>{item.title}</Text>
      <Text style={styles.description}>{item.description}</Text>
    </View>
  </View>
));
Slide.displayName = 'Slide';

interface DotProps {
  index: number;
  scrollX: Animated.Value;
}

const Dot = React.memo(({ index, scrollX }: DotProps) => {
  const inputRange = [
    (index - 1) * SCREEN_WIDTH,
    index * SCREEN_WIDTH,
    (index + 1) * SCREEN_WIDTH,
  ];

  const dotWidth = scrollX.interpolate({
    inputRange,
    outputRange: [8, 22, 8],
    extrapolate: 'clamp',
  });

  const opacity = scrollX.interpolate({
    inputRange,
    outputRange: [0.3, 1, 0.3],
    extrapolate: 'clamp',
  });

  return (
    <Animated.View
      style={[styles.dot, { width: dotWidth, opacity }]}
    />
  );
});
Dot.displayName = 'Dot';

interface PaginationProps {
  data: OnboardingItem[];
  scrollX: Animated.Value;
}

const Pagination = React.memo(({ data, scrollX }: PaginationProps) => (
  <View style={styles.pagination}>
    {data.map((item, index) => (
      <Dot key={item.id} index={index} scrollX={scrollX} />
    ))}
  </View>
));
Pagination.displayName = 'Pagination';

/* -------------------------------------------------------------------------- */
/*                                Main Screen                                 */
/* -------------------------------------------------------------------------- */

export default function OnboardingScreen() {
  const router = useRouter();
  const [currentIndex, setCurrentIndex] = useState(0);
  const scrollX = useRef(new Animated.Value(0)).current;
  const listRef = useRef<FlatList<OnboardingItem>>(null);
  const ctaScale = useRef(new Animated.Value(1)).current;
  

  const isLastPage = currentIndex === ONBOARDING_DATA.length - 1;

  const scrollToIndex = useCallback((index: number) => {
    listRef.current?.scrollToIndex({ index, animated: true });
  }, []);

  const handleNext = useCallback(() => {
    if (!isLastPage) {
      scrollToIndex(currentIndex + 1);
      return;
    }

    useUserStore.getState().completeOnboarding();
    router.replace('/home');
  }, [currentIndex, isLastPage, router, scrollToIndex]);

  const handlePressIn = useCallback(() => {
    Animated.spring(ctaScale, {
      toValue: 0.96,
      useNativeDriver: true,
      speed: 40,
      bounciness: 0,
    }).start();
  }, [ctaScale]);

  const handlePressOut = useCallback(() => {
    Animated.spring(ctaScale, {
      toValue: 1,
      useNativeDriver: true,
      speed: 40,
      bounciness: 6,
    }).start();
  }, [ctaScale]);

  const onScroll = useMemo(
    () =>
      Animated.event<NativeSyntheticEvent<NativeScrollEvent>>(
        [{ nativeEvent: { contentOffset: { x: scrollX } } }],
        { useNativeDriver: false }
      ),
    [scrollX]
  );

  const onViewableItemsChanged = useRef(
    ({ viewableItems }: { viewableItems: ViewToken[] }) => {
      const index = viewableItems[0]?.index;
      if (typeof index === 'number') {
        setCurrentIndex(index);
      }
    }
  ).current;

  const renderItem = useCallback(
    ({ item }: ListRenderItemInfo<OnboardingItem>) => <Slide item={item} />,
    []
  );

  const keyExtractor = useCallback((item: OnboardingItem) => item.id, []);

  const getItemLayout = useCallback(
    (_: ArrayLike<OnboardingItem> | null | undefined, index: number) => ({
      length: SCREEN_WIDTH,
      offset: SCREEN_WIDTH * index,
      index,
    }),
    []
  );

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <Pressable
        style={styles.skipButton}
        onPress={() => {
          useUserStore.getState().completeOnboarding();
          router.replace('/');
        }}
        hitSlop={12}
        accessibilityRole="button"
        accessibilityLabel="Skip onboarding"
      >
        <Text style={styles.skipText}>Skip</Text>
      </Pressable>

      <Animated.FlatList
        ref={listRef}
        data={ONBOARDING_DATA}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        horizontal
        pagingEnabled
        bounces={false}
        showsHorizontalScrollIndicator={false}
        onScroll={onScroll}
        scrollEventThrottle={16}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={VIEWABILITY_CONFIG}
        getItemLayout={getItemLayout}
        removeClippedSubviews
        initialNumToRender={1}
        maxToRenderPerBatch={2}
        windowSize={3}
      />

      <View style={styles.footer}>
        <Pagination data={ONBOARDING_DATA} scrollX={scrollX} />

        <Animated.View style={{ transform: [{ scale: ctaScale }] }}>
          <Pressable
            style={styles.ctaButton}
            onPress={handleNext}
            onPressIn={handlePressIn}
            onPressOut={handlePressOut}
            accessibilityRole="button"
            accessibilityLabel={isLastPage ? 'Get started' : 'Next'}
          >
            <Text style={styles.ctaText}>
              {isLastPage ? 'Get Started' : 'Next'}
            </Text>
          </Pressable>
        </Animated.View>
      </View>
    </SafeAreaView>
  );
}

/* -------------------------------------------------------------------------- */
/*                                  Styles                                    */
/* -------------------------------------------------------------------------- */

const ILLUSTRATION_SIZE = SCREEN_WIDTH * 0.72;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },

  /* Skip */
  skipButton: {
    position: 'absolute',
    top: spacing[4],
    right: spacing[5],
    zIndex: 10,
    paddingVertical: spacing[2],
    paddingHorizontal: spacing[2],
  },
  skipText: {
    fontFamily: typography.family.medium,
    fontSize: typography.size.sm,
    color: colors.text.tertiary,
  },

  /* Slide */
  slide: {
    width: SCREEN_WIDTH,
    flex: 1,
    justifyContent: 'flex-start',
    alignItems: 'center',
  },
  illustrationWrapper: {
    width: SCREEN_WIDTH,
    height: ILLUSTRATION_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing[10],
  },
  illustration: {
    width: ILLUSTRATION_SIZE,
    height: ILLUSTRATION_SIZE,
  },
  textWrapper: {
    marginTop: spacing[10],
    paddingHorizontal: spacing[7],
    alignItems: 'center',
  },
  title: {
    fontFamily: typography.family.bold,
    fontSize: typography.size['3xl'],
    lineHeight: typography.lineHeight['3xl'],
    color: colors.text.primary,
    textAlign: 'center',
    marginBottom: spacing[3],
  },
  description: {
    fontFamily: typography.family.regular,
    fontSize: typography.size.base,
    lineHeight: typography.lineHeight.base,
    color: colors.text.secondary,
    textAlign: 'center',
    maxWidth: 300,
  },

  /* Footer */
  footer: {
    paddingHorizontal: spacing[6],
    paddingBottom: spacing[6],
  },
  pagination: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing[2],
    marginBottom: spacing[6],
  },
  dot: {
    height: 8,
    borderRadius: radius.full,
    backgroundColor: colors.primary[500],
  },

  /* CTA */
  ctaButton: {
    height: theme.button.height.lg,
    borderRadius: theme.button.radius,
    backgroundColor: colors.primary[500],
    justifyContent: 'center',
    alignItems: 'center',
    ...shadow.sm,
  },
  ctaText: {
    fontFamily: typography.family.semiBold,
    fontSize: typography.size.base,
    color: colors.text.inverse,
  },
});