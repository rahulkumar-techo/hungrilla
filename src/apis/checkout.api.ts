import { api } from "./client";

// ============================================================================
//  TYPE DEFINITIONS & INTERFACES - CHECKOUT & BILLING
// ============================================================================

export interface CartItemAddonPayload {
  id: string;
  name: string;
  price: number;
}

export interface CartBillItem {
  id: string | number;
  name?: string;
  price: number;
  quantity: number;
  variantId?: string;
  selectedAddons?: CartItemAddonPayload[];
}

export interface DeliveryLocationPayload {
  lat: number;
  lng: number;
  pinCode?: string;
  addressLine?: string;
}

/**
 * Payload sent to calculate dynamic checkout bill with taxes, fees & discounts
 */
export interface CalculateBillRequest {
  restaurantId: string;
  items: CartBillItem[];
  couponCode?: string;
  tip?: number;
  deliveryLocation?: DeliveryLocationPayload;
}

/**
 * Tax configuration and breakdown compliant with CGST + SGST standards
 */
export interface TaxBreakdown {
  cgstRate: number;       // e.g., 2.5%
  cgstAmount: number;     // calculated CGST in INR
  sgstRate: number;       // e.g., 2.5%
  sgstAmount: number;     // calculated SGST in INR
  totalTax: number;       // combined tax in INR
}

/**
 * Complete breakdown of the checkout bill
 */
export interface BillCalculationResult {
  itemTotal: number;
  taxBreakdown: TaxBreakdown;
  deliveryCharge: number;
  packagingCharge: number;
  platformFee: number;
  surgeFee: number;
  tip: number;
  couponDiscount: number;
  grandTotal: number;
  totalSavings: number;
}

export interface CalculateBillResponse {
  success: boolean;
  message?: string;
  bill: BillCalculationResult;
}

/**
 * Payload for real-time cart validation before placing an order
 */
export interface CartValidateRequest {
  restaurantId: string;
  items: Array<{
    id: string | number;
    variantId?: string;
    quantity: number;
  }>;
}

export interface UnavailableCartItem {
  id: string | number;
  name: string;
  reason: "out_of_stock" | "item_disabled" | "exceeds_max_quantity" | "variant_unavailable";
  availableQuantity?: number;
}

export interface PriceUpdateNotice {
  id: string | number;
  name: string;
  oldPrice: number;
  newPrice: number;
}

export interface CartValidateResponse {
  isValid: boolean;
  isRestaurantOpen: boolean;
  unavailableItems: UnavailableCartItem[];
  priceUpdates: PriceUpdateNotice[];
  message: string;
}

// ============================================================================
//  CHECKOUT API CLIENT
// ============================================================================

export const checkoutApi = {
  /**
   * @route   POST /api/checkout/calculate-bill
   * @desc    Calculate item totals, CGST + SGST tax breakdown from tax_config,
   *          delivery charge, packaging, surge/platform fee, tip, coupon discount & grand total.
   * @access  Private (Customer)
   */
  async calculateBill(payload: CalculateBillRequest): Promise<CalculateBillResponse> {
    const { data } = await api.post<CalculateBillResponse>(
      "/checkout/calculate-bill",
      payload
    );
    return data;
  },

  /**
   * @route   POST /api/checkout/cart-validate
   * @desc    Real-time stock and item availability check prior to order placement.
   * @access  Private (Customer)
   */
  async validateCart(payload: CartValidateRequest): Promise<CartValidateResponse> {
    const { data } = await api.post<CartValidateResponse>(
      "/checkout/cart-validate",
      payload
    );
    return data;
  },
};
