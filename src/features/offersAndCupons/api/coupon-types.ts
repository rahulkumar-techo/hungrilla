export interface Coupon {
  id: string;
  code: string;
  title: string;
  description: string;
  restaurantId: string;
  restaurantName: string;
  offerId: string | null;
  
  // Enums/Literals (adjust based on your actual data)
  discountType: 'flat' | 'percentage' | string;
  approvalStatus: 'approved' | 'pending' | 'rejected' | string;
  createdByRole: 'admin' | 'merchant' | 'user' | string;
  
  discountValue: number;
  minOrderAmount: number;
  maxDiscount: number | null;
  
  // Dates are typically parsed as strings from JSON
  validFrom: string; 
  validTo: string;
  
  usageLimit: number;
  perUserLimit: number;
  usedCount: number;
  
  isActive: boolean;
  isEligible: boolean;
  estimatedDiscount: number;
  unmetReason: string | null;
}

export interface CouponResponse {
    Coupons:Coupon[]
}

