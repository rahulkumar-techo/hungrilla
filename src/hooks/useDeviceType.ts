import { useCallback, useMemo } from "react";
import { useWindowDimensions } from "react-native";
import {
  BREAKPOINTS,
  DeviceBreakpoint,
  getGridColumnCount,
  getResponsiveValue,
  moderateScale,
  responsiveFontSize,
  ResponsiveValues,
  scale,
  verticalScale,
} from "@/utils/responsive";

export const useDeviceType = () => {
  const { width, height } = useWindowDimensions();

  // Define breakpoints based on device width in dp
  const isSmallMobile = width < BREAKPOINTS.smallMobile;
  const isMediumMobile =
    width >= BREAKPOINTS.smallMobile && width < BREAKPOINTS.mediumMobile;
  const isLargeMobile =
    width >= BREAKPOINTS.mediumMobile && width < BREAKPOINTS.tablet;
  const isMobile = width < BREAKPOINTS.tablet;
  const isTablet = width >= BREAKPOINTS.tablet && width < BREAKPOINTS.desktop;
  const isDesktop = width >= BREAKPOINTS.desktop;
  const isLandscape = width > height;

  // Active breakpoint identifier
  const breakpoint: DeviceBreakpoint = useMemo(() => {
    if (isSmallMobile) return "smallMobile";
    if (isMediumMobile) return "mediumMobile";
    if (isLargeMobile) return "largeMobile";
    if (isTablet) return "tablet";
    return "desktop";
  }, [isSmallMobile, isMediumMobile, isLargeMobile, isTablet]);

  // Return helper strings and booleans
  let currentType = "mobile";
  if (isSmallMobile) currentType = "small-mobile";
  else if (isTablet) currentType = "tablet";
  else if (isDesktop) currentType = "desktop";

  // Dynamic scaling bound to current window dimensions
  const s = useCallback((size: number) => scale(size, width), [width]);
  const vs = useCallback((size: number) => verticalScale(size, height), [height]);
  const ms = useCallback(
    (size: number, factor?: number) => moderateScale(size, width, factor),
    [width]
  );
  const fs = useCallback(
    (size: number) => responsiveFontSize(size, width),
    [width]
  );

  const responsiveValue = useCallback(
    <T>(values: ResponsiveValues<T>): T => {
      return getResponsiveValue(values, breakpoint);
    },
    [breakpoint]
  );

  const getGridColumns = useCallback(
    (itemType: "card" | "compact" | "wide" = "card"): number => {
      return getGridColumnCount(width, itemType);
    },
    [width]
  );

  const maxContentWidth = useMemo(() => {
    if (isDesktop) return 960;
    if (isTablet) return 720;
    return undefined;
  }, [isDesktop, isTablet]);

  const screenHorizontalPadding = useMemo(() => {
    if (isSmallMobile) return 12;
    if (isMobile) return 16;
    if (isTablet) return 24;
    return 32;
  }, [isSmallMobile, isMobile, isTablet]);

  return {
    deviceType: currentType,
    breakpoint,
    isSmallMobile,
    isMediumMobile,
    isLargeMobile,
    isMobile,
    isTablet,
    isDesktop,
    isLandscape,
    width,
    height,
    maxContentWidth,
    screenHorizontalPadding,
    scale: s,
    verticalScale: vs,
    moderateScale: ms,
    fontSize: fs,
    responsiveValue,
    getGridColumns,
  };
};
