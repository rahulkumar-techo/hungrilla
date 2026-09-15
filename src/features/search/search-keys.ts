import type { SearchItemsQueryParams } from "./api/search.api";

export const searchKeys = {
  all: ["search"] as const,
  restaurants: (params?: SearchItemsQueryParams) =>
    [...searchKeys.all, "restaurants", params] as const,
  restaurantDetail: (restaurantId: string) =>
    [...searchKeys.all, "restaurant", restaurantId] as const,
  menus: () => [...searchKeys.all, "menus"] as const,
  menuBranch: (branchId: string) =>
    [...searchKeys.all, "menu-branch", branchId] as const,
  searchAll: (query: string, params?: SearchItemsQueryParams) =>
    [...searchKeys.all, "search-all", query, params] as const,
};
