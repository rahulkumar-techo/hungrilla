import { api } from "@/apis";
import type {
  AdminReviewsResponse,
  FilteredReviewsParams,
  ReportAbuseRequest,
  ReportAbuseResponse,
  ReviewsResponse,
  SubmitReviewRequest,
  SubmitReviewResponse,

} from "../review-types";

/**
 * Review API Service for Hungrilla
 * Implements all endpoints from reviews_api.md
 */
export const ReviewApi = {
  /**
   * Submit a Review
   * @route   POST /api/reviews
   * @desc    Customer order deliver hone ke baad review/rating submit karna
   * @access  Private (Customer JWT Required)
   */
  async submitReview(payload: SubmitReviewRequest): Promise<SubmitReviewResponse> {
    const response = await api.post<SubmitReviewResponse>("/reviews", payload);
    return response.data;
  },

  /**
   * Get Public Restaurant Reviews
   * @route   GET /api/restaurants/:id/reviews
   * @desc    Restaurant details screen par customer reviews aur rating list karna
   * @access  Public
   */
  async getRestaurantReviews(restaurantId: string): Promise<ReviewsResponse> {
    const response = await api.get<ReviewsResponse>(
      `/restaurants/${restaurantId}/reviews`
    );
    return response.data;
  },

  /**
   * Get Filtered Reviews (Tabs: restaurant, food, delivery, report abuse)
   * @route   GET /api/reviews?type=...&reported=...&restaurantId=...&search=...
   * @desc    Admin/Staff panel ke sidebar tabs ke according filtered reviews fetch karna
   * @access  Private (Admin / Staff JWT Required)
   */
  async getFilteredReviews(
    params?: FilteredReviewsParams
  ): Promise<AdminReviewsResponse> {
    const response = await api.get<AdminReviewsResponse>("/reviews", {
      params,
    });
    return response.data;
  },

  /**
   * Report Abuse on Review
   * @route   PATCH /api/reviews/:id/report
   * @desc    Kisi offensive / fake / inappropriate review ko report karna
   * @access  Private (Customer / Admin JWT Required)
   */
  async reportAbuse(
    reviewId: string,
    payload: ReportAbuseRequest
  ): Promise<ReportAbuseResponse> {
    const response = await api.patch<ReportAbuseResponse>(
      `/reviews/${reviewId}/report`,
      payload
    );
    return response.data;
  },

};