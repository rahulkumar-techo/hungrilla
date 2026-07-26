import { api } from "@/apis";
import { dummyMenus, dummyMenusResponse } from "@/dum-source";
import type { Menu } from "@/features/menus/types";

export interface SearchItemsQueryParams {
  cityId: string;
  isOpen?: boolean;
}

export interface Restaurant {
  id: string;
  name: string;
  cuisine: string;
  rating: number;
  deliveryTimeMinutes: number;
  costForTwo: number;
  address: string;
  city: string;
  isOpen: boolean;
  bannerImage: string;
  restaurantId: string;
}

export interface RestaurantResponse {
  restaurants: Restaurant[];
}

export interface MenuResponse {
  branchId: string;
  items: Menu[];
}

export interface SearchItemResult {
  id: string;
  image: string;
  title: string;
  subtitle: string;
  restaurantId: string;
}

export const searchApi = {
  // GET /api/restaurants?cityId=1&isOpen=true
  async searchRestaurants(params: SearchItemsQueryParams): Promise<RestaurantResponse> {
    const { data } = await api.get<RestaurantResponse>("/restaurants", {
      params: {
        cityId: params.cityId,
        isOpen: params.isOpen,
      },
    });

    return data;
  },

  // GET /api/menu/branch/:branchId
  async getMenuByBranchId(branchId: string): Promise<MenuResponse> {
    const { data } = await api.get<MenuResponse>(`/menu/branch/${branchId}`);

    return data;
  },

  // Dummy helper: search items locally from dummy menu data
  // Returns items matching the query by name or category
  async searchItems(query: string, branchId?: string): Promise<SearchItemResult[]> {
    if (!query || query.trim().length === 0) {
      return [];
    }

    const term = query.toLowerCase().trim();

    let source = dummyMenusResponse.items;

    if (branchId) {
      source = source.filter((m) => m.restaurantId === branchId);
    }

    return source
      .filter((item) => {
        return (
          item.name.toLowerCase().includes(term) ||
          item.category.toLowerCase().includes(term)
        );
      })
      .map((item) => ({
        id: String(item.id),
        image: item.image,
        title: item.name,
        subtitle: item.category,
        restaurantId: item.restaurantId,
      }));
  },
};
