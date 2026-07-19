import { orderApi } from "../api/order.api";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ApiResponse, CreateOrderRequest, OrderResponse } from "../order.types";

export const orderKeys = {
  all: ["orders"] as const,
  user: (userId: string) => [...orderKeys.all, "user", userId] as const,
  partner: (partnerId: string) =>
    [...orderKeys.all, "partner", partnerId] as const,
};

export const useCreateOrder = () => {
  const queryClient = useQueryClient();

  return useMutation<ApiResponse<OrderResponse>, Error, CreateOrderRequest>({
    mutationFn: (data) => orderApi.createOrder<OrderResponse>(data),

    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: orderKeys.all,
      });

      queryClient.invalidateQueries({
        queryKey: orderKeys.user(variables.userId),
      });
    },
  });
};