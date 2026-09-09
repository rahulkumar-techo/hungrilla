export const offerKeys = {
  all: ["offers",'coupons'] as const,

  /**
   * GET /api/offers/active
   */
  active: () => [...offerKeys.all, "active"] as const,

  /**
   * POST /api/coupons/available
   */
  availableCoupons: (restaurantId: string, subtotal: number) =>
    [...offerKeys.all, "available", restaurantId, subtotal] as const,

  /**
   * POST /api/coupons/validate
   */
  validateCoupon: (code: string, cartTotal: number) =>
    [...offerKeys.all, "validate", code, cartTotal] as const,
};