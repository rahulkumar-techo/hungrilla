import { useQuery } from "@tanstack/react-query";
import { searchKeys } from "../search-keys";
import { searchApi , SearchItemsQueryParams } from "../api/search.api";

// Hook to search restaurants by cityId and isOpen status
export function useRestaurants(params: SearchItemsQueryParams) {
  return useQuery({
    queryKey: searchKeys.restaurants(params),
    queryFn: () => searchApi.searchRestaurants(params),
    enabled: Boolean(params.cityId), // Prevents query execution if cityId is missing
  });
}

// Hook to fetch menu by branchId
export function useMenuByBranch(branchId: string) {
  return useQuery({
    queryKey: searchKeys.menu(branchId),
    queryFn: () => searchApi.getMenuByBranchId(branchId),
    enabled: Boolean(branchId), // Prevents query execution until branchId is provided
  });
}

// Hook to search/discover items by query text
// Dummy fallback: filters local dummy menu data when no real backend endpoint exists
export function useSearchItems(query: string) {
  return useQuery({
    queryKey: ["search-items", query],
    queryFn: async () => {
      const res = await searchApi.searchItems(query);
      return res;
    },
    enabled: Boolean(query && query.trim().length > 0),
  });
}
