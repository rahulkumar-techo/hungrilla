/**
 * Review Types & Interfaces for Hungrilla
 * Covers Customer reviews, Admin review management, Abuse reporting, and Stats.
 */

// ==========================================
// Base & Enums
// ==========================================

export type ReviewType = "restaurant" | "food" | "delivery";

export type ReviewFilterType = ReviewType | "all";

export interface OrderItemReviewSummary {
  name: string;
  quantity: number;
  price: number;
}

// ==========================================
// Review Models
// ==========================================

/**
 * Standard / Public Review Model
 * Returned on public endpoints like GET /api/restaurants/:id/reviews
 */
export interface Review {
  id: string;
  userId?: string;
  userName?: string;
  userImage?: string;
  restaurantId: string;
  orderId: string;
  menuItemId?: string | null;
  deliveryPartnerId?: string;
  rating: number;
  foodRating?: number;
  deliveryRating?: number;
  reviewType: ReviewType;
  reviewText?: string;
  images: string[];
  isVisible: boolean;
  isReported: boolean;
  reportReason?: string | null;
  adminResponse?: string | null;
  createdAt: string;
  updatedAt: string;
}

/**
 * Admin / Staff Detailed Review Item
 * Includes full customer, restaurant, order & delivery partner joined metadata
 */
export interface AdminReviewItem {
  id: string;
  customerName?: string;
  customerPhone?: string;
  customerImage?: string;
  restaurantId?: string;
  restaurantName?: string;
  restaurantLogo?: string;
  orderId?: string;
  orderTotal?: number;
  orderSubtotal?: number;
  orderDeliveryCharge?: number;
  orderStatus?: string;
  orderDate?: string;
  orderItems?: OrderItemReviewSummary[];
  deliveryPartnerId?: string;
  deliveryPartnerName?: string;
  deliveryPartnerPhone?: string;
  rating: number;
  foodRating?: number;
  deliveryRating?: number;
  reviewType: ReviewType;
  reviewText?: string;
  images?: string[];
  isVisible: boolean;
  isReported: boolean;
  reportReason?: string | null;
  adminResponse?: string | null;
  createdAt: string;
  updatedAt: string;
}

// ==========================================
// Request Payloads
// ==========================================

/**
 * Payload for POST /api/reviews (Customer submit review)
 */
export interface SubmitReviewRequest {
  orderId: string;
  restaurantId?: string;
  rating: number; // Overall Rating (1-5)
  foodRating?: number; // Food rating (1-5)
  deliveryRating?: number; // Delivery rider rating (1-5)
  reviewType?: ReviewType; // Default: "restaurant"
  reviewText?: string; // Optional feedback text
  images?: string[]; // URLs of uploaded images
}

/**
 * Query parameters for GET /api/reviews (Filter & Search)
 */
export interface FilteredReviewsParams {
  type?: ReviewFilterType;
  reported?: boolean;
  restaurantId?: string;
  search?: string;
}

/**
 * Payload for PATCH /api/reviews/:id/report (Report abusive review)
 */
export interface ReportAbuseRequest {
  reportReason: string;
}

/**
 * Payload for PATCH /api/reviews/:id/respond (Admin / Staff response)
 */
export interface AdminResponseRequest {
  adminResponse: string;
}

// ==========================================
// API Responses
// ==========================================

/** Response for POST /api/reviews */
export interface SubmitReviewResponse {
  success: boolean;
  review: Review;
}

/** Response for GET /api/restaurants/:id/reviews */
export interface ReviewsResponse {
  reviews: Review[];
}

/** Response for GET /api/reviews (Admin filter reviews) */
export interface AdminReviewsResponse {
  success: boolean;
  reviews: AdminReviewItem[];
}

/** Response for PATCH /api/reviews/:id/report */
export interface ReportAbuseResponse {
  success: boolean;
  review: {
    id: string;
    isReported: boolean;
    reportReason: string;
    updatedAt: string;
  };
}

/** Stats summary object */
export interface ReviewStats {
  total: number;
  avgRating: number;
  reported: number;
  hidden: number;
  byType: {
    restaurant: number;
    food: number;
    delivery: number;
  };
}

/** Response for GET /api/reviews/stats */
export interface ReviewStatsResponse {
  success: boolean;
  stats: ReviewStats;
}

/** Response for PATCH /api/reviews/:id/visibility */
export interface ToggleVisibilityResponse {
  success: boolean;
  review: {
    id: string;
    isVisible: boolean;
    updatedAt: string;
  };
}

/** Response for PATCH /api/reviews/:id/respond */
export interface AdminResponseResponse {
  success: boolean;
  review: {
    id: string;
    adminResponse: string;
    updatedAt: string;
  };
}

/** Response for DELETE /api/reviews/:id */
export interface DeleteReviewResponse {
  success: boolean;
  message: string;
}