// hooks/useExplore.ts

import { useQuery } from "@tanstack/react-query";
import { RestaurantsResponse } from "../restaurant.types";
import { exploreApi } from "../api/explore.api";


export const exploreKeys = {
  all: ["restaurants"] as const,
  lists: () => [...exploreKeys.all, "list"] as const,
  list: (params?: { cityId?: string | number; isOpen?: boolean }) =>
    [...exploreKeys.lists(), params] as const,
};

export const useRestaurants = (params?: {
  cityId?: string | number;
  isOpen?: boolean;
}) => {
  return useQuery<RestaurantsResponse, Error>({
    queryKey: exploreKeys.list(params),
    queryFn: () => exploreApi.getAllRestaurants(params),
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
    refetchOnReconnect: true,
    refetchOnWindowFocus: false,
  });
};