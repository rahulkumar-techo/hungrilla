import { useQuery } from "@tanstack/react-query";
import { couponPayload, offerApi } from "../api/offer.api";
import { offerKeys } from "../offer-keys";
import { CouponResponse } from "../api/coupon-types";

export const useCoupons = ({ restaurantId, subtotal }: couponPayload) => {
    return useQuery<CouponResponse, Error>({
        queryKey: offerKeys.availableCoupons(restaurantId || "", subtotal || 0),
        queryFn: async () => {
            const data = await offerApi.getCoupons({ restaurantId, subtotal });
            return data ?? { coupons: [], total: 0 };
        },
        staleTime: 5 * 60 * 1000, // 5 minutes
        enabled: subtotal !== undefined ? subtotal >= 0 : true,
    });
};
