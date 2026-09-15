import type { Href } from "expo-router";

/**
 * Centralized Route Constants for Hungrilla App Navigation.
 * Provides type-safe routes organized by domain/feature.
 */
export const ROUTES = {
  // Root & Common Screens
  ROOT: "/" as Href,
  SEARCH: "/search" as Href,
  OFFERS: "/offers" as Href,
  NOTIFICATIONS: "/notifications" as Href,
  ORDER_CONFIRMED: "/orderConfirmed" as Href,
  REVIEWS: (restaurantId: string | number) => `/reviews?restaurantId=${restaurantId}` as Href,

  // Main Bottom Tabs
  TABS: {
    HOME: "/(tabs)/home" as Href,
    EXPLORE: "/(tabs)/explore" as Href,
    CART: "/(tabs)/cart" as Href,
    FAVORITES: "/(tabs)/favorites" as Href,
    PROFILE: "/(tabs)/profile" as Href,
  },

  // Auth Group
  AUTH: {
    LOGIN: "/(auth)/login" as Href,
    SIGNUP: "/(auth)/signup" as Href,
    FORGOT_PASSWORD: "/(auth)/forgot-password" as Href,
  },

  // Addresses
  ADDRESSES: {
    LIST: "/addresses" as Href,
    NEW: "/addresses/newAddress" as Href,
    EDIT: (id: string | number) => `/addresses/newAddress?edit=true&id=${id}` as Href,
    SELECT: "/addresses?select=true" as Href,
  },

  // Menu
  MENU: {
    DETAILS: (id: string | number) => `/menu/${id}` as Href,
  },

  // Notifications
  NOTIFICATION: {
    DETAILS: (id: string | number) => `/notification/${id}` as Href,
  },

  // Orders
  ORDERS: {
    TRACK: "/orders/trackOrder" as Href,
  },

  // Payment
  PAYMENT: {
    METHOD: "/payment/payment-method" as Href,
    ORDER_SUMMARY: "/payment/orderSummary" as Href,
    ADD_CARD: "/payment/add-card" as Href,
  },

  // Profile Sub-screens
  PROFILE: {
    SETTINGS: "/profile/settings" as Href,
    ORDERS: "/profile/orders" as Href,
    ORDER_HISTORY: "/profile/order-history" as Href,
    PAYMENTS: "/profile/payments" as Href,
    HELP: "/profile/help" as Href,
    ABOUT: "/profile/about" as Href,
  },
} as const;

export type AppRoutes = typeof ROUTES;
