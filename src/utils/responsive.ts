import { PixelRatio } from "react-native";

/**
 * Standard baseline device dimensions used for scaling calculations.
 * Default iPhone reference: 375 x 812 dp.
 */
export const BASELINE = {
  width: 375,
  height: 812,
} as const;

export const BREAKPOINTS = {
  smallMobile: 360,
  mediumMobile: 430,
  largeMobile: 600,
  tablet: 600,
  desktop: 1024,
} as const;

/**
 * Horizontal scale based on window width.
 */
export const scale = (size: number, width: number): number => {
  return (width / BASELINE.width) * size;
};

/**
 * Vertical scale based on window height.
 */
export const verticalScale = (size: number, height: number): number => {
  return (height / BASELINE.height) * size;
};

/**
 * Moderate scale with configurable damping factor (default 0.5).
 */
export const moderateScale = (
  size: number,
  width: number,
  factor = 0.5
): number => {
  return size + (scale(size, width) - size) * factor;
};

/**
 * Responsive font size calculation scaled proportionally with pixel ratio clamping.
 */
export const responsiveFontSize = (fontSize: number, width: number): number => {
  const scaleRatio = width / BASELINE.width;
  // Clamp scaling between 0.85 and 1.35 to prevent text from becoming unreadably tiny or oversized
  const clampedScale = Math.min(Math.max(scaleRatio, 0.85), 1.35);
  const newSize = fontSize * clampedScale;
  return Math.round(PixelRatio.roundToNearestPixel(newSize));
};

export type DeviceBreakpoint =
  | "smallMobile"
  | "mediumMobile"
  | "largeMobile"
  | "tablet"
  | "desktop";

export interface ResponsiveValues<T> {
  smallMobile?: T;
  mediumMobile?: T;
  largeMobile?: T;
  mobile?: T;
  tablet?: T;
  desktop?: T;
  default: T;
}

/**
 * Pick appropriate value based on active device breakpoint.
 */
export const getResponsiveValue = <T>(
  values: ResponsiveValues<T>,
  breakpoint: DeviceBreakpoint
): T => {
  if (breakpoint === "smallMobile" && values.smallMobile !== undefined) {
    return values.smallMobile;
  }
  if (breakpoint === "mediumMobile" && values.mediumMobile !== undefined) {
    return values.mediumMobile;
  }
  if (breakpoint === "largeMobile" && values.largeMobile !== undefined) {
    return values.largeMobile;
  }
  if (
    (breakpoint === "smallMobile" ||
      breakpoint === "mediumMobile" ||
      breakpoint === "largeMobile") &&
    values.mobile !== undefined
  ) {
    return values.mobile;
  }
  if (breakpoint === "tablet" && values.tablet !== undefined) {
    return values.tablet;
  }
  if (breakpoint === "desktop" && values.desktop !== undefined) {
    return values.desktop;
  }
  return values.default;
};

/**
 * Calculate recommended grid columns for items based on screen width.
 */
export const getGridColumnCount = (
  width: number,
  itemType: "card" | "compact" | "wide" = "card"
): number => {
  if (itemType === "compact") {
    if (width < BREAKPOINTS.smallMobile) return 2;
    if (width < BREAKPOINTS.tablet) return 3;
    if (width < BREAKPOINTS.desktop) return 4;
    return 6;
  }

  if (itemType === "wide") {
    if (width < BREAKPOINTS.tablet) return 1;
    if (width < BREAKPOINTS.desktop) return 2;
    return 3;
  }

  // Standard cards (e.g. food menus, favorites)
  if (width < BREAKPOINTS.smallMobile) return 1;
  if (width < BREAKPOINTS.tablet) return 2;
  if (width < BREAKPOINTS.desktop) return 3;
  return 4;
};
