import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo } from "react";
import { useUserOrders } from "@/features/order/hooks";
import { useUserStore } from "@/store/user.store";
import { ReviewApi } from "../api/review.api";
import type {
  ReportAbuseRequest,
  ReportAbuseResponse,
  ReviewsResponse,
  SubmitReviewRequest,
  SubmitReviewResponse,
} from "../review-types";
import { reviewKeys } from "../review.key";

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
 * Hook: Check if current customer is eligible to write a review.
 * Following Zomato & Swiggy standard: Only customers with a delivered/completed
 * order from this specific restaurant can write a review.
 */
export const useCanReviewRestaurant = (
  restaurantId?: string,
  options?: QueryHookOptions
) => {
  const user = useUserStore((s) => s.user);
  const { data: userOrdersData, isLoading } = useUserOrders(user?.id ?? "", {
    enabled: options?.enabled !== false && !!restaurantId && !!user?.id,
  });

  const deliveredOrder = useMemo(() => {
    if (!restaurantId || !user?.id) return null;
    const orders = userOrdersData?.orders ?? [];
    return (
      orders.find((ord) => {
        const matchesRest =
          ord.restaurantId === restaurantId ||
          (ord as any)?.restaurant_id === restaurantId;
        const st = (ord.orderStatus || "").toLowerCase().trim();
        const isDelivered =
          st === "delivered" || st === "completed" || st === "done";
        return matchesRest && isDelivered;
      }) ?? null
    );
  }, [restaurantId, user?.id, userOrdersData?.orders]);

  return {
    canReview: Boolean(deliveredOrder),
    eligibleOrder: deliveredOrder,
    isLoading,
  };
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
 * Allows customers to flag inappropriate reviews.
 */
export const useReportAbuse = () => {
  const queryClient = useQueryClient();

  return useMutation<
    ReportAbuseResponse,
    Error,
    { reviewId: string; payload: ReportAbuseRequest }
  >({
    mutationFn: ({ reviewId, payload }) =>
      ReviewApi.reportAbuse(reviewId, payload),
    onSuccess: () => {
      // Invalidate review queries so reported state updates
      queryClient.invalidateQueries({ queryKey: reviewKeys.all });
    },
  });
};
