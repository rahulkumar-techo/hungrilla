import { useCallback, useState } from "react";

import { offerApi } from "../api/offer.api";
import type { ValidateCouponResponse } from "../api/offer.api";

export type ValidateCouponInput =
  | string
  | {
      code: string;
      subtotal?: number;
      cartTotal?: number;
      deliveryCharge?: number;
      restaurantId?: string;
    };

/**
 * Manages coupon validation state and provides methods to apply/remove coupons.
 */
export function useCheckCouponValidation() {
  const [isLoading, setIsLoading] = useState(false);
  const [discount, setDiscount] = useState(0);
  const [couponCode, setCouponCode] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [finalTotal, setFinalTotal] = useState<number | null>(null);

  /**
   * Validate a coupon code against the backend API.
   *
   * @param input          - Coupon code string OR options object with subtotal and restaurantId
   * @param cartTotalParam - Legacy cartTotal fallback if input is string
   * @returns The discount amount in rupees if valid, 0 if invalid
   */
  const validateCoupon = useCallback(
    async (
      input: ValidateCouponInput,
      cartTotalParam?: number
    ): Promise<number> => {
      try {
        setIsLoading(true);
        setError(null);

        const payload =
          typeof input === "string"
            ? {
                code: input,
                subtotal: cartTotalParam ?? 0,
                cartTotal: cartTotalParam ?? 0,
              }
            : {
                code: input.code,
                subtotal: input.subtotal ?? input.cartTotal ?? 0,
                cartTotal: input.cartTotal ?? input.subtotal ?? 0,
                deliveryCharge: input.deliveryCharge,
                restaurantId: input.restaurantId,
              };

        const response: ValidateCouponResponse = await offerApi.validateCoupon(payload);

        if (!response.valid) {
          setDiscount(0);
          setCouponCode(null);
          setFinalTotal(null);
          const msg = response.message ?? "Invalid coupon.";
          setError(msg);
          throw new Error(msg);
        }

        setDiscount(response.discountAmount);
        setCouponCode(payload.code);
        setFinalTotal(response.finalTotal);

        return response.discountAmount;
      } catch (err: any) {
        console.error("Coupon validation failed", err);

        const errorMessage =
          err?.response?.data?.message ||
          err?.message ||
          "Unable to validate coupon. Please try again.";

        setDiscount(0);
        setCouponCode(null);
        setFinalTotal(null);
        setError(errorMessage);

        throw new Error(errorMessage);
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  /**
   * Remove the currently applied coupon and reset all related state
   * back to defaults (discount = 0, couponCode = null).
   */
  const removeCoupon = useCallback(() => {
    setCouponCode(null);
    setDiscount(0);
    setError(null);
    setFinalTotal(null);
  }, []);

  return {
    isLoading,
    discount,
    couponCode,
    error,
    finalTotal,
    validateCoupon,
    removeCoupon,
  };
}