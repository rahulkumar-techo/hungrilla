import { api } from "@/apis/client";
import type { RestaurantsResponse } from "../explore.types"; // adjust path

export const exploreApi = {
    /**
     * GET /api/restaurants
     * Access: Public
     * Query Params (Optional): ?cityId=1&isOpen=true
     */
    async getAllRestaurants(
        params?: {
            cityId?: string | number;
            isOpen?: boolean;
        }
    ): Promise<RestaurantsResponse> {
        const { data } = await api.get<RestaurantsResponse>("/restaurants", {
            params,
        });

        return data;
    },
};