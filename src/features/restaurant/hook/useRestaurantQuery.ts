import { useQuery } from "@tanstack/react-query";
import { restaurantKeys } from "../restaurant.key";
import { restaurantApi } from "../api/restaurant.api";
import { menuKeys } from "@/features/menus";


interface UseRestaurantDetailsOptions {
    /** Set this to false to defer fetching until id is explicitly available */
    enabled?: boolean;
}

export const useRestaurantDetails = (
    restaurantId: string,
    options?: UseRestaurantDetailsOptions
) => {
    return useQuery({
        queryKey: restaurantKeys.details(restaurantId),
        queryFn: async () => {
            // Guard clause to handle unexpected empty id strings safely
            if (!restaurantId) throw new Error("Restaurant ID is required");
            return restaurantApi.getRestaurantDetails(restaurantId);
        },
        enabled: options?.enabled !== false && !!restaurantId,
        // Optimization defaults for production apps
        staleTime: 1000 * 60 * 5, // Cache data is considered fresh for 5 minutes
        gcTime: 1000 * 60 * 15,    // Keep garbage collection cache data active for 15 minutes
    });
};


// GET all menus which is in restaurant 
export const useRestaurantMenus = (
    restaurantId: string,
    options?: UseRestaurantDetailsOptions
) => {
    return useQuery({
        queryKey: menuKeys.list(restaurantId),
        queryFn: async () => {
            if (!restaurantId)
                throw new Error("Restaurant ID is required");
 console.log("1. QueryFn executed");
            return restaurantApi.getResaurantBasedMenus(restaurantId);
        },
        enabled: options?.enabled !== false && !!restaurantId,
        staleTime: 1000 * 60 * 5,
        gcTime: 1000 * 60 * 15,
    });
};
