// OnboardingScreen.tsx
import React, { useCallback, useMemo, useRef, useState } from 'react';
import {
  FlatList,
  Image,
  ListRenderItemInfo,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Dimensions,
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
  active: boolean;
}

const Dot = React.memo(({ active }: DotProps) => (
  <View style={[styles.dot, active && styles.dotActive]} />
));
Dot.displayName = 'Dot';

interface PaginationProps {
  data: OnboardingItem[];
  activeIndex: number;
}

const Pagination = React.memo(({ data, activeIndex }: PaginationProps) => (
  <View style={styles.pagination}>
    {data.map((item, index) => (
      <Dot key={item.id} active={index === activeIndex} />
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
  const listRef = useRef<FlatList<OnboardingItem>>(null);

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
    router.replace("/(auth)/login");
  }, [currentIndex, isLastPage, router, scrollToIndex]);

  const onMomentumScrollEnd = useCallback(
    (e: NativeSyntheticEvent<NativeScrollEvent>) => {
      const index = Math.round(e.nativeEvent.contentOffset.x / SCREEN_WIDTH);
      setCurrentIndex(index);
    },
    []
  );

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

      <FlatList
        ref={listRef}
        data={ONBOARDING_DATA}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        horizontal
        pagingEnabled
        bounces={false}
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={onMomentumScrollEnd}
        getItemLayout={getItemLayout}
        removeClippedSubviews
        initialNumToRender={1}
        maxToRenderPerBatch={2}
        windowSize={3}
      />

      <View style={styles.footer}>
        <Pagination data={ONBOARDING_DATA} activeIndex={currentIndex} />

        <View style={styles.ctaButton}>
          <Pressable
            style={styles.ctaInner}
            onPress={handleNext}
            accessibilityRole="button"
            accessibilityLabel={isLastPage ? 'Get started' : 'Next'}
          >
            <Text style={styles.ctaText}>
              {isLastPage ? 'Get Started' : 'Next'}
            </Text>
          </Pressable>
        </View>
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
    width: 8,
    borderRadius: radius.full,
    backgroundColor: colors.primary[200],
  },
  dotActive: {
    width: 22,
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
  ctaInner: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  ctaText: {
    fontFamily: typography.family.semiBold,
    fontSize: typography.size.base,
    color: colors.text.inverse,
  },
});
