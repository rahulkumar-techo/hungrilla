import { api } from "@/apis/client";
import { CouponResponse } from "./coupon-types";

// ============================================================================
// OFFERS & COUPONS TYPE DEFINITIONS
// ============================================================================

/**
 * Represents a single active promotional offer/coupon.
 */
export interface Offer {
  /** Unique identifier for the offer */
  id: string;

  /** Coupon code that customers must enter (e.g., "HUNGRY50") */
  code: string;

  /** Title or headline of the offer */
  title?: string;

  /** Human-readable description of the offer */
  description: string;

  /** Percentage discount applied to the order (e.g., 10 = 10% off) */
  discountPercent: number;

  /** Maximum discount amount that can be applied in INR */
  maxDiscount: number;

  /** Minimum cart total required to use this coupon */
  minOrderAmount: number;

  /** Terms and conditions for the offer */
  termsAndConditions?: string[];

  /** Expiry date in ISO string */
  validTill?: string;
}

/**
 * Response shape for fetching active offers.
 */
export interface OfferResponse {
  /** Array of currently active offers */
  offers: Offer[];
}

/**
 * Payload sent to the coupon validation / application endpoint.
 */
export interface ValidateCouponRequest {
  /** Coupon code entered by the customer */
  code: string;

  /** Cart items total (subtotal) required by the backend to check min order amount */
  subtotal?: number;

  /** Current cart subtotal + delivery fee before discount */
  cartTotal?: number;

  /** Delivery fee if applicable */
  deliveryCharge?: number;

  /** Restaurant ID where the coupon is being applied */
  restaurantId?: string;
}

/**
 * Response shape from the coupon validation / application endpoint.
 */
export interface ValidateCouponResponse {
  /** Whether the coupon is valid and applicable */
  valid: boolean;

  /** Calculated discount amount in INR */
  discountAmount: number;

  /** Final payable amount after discount is applied */
  finalTotal: number;

  /** Success or failure message from the backend */
  message: string;

  /** Applied coupon code */
  code?: string;
}

export interface CouponPayload {
  restaurantId?: string;
  subtotal?: number;
}

export type couponPayload = CouponPayload;

// ============================================================================
// OFFERS & COUPONS API CLIENT
// ============================================================================

export const offerApi = {
  /**
   * @route   GET /api/offers/active
   * @desc    Fetch all currently active public promotional offers
   * @access  Public
   * @returns Promise<Offer[]>
   */
  async activeOffers(): Promise<Offer[]> {
    try {
      const response = await api.get<any>("/offers/active");
      const data = response?.data;
      if (Array.isArray(data)) return data;
      if (Array.isArray(data?.offers)) return data.offers;
      if (Array.isArray(data?.data?.offers)) return data.data.offers;
      if (Array.isArray(data?.data)) return data.data;
      return [];
    } catch {
      return [];
    }
  },

  /**
   * @route   POST /api/coupons/validate
   * @desc    Validate a coupon code and calculate the applicable discount
   * @access  Private (Customer)
   * @param   payload Coupon code and current cart total
   * @returns Promise<ValidateCouponResponse>
   */
  async validateCoupon(payload: ValidateCouponRequest): Promise<ValidateCouponResponse> {
    const { data } = await api.post<ValidateCouponResponse>(
      "/coupons/validate",
      payload
    );
    return data;
  },

  /**
   * @route   POST /api/coupons/apply
   * @desc    Apply coupon to checkout session (Alias for /api/coupons/validate)
   * @access  Private (Customer)
   * @param   payload Coupon code, cart total, and restaurant ID
   * @returns Promise<ValidateCouponResponse>
   */
  async applyCoupon(payload: ValidateCouponRequest): Promise<ValidateCouponResponse> {
    const { data } = await api.post<ValidateCouponResponse>(
      "/coupons/apply",
      payload
    );
    return data;
  },

  /**
   * @route   GET /api/coupons/available
   * @desc    Retrieve available and applicable coupons for a given restaurant and subtotal
   * @access  Public
   * @param   payload restaurantId and subtotal
   */
  async getCoupons(payload: CouponPayload): Promise<CouponResponse> {
    const params: Record<string, any> = {};
    if (payload.restaurantId) params.restaurantId = payload.restaurantId;
    if (payload.subtotal !== undefined) params.subtotal = payload.subtotal;

    const { data } = await api.get<CouponResponse>("/coupons/available", {
      params,
    });
    return data;
  },
};