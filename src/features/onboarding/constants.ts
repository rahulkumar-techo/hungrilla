import { ImageSourcePropType } from 'react-native';

export type OnboardingItem = {
  id: string;
  title: string;
  description: string;
  image: ImageSourcePropType;
};

export const ONBOARDING_DATA: OnboardingItem[] = [
  {
    id: '1',
    title: 'Discover Delicious Food',
    description:
      'Explore thousands of restaurants and order your favorite meals anytime.',
    image: require('@/assets/images/onboarding/discover.png'),
  },
  {
    id: '2',
    title: 'Fast Delivery',
    description: 'Fresh food delivered to your doorstep quickly and safely.',
    image: require('@/assets/images/onboarding/delivery.png'),
  },
  {
    id: '3',
    title: 'Track Your Order',
    description:
      'Track your order in real time from restaurant to your doorstep.',
    image: require('@/assets/images/onboarding/tracking.png'),
  },
];