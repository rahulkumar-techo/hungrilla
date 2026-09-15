import { useQuery } from "@tanstack/react-query";
import { searchApi, type SearchItemsQueryParams } from "../api/search.api";
import { searchKeys } from "../search-keys";

/**
 * Hook to retrieve restaurants with optional city/open parameters
 */
export function useRestaurants(params?: SearchItemsQueryParams) {
  return useQuery({
    queryKey: searchKeys.restaurants(params),
    queryFn: () => searchApi.searchRestaurants(params),
    staleTime: 1000 * 60 * 2, // 2 minutes
  });
}

/**
 * Hook to retrieve restaurant details by ID
 */
export function useRestaurantDetail(restaurantId: string) {
  return useQuery({
    queryKey: searchKeys.restaurantDetail(restaurantId),
    queryFn: () => searchApi.getRestaurantDetails(restaurantId),
    enabled: Boolean(restaurantId),
  });
}

/**
 * Hook to retrieve all menu items
 */
export function useSearchMenus() {
  return useQuery({
    queryKey: searchKeys.menus(),
    queryFn: () => searchApi.getMenus(),
    staleTime: 1000 * 60 * 2,
  });
}

/**
 * Hook to fetch branch-specific menus
 */
export function useMenuByBranch(branchId: string) {
  return useQuery({
    queryKey: searchKeys.menuBranch(branchId),
    queryFn: () => searchApi.getMenuByBranchId(branchId),
    enabled: Boolean(branchId),
  });
}

/**
 * Hook to perform live multi-category search across both Restaurants & Dishes
 */
export function useSearchAll(query: string, params?: SearchItemsQueryParams) {
  const trimmed = query.trim();

  return useQuery({
    queryKey: searchKeys.searchAll(trimmed, params),
    queryFn: () => searchApi.searchAll(trimmed, params),
    enabled: Boolean(trimmed.length > 0),
    staleTime: 1000 * 30, // 30 seconds
  });
}
