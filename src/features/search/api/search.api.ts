import { api } from "@/apis/client";
import type { Menu, MenusResponse } from "@/features/menus/types";
import type { RestaurantDetails, RestaurantDetailsResponse } from "@/features/restaurant/restaurant.type";

export interface SearchItemsQueryParams {
  cityId?: string;
  isOpen?: boolean;
}

export interface Restaurant {
  id: string;
  name: string;
  cuisine?: string;
  rating?: number;
  avgRating?: number;
  deliveryTimeMinutes?: number;
  avgDeliveryTime?: number;
  costForTwo?: number;
  address?: string;
  city?: string;
  isOpen?: boolean;
  bannerImage?: string;
  logo?: string;
  coverImage?: string;
  restaurantId?: string;
}

export interface RestaurantResponse {
  restaurants: Restaurant[];
}

export interface BranchMenuResponse {
  branchId?: string;
  items: Menu[];
}

export interface SearchAllResult {
  restaurants: Restaurant[];
  dishes: Menu[];
}

export const searchApi = {
  /**
   * GET /api/restaurants
   * Retrieve active restaurants with optional city/open filtering
   */
  async searchRestaurants(
    params?: SearchItemsQueryParams
  ): Promise<Restaurant[]> {
    try {
      const { data } = await api.get<RestaurantResponse>("/restaurants", {
        params: {
          cityId: params?.cityId,
          isOpen: params?.isOpen,
        },
      });

      return data?.restaurants ?? [];
    } catch {
      return [];
    }
  },

  /**
   * GET /api/restaurants/:id
   * Retrieve single restaurant details
   */
  async getRestaurantDetails(restaurantId: string): Promise<RestaurantDetails | null> {
    try {
      const { data } = await api.get<RestaurantDetailsResponse>(
        `/restaurants/${restaurantId}`
      );
      return data?.restaurant ?? null;
    } catch {
      return null;
    }
  },

  /**
   * GET /api/menu
   * Retrieve all approved menu items
   */
  async getMenus(): Promise<Menu[]> {
    try {
      const { data } = await api.get<MenusResponse>("/menu");
      return data?.items ?? [];
    } catch {
      return [];
    }
  },

  /**
   * GET /api/menu/branch/:branchId
   * Retrieve all menu items for a specific branch
   */
  async getMenuByBranchId(branchId: string): Promise<Menu[]> {
    try {
      const { data } = await api.get<BranchMenuResponse>(
        `/menu/branch/${branchId}`
      );
      return data?.items ?? [];
    } catch {
      return [];
    }
  },

  /**
   * Search across both Restaurants & Menus / Dishes using real backend data.
   * Matches query text with restaurant names, cuisines, cities, dish names, categories, and descriptions.
   */
  async searchAll(
    query: string,
    params?: SearchItemsQueryParams
  ): Promise<SearchAllResult> {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) {
      return { restaurants: [], dishes: [] };
    }

    const [allRestaurants, allDishes] = await Promise.all([
      searchApi.searchRestaurants(params),
      searchApi.getMenus(),
    ]);

    // Filter restaurants matching search query
    const matchedRestaurants = allRestaurants.filter((rest) => {
      const nameMatch = rest.name?.toLowerCase().includes(trimmed);
      const cuisineMatch = rest.cuisine?.toLowerCase().includes(trimmed);
      const addressMatch = rest.address?.toLowerCase().includes(trimmed);
      const cityMatch = rest.city?.toLowerCase().includes(trimmed);
      return nameMatch || cuisineMatch || addressMatch || cityMatch;
    });

    // Filter dishes/menus matching search query
    const matchedDishes = allDishes.filter((dish) => {
      const nameMatch = dish.name?.toLowerCase().includes(trimmed);
      const categoryMatch = dish.category?.toLowerCase().includes(trimmed);
      const descMatch = dish.description?.toLowerCase().includes(trimmed);
      return nameMatch || categoryMatch || descMatch;
    });

    return {
      restaurants: matchedRestaurants,
      dishes: matchedDishes,
    };
  },
};
