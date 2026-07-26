import { useCallback, useState } from "react";

import { offerApi } from "../api/offer.api";
import type { ValidateCouponResponse } from "../api/offer.api";

/**
 * Manages coupon validation state and provides methods to apply/remove coupons.
 *
 * State:
 * - isLoading:     true while validating a coupon with the backend
 * - discount:      applied discount amount in rupees (default: 0)
 * - couponCode:    currently applied coupon code, or null
 * - error:         validation error message, or null
 * - finalTotal:    backend-calculated final total after discount, or null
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
   * @param code      - Coupon code entered by the user
   * @param cartTotal - Cart subtotal + delivery fee before any discount
   * @returns The discount amount in rupees if valid, 0 if invalid
   */
  const validateCoupon = useCallback(
    async (code: string, cartTotal: number): Promise<number> => {
      try {
        setIsLoading(true);
        setError(null);

        const response: ValidateCouponResponse = await offerApi.validateCoupon({
          code,
          cartTotal,
        });

        if (!response.valid) {
          setDiscount(0);
          setCouponCode(null);
          setFinalTotal(null);
          setError(response.message ?? "Invalid coupon.");
          return 0;
        }

        setDiscount(response.discountAmount);
        setCouponCode(code);
        setFinalTotal(response.finalTotal);

        return response.discountAmount;
      } catch (err) {
        console.error("Coupon validation failed", err);

        setDiscount(0);
        setCouponCode(null);
        setFinalTotal(null);
        setError("Unable to validate coupon. Please try again.");

        return 0;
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