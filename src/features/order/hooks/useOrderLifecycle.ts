import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { orderApi } from "../api/order.api";
import { orderKeys } from "./useOrder.hooks";
import type {
  ApiResponse,
  CancelOrderRequest,
  CancelOrderResponse,
  DeliveryInstructionsRequest,
  OrderInvoiceResponse,
  ReorderResponse,
} from "../order.types";

/**
 * Hook to retrieve tax-compliant invoice for a specific order
 */
export const useOrderInvoice = (orderId: string, enabled = true) => {
  return useQuery<ApiResponse<OrderInvoiceResponse>, Error>({
    queryKey: [...orderKeys.detail(orderId), "invoice"] as const,
    queryFn: () => orderApi.getOrderInvoice(orderId),
    enabled: Boolean(orderId && enabled),
    staleTime: 10 * 60 * 1000,
  });
};

/**
 * Hook to cancel an ongoing order with cancellation reason and trigger automated refund
 */
export const useCancelOrder = () => {
  const queryClient = useQueryClient();

  return useMutation<
    ApiResponse<CancelOrderResponse>,
    Error,
    { orderId: string; data: CancelOrderRequest }
  >({
    mutationFn: ({ orderId, data }) => orderApi.cancelOrder(orderId, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: orderKeys.all });
      queryClient.invalidateQueries({ queryKey: orderKeys.detail(variables.orderId) });
    },
  });
};

/**
 * Hook to reorder items from a previous order with availability checks
 */
export const useReorder = () => {
  const queryClient = useQueryClient();

  return useMutation<ApiResponse<ReorderResponse>, Error, string>({
    mutationFn: (orderId: string) => orderApi.reorder(orderId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: orderKeys.all });
    },
  });
};

/**
 * Hook to update special delivery instructions and drop-off preferences
 */
export const useUpdateDeliveryInstructions = () => {
  const queryClient = useQueryClient();

  return useMutation<
    ApiResponse<unknown>,
    Error,
    { orderId: string; data: DeliveryInstructionsRequest }
  >({
    mutationFn: ({ orderId, data }) =>
      orderApi.updateDeliveryInstructions(orderId, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: orderKeys.detail(variables.orderId) });
    },
  });
};
