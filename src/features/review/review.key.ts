import type { FilteredReviewsParams } from "./review-types";

/**
 * TanStack Query Key Factory for Reviews Feature
 * Provides standardized, type-safe keys for caching and invalidations.
 */
export const reviewKeys = {
  /** Root key for all review queries */
  all: ["reviews"] as const,

  /** Public restaurant review keys */
  restaurants: () => [...reviewKeys.all, "restaurant"] as const,
  restaurant: (restaurantId: string) =>
    [...reviewKeys.restaurants(), restaurantId] as const,

  /** Admin / Staff filtered list keys */
  lists: () => [...reviewKeys.all, "list"] as const,
  list: (params?: FilteredReviewsParams) =>
    [...reviewKeys.lists(), params ?? {}] as const,

  /** Single review detail key */
  details: () => [...reviewKeys.all, "detail"] as const,
  detail: (reviewId: string) => [...reviewKeys.details(), reviewId] as const,

  /** Review statistics key */
  stats: () => [...reviewKeys.all, "stats"] as const,
};
