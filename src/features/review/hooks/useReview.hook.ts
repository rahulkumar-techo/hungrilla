import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ReviewApi } from "../api/review.api";
import { reviewKeys } from "../review.key";
import type {
  AdminReviewsResponse,
  FilteredReviewsParams,
  ReportAbuseRequest,
  ReviewsResponse,
  SubmitReviewRequest,
  SubmitReviewResponse,
} from "../review-types";

// ==========================================
// Query Hooks
// ==========================================

interface QueryHookOptions {
  /** Set this to false to defer fetching until id/conditions are met */
  enabled?: boolean;
}

/**
 * Hook: Fetch Public Restaurant Reviews
 * Used on Restaurant details screen to display customer reviews & ratings.
 *
 * @param restaurantId Unique ID of the restaurant
 * @param options Optional configuration (e.g., enabled flag)
 */
export const useRestaurantReviews = (
  restaurantId: string,
  options?: QueryHookOptions
) => {
  return useQuery<ReviewsResponse, Error>({
    queryKey: reviewKeys.restaurant(restaurantId),
    queryFn: async () => {
      if (!restaurantId) throw new Error("Restaurant ID is required");
      return ReviewApi.getRestaurantReviews(restaurantId);
    },
    enabled: options?.enabled !== false && !!restaurantId,
    staleTime: 1000 * 60 * 5, // 5 minutes
    gcTime: 1000 * 60 * 15, // 15 minutes
  });
};

/**
 * Alias for `useRestaurantReviews` for backward compatibility
 */
export const useReview = useRestaurantReviews;

/**
 * Hook: Fetch Filtered / Admin Reviews
 * Used for admin & staff sidebar tabs:
 * - Restaurant Reviews (`type: "restaurant"`)
 * - Food Reviews (`type: "food"`)
 * - Delivery Reviews (`type: "delivery"`)
 * - Report Abuse (`reported: true`)
 * - Search by Customer / Rider name / Order ID
 *
 * @param params Filter and search query parameters
 * @param options Optional configuration
 */
export const useFilteredReviews = (
  params?: FilteredReviewsParams,
  options?: QueryHookOptions
) => {
  return useQuery<AdminReviewsResponse, Error>({
    queryKey: reviewKeys.list(params),
    queryFn: () => ReviewApi.getFilteredReviews(params),
    enabled: options?.enabled !== false,
    staleTime: 1000 * 60 * 2, // 2 minutes
  });
};



// ==========================================
// Mutation Hooks
// ==========================================

/**
 * Hook: Submit Customer Review
 * Allows customers to submit overall rating, food rating, delivery rating, and text feedback.
 */
export const useSubmitReview = () => {
  const queryClient = useQueryClient();

  return useMutation<SubmitReviewResponse, Error, SubmitReviewRequest>({
    mutationFn: (payload: SubmitReviewRequest) =>
      ReviewApi.submitReview(payload),
    onSuccess: (data, variables) => {
      // Invalidate all review queries
      queryClient.invalidateQueries({ queryKey: reviewKeys.all });

      // Invalidate restaurant-specific reviews if restaurantId is provided
      if (variables.restaurantId) {
        queryClient.invalidateQueries({
          queryKey: reviewKeys.restaurant(variables.restaurantId),
        });
      }

      // Invalidate orders queries so order shows as reviewed
      queryClient.invalidateQueries({ queryKey: ["orders"] });
    },
  });
};

/**
 * Hook: Report Abusive / Offensive Review
 * Allows customers/admins to flag inappropriate reviews.
 */
export const useReportAbuse = () => {
  const queryClient = useQueryClient();

  return useMutation<
    unknown,
    Error,
    { reviewId: string; payload: ReportAbuseRequest }
  >({
    mutationFn: ({ reviewId, payload }) =>
      ReviewApi.reportAbuse(reviewId, payload),
    onSuccess: () => {
      // Invalidate review lists & stats so reported badge updates
      queryClient.invalidateQueries({ queryKey: reviewKeys.all });
    },
  });
};



