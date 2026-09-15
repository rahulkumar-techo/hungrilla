import { api } from "@/apis/client";
import { RestaurantDetailsResponse } from "../restaurant.type";
import { MenusResponse } from "@/features/menus";


export const restaurantApi = {

    /**
      * Fetches details and menu information for a specific restaurant by its ID.
      * @access Public
      */
    async getRestaurantDetails(restaurant_id: string): Promise<RestaurantDetailsResponse> {
        const response = await api.get<RestaurantDetailsResponse>(
            `/restaurants/${restaurant_id}`
        );
        return response.data;
    },

    async getResaurantBasedMenus(restaurant_id: string) {
        console.log("2. API function entered");
        const response = await api.get<MenusResponse>(
            `/menu/branch/${restaurant_id}`
        );

        console.log("3. Response received");

        return response.data;
    }
}