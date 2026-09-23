/**
 * HomeScreenBannerAnimations.tsx
 *
 * Swiggy-style dynamic animated promo banner for Hungrilla.
 * Serves as the unified top colored band for Header, SearchBar, Filters,
 * and the animated promo banner, keeping a shared common background that
 * dynamically reflects the active food deal.
 */

import React, { useEffect, useState, useRef, memo, useCallback } from 'react'
import {
  LayoutChangeEvent,
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native'
import Svg, { Circle, Ellipse, Path, Rect } from 'react-native-svg'
import { LinearGradient } from 'expo-linear-gradient'
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated'


const BANNER_HEIGHT = 155

const SPRING_CONFIG = { damping: 12, stiffness: 110, mass: 0.8 }

const GRADIENT_START = { x: 0.5, y: 0 }
const GRADIENT_END = { x: 0.5, y: 1 }
const GRADIENT_LOCATIONS = [0, 0.12, 0.84, 1] as const

// ---------------------------------------------------------------------------
// High-Quality Food SVG Icons
// ---------------------------------------------------------------------------
const PizzaIcon = memo(function PizzaIcon() {
  return (
    <Svg viewBox="0 0 100 100" width="100%" height="100%">
      <Path d="M50 8 L92 82 A48 48 0 0 1 8 82 Z" fill="#F2B33D" />
      <Path d="M50 8 L92 82 A48 48 0 0 1 8 82 Z" fill="none" stroke="#D89425" strokeWidth={3} />
      <Path d="M14 74 A44 44 0 0 1 86 74" fill="#E8C46B" stroke="#D2A94C" strokeWidth={2} />
      <Circle cx={42} cy={52} r={7} fill="#D8452B" />
      <Circle cx={62} cy={42} r={6} fill="#D8452B" />
      <Circle cx={55} cy={66} r={6.5} fill="#D8452B" />
      <Circle cx={34} cy={66} r={5} fill="#6E9C4A" />
      <Circle cx={66} cy={60} r={4.5} fill="#6E9C4A" />
      <Circle cx={50} cy={36} r={4.5} fill="#6E9C4A" />
    </Svg>
  );
});

const BurgerIcon = memo(function BurgerIcon() {
  return (
    <Svg viewBox="0 0 100 100" width="100%" height="100%">
      <Path d="M18 44 Q50 18 82 44 L82 50 L18 50 Z" fill="#E3A544" />
      <Ellipse cx={50} cy={44} rx={26} ry={4} fill="#F2C878" opacity={0.7} />
      <Rect x={16} y={52} width={68} height={8} rx={4} fill="#7FA84A" />
      <Rect x={16} y={61} width={68} height={10} rx={4} fill="#B23A2E" />
      <Rect x={16} y={72} width={68} height={9} rx={4} fill="#8A5A32" />
      <Path d="M16 82 Q50 96 84 82 L84 87 Q50 100 16 87 Z" fill="#D68A3C" />
      <Circle cx={34} cy={30} r={1.8} fill="#F6E7C8" />
      <Circle cx={50} cy={26} r={1.8} fill="#F6E7C8" />
      <Circle cx={66} cy={30} r={1.8} fill="#F6E7C8" />
      <Circle cx={42} cy={34} r={1.8} fill="#F6E7C8" />
      <Circle cx={58} cy={34} r={1.8} fill="#F6E7C8" />
    </Svg>
  );
});

const BiryaniIcon = memo(function BiryaniIcon() {
  return (
    <Svg viewBox="0 0 100 100" width="100%" height="100%">
      <Path d="M14 52 Q50 40 86 52 L80 78 Q50 88 20 78 Z" fill="#C97B2E" />
      <Path d="M14 52 Q50 40 86 52 Q50 64 14 52 Z" fill="#EFC27A" />
      <Ellipse cx={38} cy={48} rx={3} ry={1.6} fill="#B54A2A" />
      <Ellipse cx={55} cy={45} rx={3} ry={1.6} fill="#B54A2A" />
      <Ellipse cx={63} cy={52} rx={3} ry={1.6} fill="#5C8A3C" />
      <Ellipse cx={45} cy={53} rx={3} ry={1.6} fill="#D8A62E" />
      <Ellipse cx={30} cy={53} rx={3} ry={1.6} fill="#5C8A3C" />
      <Path d="M12 52 Q50 66 88 52 L86 56 Q50 70 14 56 Z" fill="#B5691F" />
    </Svg>
  );
});

const DessertIcon = memo(function DessertIcon() {
  return (
    <Svg viewBox="0 0 100 100" width="100%" height="100%">
      <Rect x={30} y={52} width={40} height={34} rx={4} fill="#6B3A22" />
      <Rect x={30} y={52} width={40} height={10} fill="#8A4E2C" />
      <Path d="M28 52 Q50 20 72 52 Q50 44 28 52 Z" fill="#F2C6D8" />
      <Circle cx={50} cy={30} r={7} fill="#E8536E" />
      <Rect x={47} y={16} width={4} height={12} rx={2} fill="#6B8A4A" />
      <Ellipse cx={50} cy={86} rx={22} ry={4} fill="#4A2716" opacity={0.4} />
    </Svg>
  );
});

const DrinkIcon = memo(function DrinkIcon() {
  return (
    <Svg viewBox="0 0 100 100" width="100%" height="100%">
      <Path d="M30 22 L70 22 L64 88 Q50 94 36 88 Z" fill="#F2A93C" />
      <Path d="M30 22 L70 22 L67 38 L33 38 Z" fill="#F8D080" />
      <Rect x={46} y={4} width={6} height={26} rx={3} fill="#E85C4A" transform="rotate(12 49 17)" />
      <Rect x={34} y={50} width={6} height={6} rx={1.5} fill="#FFFFFF" opacity={0.85} />
      <Rect x={46} y={60} width={6} height={6} rx={1.5} fill="#FFFFFF" opacity={0.7} />
      <Rect x={38} y={70} width={6} height={6} rx={1.5} fill="#FFFFFF" opacity={0.6} />
    </Svg>
  );
});

const RollIcon = memo(function RollIcon() {
  return (
    <Svg viewBox="0 0 100 100" width="100%" height="100%">
      <Ellipse cx={50} cy={50} rx={18} ry={42} fill="#E8B04A" transform="rotate(70 50 50)" />
      <Ellipse
        cx={50}
        cy={50}
        rx={18}
        ry={42}
        fill="none"
        stroke="#C98A2E"
        strokeWidth={3}
        transform="rotate(70 50 50)"
      />
      <Ellipse cx={30} cy={60} rx={9} ry={20} fill="#F4D89A" transform="rotate(70 30 60)" />
      <Circle cx={42} cy={42} r={3} fill="#6E9C4A" />
      <Circle cx={55} cy={52} r={3} fill="#D8452B" />
      <Circle cx={48} cy={62} r={3} fill="#6E9C4A" />
    </Svg>
  );
});

// ---------------------------------------------------------------------------
// Deals Data Definition
// ---------------------------------------------------------------------------
interface PromoItem {
  id: string
  tag: string
  headline: string
  subheadline: string
  badge: string
  cta: string
  bgGradient: [string, string, ...string[]]
  gradientColors: [string, string, string, string]
  accentColor: string
  badgeColor: string
  badgeTextColor: string
  IconComponent: React.ComponentType
}

const DEALS: PromoItem[] = [
  {
    id: 'pizza',
    tag: '🍕 HOTTEST DEAL',
    headline: 'FLAT 50% OFF',
    subheadline: 'Wood-fired gourmet pizzas',
    badge: '50% OFF',
    cta: 'Order Pizza',
    bgGradient: ['#FFE9D6', '#FFD8B8', '#FFF3E8'],
    gradientColors: ['rgba(255, 255, 255, 0.35)', '#FFE9D6', '#FFD8B8', 'rgba(255, 255, 255, 0)'],
    accentColor: '#E64A19',
    badgeColor: '#D8452B',
    badgeTextColor: '#FFFFFF',
    IconComponent: PizzaIcon,
  },
  {
    id: 'burger',
    tag: '🍔 JUICY SAVINGS',
    headline: 'UP TO 40% OFF',
    subheadline: 'Smash burgers & loaded fries',
    badge: '40% OFF',
    cta: 'Grab Burgers',
    bgGradient: ['#FFF0D4', '#FFE2A8', '#FFF7E8'],
    gradientColors: ['rgba(255, 255, 255, 0.35)', '#FFF0D4', '#FFE2A8', 'rgba(255, 255, 255, 0)'],
    accentColor: '#D97706',
    badgeColor: '#E3A544',
    badgeTextColor: '#FFFFFF',
    IconComponent: BurgerIcon,
  },
  {
    id: 'biryani',
    tag: '🍚 ROYAL FEAST',
    headline: 'FLAT ₹150 OFF',
    subheadline: 'Dum cooked authentic biryani',
    badge: '₹150 OFF',
    cta: 'Taste Biryani',
    bgGradient: ['#FFF3E0', '#FFE0B2', '#FFF8F0'],
    gradientColors: ['rgba(255, 255, 255, 0.35)', '#FFF3E0', '#FFE0B2', 'rgba(255, 255, 255, 0)'],
    accentColor: '#C97B2E',
    badgeColor: '#B5691F',
    badgeTextColor: '#FFFFFF',
    IconComponent: BiryaniIcon,
  },
  {
    id: 'dessert',
    tag: '🍰 SWEET DELIGHTS',
    headline: 'BUY 1 GET 1 FREE',
    subheadline: 'Cheesecakes, brownies & more',
    badge: 'BOGO',
    cta: 'Treat Yourself',
    bgGradient: ['#FCE4EC', '#F8BBD0', '#FFF0F5'],
    gradientColors: ['rgba(255, 255, 255, 0.35)', '#FCE4EC', '#F8BBD0', 'rgba(255, 255, 255, 0)'],
    accentColor: '#C2185B',
    badgeColor: '#E8536E',
    badgeTextColor: '#FFFFFF',
    IconComponent: DessertIcon,
  },
  {
    id: 'drinks',
    tag: '🥤 CHILLED SIPS',
    headline: 'FREE BEVERAGE',
    subheadline: 'On all orders above ₹299',
    badge: 'FREE BEV',
    cta: 'Claim Drink',
    bgGradient: ['#FFF8E1', '#FFECB3', '#FFFDF5'],
    gradientColors: ['rgba(255, 255, 255, 0.35)', '#FFF8E1', '#FFECB3', 'rgba(255, 255, 255, 0)'],
    accentColor: '#FB8C00',
    badgeColor: '#FB8C00',
    badgeTextColor: '#FFFFFF',
    IconComponent: DrinkIcon,
  },
  {
    id: 'roll',
    tag: '🌯 KATHI ROLLS',
    headline: 'FLAT ₹100 OFF',
    subheadline: 'Crispy rolls & loaded wraps',
    badge: '₹100 OFF',
    cta: 'Order Rolls',
    bgGradient: ['#FFEFE6', '#FFD8C2', '#FFF5EE'],
    gradientColors: ['rgba(255, 255, 255, 0.35)', '#FFEFE6', '#FFD8C2', 'rgba(255, 255, 255, 0)'],
    accentColor: '#E65100',
    badgeColor: '#E65100',
    badgeTextColor: '#FFFFFF',
    IconComponent: RollIcon,
  },
]

// ---------------------------------------------------------------------------
// Sparkle Star Component
// ---------------------------------------------------------------------------
const Sparkle = memo(function Sparkle({ style, color = '#FF6B00' }: { style?: object; color?: string }) {
  const rot = useSharedValue(0)

  useEffect(() => {
    rot.value = withRepeat(
      withTiming(360, { duration: 4000, easing: Easing.linear }),
      -1,
      false
    )
  }, [rot])

  const anim = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rot.value}deg` }],
  }))

  return (
    <Animated.View style={[styles.sparkle, style, anim]} pointerEvents="none">
      <Svg viewBox="0 0 20 20" width={14} height={14}>
        <Path
          d="M10 0 L12.5 7.5 L20 10 L12.5 12.5 L10 20 L7.5 12.5 L0 10 L7.5 7.5 Z"
          fill={color}
          opacity={0.8}
        />
      </Svg>
    </Animated.View>
  )
})

// ---------------------------------------------------------------------------
// Main Animated Banner Component
// ---------------------------------------------------------------------------
export interface HomeScreenBannerAnimationsProps {
  children?: React.ReactNode;
  onBannerPress?: () => void;
  style?: StyleProp<ViewStyle>;
  onLayout?: (event: LayoutChangeEvent) => void;
}

const HomeScreenBannerAnimations: React.FC<HomeScreenBannerAnimationsProps> = ({
  children,
  onBannerPress,
  style,
  onLayout,
}) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const isTransitioning = useRef(false);

  // Transition animation values
  const contentScale = useSharedValue(1);
  const contentOpacity = useSharedValue(1);
  const iconScale = useSharedValue(1);
  const iconRotate = useSharedValue(0);
  const iconBob = useSharedValue(0);
  const badgeScale = useSharedValue(1);

  // Animate in entrance for the new deal
  const animateIn = useCallback(() => {
    contentScale.value = withSpring(1, SPRING_CONFIG);
    contentOpacity.value = withTiming(1, { duration: 250 });

    iconScale.value = withSequence(
      withTiming(0.2, { duration: 0 }),
      withSpring(1, { damping: 9, stiffness: 120, mass: 0.75 })
    );
    iconRotate.value = withSequence(
      withTiming(-18, { duration: 0 }),
      withSpring(0, { damping: 10, stiffness: 100 })
    );

    badgeScale.value = withSequence(
      withTiming(0.1, { duration: 0 }),
      withSpring(1, { damping: 10, stiffness: 140 })
    );

    iconBob.value = withRepeat(
      withSequence(
        withTiming(-5, { duration: 1100, easing: Easing.inOut(Easing.sin) }),
        withTiming(4, { duration: 1100, easing: Easing.inOut(Easing.sin) }),
        withTiming(0, { duration: 800, easing: Easing.inOut(Easing.sin) })
      ),
      -1,
      false
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Run initial animation after the first paint frame to avoid competing with screen transition
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      animateIn();
    });
    return () => cancelAnimationFrame(frame);
  }, [animateIn]);

  // Auto-slide loop every 3.2 seconds
  useEffect(() => {
    let slideTimeout: ReturnType<typeof setTimeout> | undefined;

    const timer = setInterval(() => {
      if (isTransitioning.current) return;
      isTransitioning.current = true;

      // Scale & fade out
      contentScale.value = withTiming(0.88, { duration: 200, easing: Easing.in(Easing.quad) });
      contentOpacity.value = withTiming(0, { duration: 200, easing: Easing.in(Easing.quad) });
      iconScale.value = withTiming(0.4, { duration: 200, easing: Easing.in(Easing.quad) });
      badgeScale.value = withTiming(0.2, { duration: 180 });

      slideTimeout = setTimeout(() => {
        setActiveIndex((prev) => (prev + 1) % DEALS.length);
        isTransitioning.current = false;
        animateIn();
      }, 220);
    }, 3200);

    return () => {
      clearInterval(timer);
      if (slideTimeout) clearTimeout(slideTimeout);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [animateIn]);

  const currentDeal = DEALS[activeIndex];
  const Icon = currentDeal.IconComponent;

  // Animated styles
  const animContentStyle = useAnimatedStyle(() => ({
    opacity: contentOpacity.value,
    transform: [{ scale: contentScale.value }],
  }));

  const animIconStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: iconBob.value },
      { scale: iconScale.value },
      { rotate: `${iconRotate.value}deg` },
    ],
  }));

  const animBadgeStyle = useAnimatedStyle(() => ({
    transform: [{ scale: badgeScale.value }],
  }));

  



  return (
    <LinearGradient
      colors={currentDeal.gradientColors}
      locations={GRADIENT_LOCATIONS}
      start={GRADIENT_START}
      end={GRADIENT_END}
      style={[styles.wrapper, style]}
      onLayout={onLayout}
    >
      {/* Top children: Header, SearchBar, Filters covered by the ambient gradient */}
      {children}

      {/* Rotating Animated Promo Banner */}
      <Pressable
        onPress={onBannerPress}
        style={styles.promoContainer}
      >
        <View style={styles.promoContent}>
          {/* Left Section: Copywriting & CTA */}
          <Animated.View style={[styles.leftColumn, animContentStyle]}>
            {/* Offer Tag */}
            <View
              style={[
                styles.tagPill,
                { backgroundColor: 'rgba(255, 255, 255, 0.75)' },
              ]}
            >
              <Text style={[styles.tagText, { color: currentDeal.accentColor }]}>
                {currentDeal.tag}
              </Text>
            </View>

            {/* Bold Offer Headline */}
            <Text style={styles.headlineText} numberOfLines={1} adjustsFontSizeToFit>
              {currentDeal.headline}
            </Text>

            {/* Subtitle */}
            <Text style={styles.subText} numberOfLines={1}>
              {currentDeal.subheadline}
            </Text>

            {/* CTA Button */}
            <View
              style={[
                styles.ctaButton,
                { backgroundColor: currentDeal.accentColor },
              ]}
            >
              <Text style={styles.ctaButtonText}>{currentDeal.cta}</Text>
              <Text style={styles.ctaArrow}>›</Text>
            </View>
          </Animated.View>

          {/* Right Section: Hero Animated Food SVG & Floating Badge */}
          <View style={styles.rightColumn}>
            {/* Sparkles */}
            <Sparkle style={styles.sparkleTop} color={currentDeal.accentColor} />
            <Sparkle style={styles.sparkleBottom} color={currentDeal.accentColor} />

            {/* Floating Discount Badge */}
            <Animated.View
              style={[
                styles.floatingBadge,
                { backgroundColor: currentDeal.badgeColor },
                animBadgeStyle,
              ]}
            >
              <Text
                style={[
                  styles.floatingBadgeText,
                  { color: currentDeal.badgeTextColor },
                ]}
              >
                {currentDeal.badge}
              </Text>
            </Animated.View>

            {/* Hero SVG Icon */}
            <Animated.View style={[styles.heroIconWrap, animIconStyle]}>
              <Icon />
            </Animated.View>
          </View>

          {/* Bottom Carousel Indicator Dots */}
          <View style={styles.indicators}>
            {DEALS.map((deal, idx) => (
              <View
                key={deal.id}
                style={[
                  styles.dot,
                  idx === activeIndex && [
                    styles.activeDot,
                    { backgroundColor: currentDeal.accentColor },
                  ],
                ]}
              />
            ))}
          </View>
        </View>
      </Pressable>
    </LinearGradient>
  );
};

export default memo(HomeScreenBannerAnimations);

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
    paddingBottom: 6,
  },
  promoContainer: {
    width: '100%',
    height: BANNER_HEIGHT,
    marginTop: 4,
    marginBottom: 4,
    backgroundColor: 'transparent',
  },
  promoContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 4,
    paddingVertical: 8,
    position: 'relative',
  },
  leftColumn: {
    flex: 1.25,
    justifyContent: 'center',
    paddingRight: 6,
    zIndex: 5,
  },
  tagPill: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    marginBottom: 4,
  },
  tagText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  headlineText: {
    fontSize: 22,
    fontWeight: '900',
    color: '#161616',
    letterSpacing: 0.3,
    lineHeight: 26,
  },
  subText: {
    fontSize: 11.5,
    fontWeight: '600',
    color: '#5B5B5B',
    marginTop: 2,
    marginBottom: 8,
  },
  ctaButton: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  ctaButtonText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.3,
  },
  ctaArrow: {
    fontSize: 14,
    fontWeight: '900',
    color: '#FFFFFF',
    marginLeft: 3,
    lineHeight: 14,
  },
  rightColumn: {
    flex: 0.95,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  heroIconWrap: {
    width: 90,
    height: 90,
    shadowColor: '#1E0F00',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 5,
  },
  floatingBadge: {
    position: 'absolute',
    top: 0,
    right: 0,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
    zIndex: 10,
  },
  floatingBadgeText: {
    fontSize: 9.5,
    fontWeight: '900',
    letterSpacing: 0.2,
  },
  sparkle: {
    position: 'absolute',
    zIndex: 8,
  },
  sparkleTop: {
    top: 4,
    left: 2,
  },
  sparkleBottom: {
    bottom: 6,
    right: 4,
  },
  indicators: {
    position: 'absolute',
    bottom: 4,
    left: 16,
    flexDirection: 'row',
    alignItems: 'center',
  },
  dot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(0, 0, 0, 0.15)',
    marginRight: 4,
  },
  activeDot: {
    width: 14,
    height: 4,
    borderRadius: 2,
  },
})