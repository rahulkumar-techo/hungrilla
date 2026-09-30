export interface Coupon {
  id: string;
  code: string;
  title: string;
  description?: string | null;
  restaurantId?: string | null;
  restaurantName?: string | null;
  offerId?: string | null;

  discountType: 'flat' | 'percentage' | string;
  approvalStatus?: 'approved' | 'pending' | 'rejected' | string;
  createdByRole?: 'admin' | 'merchant' | 'user' | string;

  discountValue: number;
  minOrderAmount: number;
  maxDiscount?: number | null;

  validFrom?: string | null;
  validTo?: string | null;

  usageLimit?: number;
  perUserLimit?: number;
  usedCount?: number;

  isActive?: boolean;
  isEligible?: boolean;
  estimatedDiscount?: number;
  unmetReason?: string | null;
}

export interface CouponResponse {
  success?: boolean;
  coupons?: Coupon[];
  Coupons?: Coupon[];
  total?: number;
}

