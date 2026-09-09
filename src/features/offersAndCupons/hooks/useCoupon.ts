import { useQuery, useQueryClient } from "@tanstack/react-query";
import { couponPayload, offerApi } from "../api/offer.api";
import { offerKeys } from "../offer-keys";
import { CouponResponse } from "../api/coupon-types";

export const useCoupons = ({ restaurantId, subtotal }: couponPayload) => {

    return useQuery<CouponResponse, Error>({
        queryKey: offerKeys.availableCoupons(restaurantId!, subtotal!),
        queryFn: () => offerApi.getCoupons({ restaurantId, subtotal }),
        staleTime: 5 * 60 * 1000, // 5 minutes
        enabled: Boolean(restaurantId),
    });
};
