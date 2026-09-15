import { useMutation, useQuery } from "@tanstack/react-query";
import {
  offerApi,
  Offer,
  ValidateCouponRequest,
  ValidateCouponResponse,
} from "../api/offer.api";
import { offerKeys } from "../offer-keys";

/**
 * Fetch all active offers with graceful fallback to empty array.
 */
export const useOffers = () => {
  return useQuery<Offer[], Error>({
    queryKey: offerKeys.active(),
    queryFn: async () => {
      const offers = await offerApi.activeOffers();
      return Array.isArray(offers) ? offers : [];
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

/**
 * Validate a coupon.
 */
export const useValidateCoupon = () => {
  return useMutation<
    ValidateCouponResponse,
    Error,
    ValidateCouponRequest
  >({
    mutationFn: offerApi.validateCoupon,
  });
};