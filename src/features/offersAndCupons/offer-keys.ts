export const offerKeys = {
  all: ["offers"] as const,

  /**
   * GET /api/offers/active
   */
  active: () => [...offerKeys.all, "active"] as const,

  /**
   * POST /api/coupons/validate
   */
  validateCoupon: (code: string, cartTotal: number) =>
    [...offerKeys.all, "validate", code, cartTotal] as const,
};