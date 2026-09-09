import { api } from "@/apis/client";
import { CouponResponse } from "./coupon-types";

/**
 * Represents a single active promotional offer/coupon.
 */
export interface Offer {
  /** Unique identifier for the offer */
  id: string;

  /** Coupon code that customers must enter */
  code: string;

  /** Human-readable description of the offer */
  description: string;

  /** Percentage discount applied to the order (e.g., 10 = 10% off) */
  discountPercent: number;

  /** Maximum discount amount that can be applied (caps the percentage discount) */
  maxDiscount: number;

  /** Minimum cart total required to use this coupon */
  minOrderAmount: number;
}

/**
 * Response shape for fetching active offers.
 */
export interface OfferResponse {
  /** Array of currently active offers */
  offers: Offer[];
}

/**
 * Payload sent to the coupon validation endpoint.
 */
export interface ValidateCouponRequest {
  /** Coupon code entered by the customer */
  code: string;

  /** Current cart subtotal + delivery fee before discount */
  cartTotal: number;
}

/**
 * Response shape from the coupon validation endpoint.
 */
export interface ValidateCouponResponse {
  /** Whether the coupon is valid and applicable */
  valid: boolean;

  /** Calculated discount amount in rupees */
  discountAmount: number;

  /** Final payable amount after discount is applied */
  finalTotal: number;

  /** Success or failure message from the backend */
  message: string;
}




















export interface couponPayload {
  restaurantId?: string;
  subtotal?: number
}



export const offerApi = {
  /**
   * @route   GET /api/offers/active
   * @desc    Fetch all currently active promotional offers
   * @access  Public
   * @returns Promise<Offer[]>
   */
  async activeOffers(): Promise<Offer[]> {
    const { data } = await api.get<OfferResponse>("/offers/active");
    return data.offers;
  },

  /**
   * @route   POST /api/coupons/validate
   * @desc    Validate a coupon code and calculate the applicable discount
   * @access  Private (Customer)
   * @param   payload Coupon code and current cart total
   * @returns Promise<ValidateCouponResponse>
   */
  async validateCoupon(
    payload: ValidateCouponRequest
  ): Promise<ValidateCouponResponse> {
    const { data } = await api.post<ValidateCouponResponse>(
      "/coupons/validate",
      payload
    );

    return data;
  },


  /**
   * @route   POST /api/coupons/available?restaurantId=rest-abc123&subtotal=350
   * @desc    available coupon, Applied coupons
   * @access  public Access
   * @param   payload restaurantId and subtotal
   */
  async getCoupons(payload: couponPayload): Promise<CouponResponse> {
    const { data } = await api.post<CouponResponse>(
      `/coupons/available?restaurantId=${payload.restaurantId}&subtotal=${payload.subtotal}`,
      payload
    );
    return data;
  },
};