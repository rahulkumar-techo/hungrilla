import { useWindowDimensions } from 'react-native';

export const useDeviceType = () => {
  const { width } = useWindowDimensions();

  // Define breakpoints based on device width in dp
  const isSmallMobile = width < 360;
  const isMobile = width >= 360 && width < 600;
  const isTablet = width >= 600 && width < 1024;
  const isDesktop = width >= 1024;

  // Return helper strings and booleans
  let currentType = 'mobile';
  if (isSmallMobile) currentType = 'small-mobile';
  if (isTablet) currentType = 'tablet';
  if (isDesktop) currentType = 'desktop';

  return {
    deviceType: currentType,
    isSmallMobile,
    isMobile,
    isTablet,
    isDesktop,
    width,
  };
};
