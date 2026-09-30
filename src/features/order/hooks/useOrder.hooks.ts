import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import { orderApi } from "../api/order.api";
import type {
  ApiResponse,
  AssignOrderRequest,
  ConfirmDeliveryRequest,
  CreateOrderRequest,
  OrderResponse,
  UnassignOrderRequest,
  UpdateOrderLocationRequest,
  UpdateOrderStatusRequest,
  UpdatePaymentStatusRequest,
  UserOrderQueryOrder,
} from "../order.types";

// =========================
// Query Keys
// =========================

export const orderKeys = {
  all: ["orders"] as const,

  user: (userId: string) =>
    [...orderKeys.all, "user", userId] as const,

  partner: (partnerId: string) =>
    [...orderKeys.all, "partner", partnerId] as const,

  detail: (orderId: string) =>
    [...orderKeys.all, "detail", orderId] as const,
};

// =========================
// Queries
// =========================
// get All customer order details
export const useUserOrders = (
  userId: string,
  options?: {
    enabled?: boolean;
    refetchInterval?: number | false | ((query: any) => number | false);
  }
) => {
  // Backend returns { orders: [...] } wrapped in ApiResponse
  return useQuery<ApiResponse<UserOrderQueryOrder[]>, Error>({
    queryKey: orderKeys.user(userId),
    queryFn: () => orderApi.getUserOrders<UserOrderQueryOrder[]>(userId),
    enabled: options?.enabled !== false && !!userId,
    staleTime: 1000 * 15,
    refetchInterval: options?.refetchInterval,
    refetchOnMount: true,
    refetchOnReconnect: true,
  });
};

export const usePartnerOrders = (partnerId: string) => {
  return useQuery<ApiResponse<OrderResponse[]>, Error>({
    queryKey: orderKeys.partner(partnerId),
    queryFn: () =>
      orderApi.getPartnerOrders<OrderResponse[]>(partnerId),
    enabled: !!partnerId,
  });
};

export const useOrderHistory = (
  userId: string,
  options?: {
    enabled?: boolean;
    refetchInterval?: number | false | ((query: any) => number | false);
  }
) => {
  // Backend returns { orders: [...] } wrapped in ApiResponse
  return useQuery<ApiResponse<UserOrderQueryOrder[]>, Error>({
    queryKey: orderKeys.user(userId),
    queryFn: () => orderApi.getUserOrders<UserOrderQueryOrder[]>(userId),
    enabled: options?.enabled !== false && !!userId,
    staleTime: 1000 * 15,
    refetchInterval: options?.refetchInterval,
    refetchOnMount: true,
    refetchOnReconnect: true,
  });
};

export const useOrderDetail = (
  orderId: string,
  options?: {
    enabled?: boolean;
    refetchInterval?: number | false | ((query: any) => number | false);
  }
) => {
  return useQuery<ApiResponse<OrderResponse>, Error>({
    queryKey: orderKeys.detail(orderId),
    queryFn: () => orderApi.getOrder<OrderResponse>(orderId),
    enabled: options?.enabled !== false && !!orderId,
    refetchInterval: options?.refetchInterval,
    refetchOnMount: true,
    refetchOnReconnect: true,
  });
};

export const useTrackingRoute = (
  orderId: string,
  options?: {
    enabled?: boolean;
    refetchInterval?: number | false | ((query: any) => number | false);
  }
) => {
  return useQuery<ApiResponse<any>, Error>({
    queryKey: [...orderKeys.detail(orderId), "tracking-route"],
    queryFn: () => orderApi.getTrackingRoute(orderId),
    enabled: options?.enabled !== false && !!orderId,
    refetchInterval: options?.refetchInterval,
  });
};

// =========================
// Mutations
// =========================

export const useCreateOrder = () => {
  const queryClient = useQueryClient();

  return useMutation<
    ApiResponse<OrderResponse>,
    Error,
    CreateOrderRequest
  >({
    mutationFn: (data) =>
      orderApi.createOrder<OrderResponse>(data),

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

export const useUpdateOrderStatus = () => {
  const queryClient = useQueryClient();

  return useMutation<
    ApiResponse<OrderResponse>,
    Error,
    {
      orderId: string;
      data: UpdateOrderStatusRequest;
    }
  >({
    mutationFn: ({ orderId, data }) =>
      orderApi.updateOrderStatus<OrderResponse>(
        orderId,
        data,
      ),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: orderKeys.all,
      });
    },
  });
};

export const useUpdatePaymentStatus = () => {
  const queryClient = useQueryClient();

  return useMutation<
    ApiResponse<OrderResponse>,
    Error,
    {
      orderId: string;
      data: UpdatePaymentStatusRequest;
    }
  >({
    mutationFn: ({ orderId, data }) =>
      orderApi.updatePaymentStatus<OrderResponse>(
        orderId,
        data,
      ),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: orderKeys.all,
      });
    },
  });
};

export const useAssignOrder = () => {
  const queryClient = useQueryClient();

  return useMutation<
    ApiResponse<OrderResponse>,
    Error,
    {
      orderId: string;
      data: AssignOrderRequest;
    }
  >({
    mutationFn: ({ orderId, data }) =>
      orderApi.assignOrder<OrderResponse>(
        orderId,
        data,
      ),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: orderKeys.all,
      });
    },
  });
};

export const useUnassignOrder = () => {
  const queryClient = useQueryClient();

  return useMutation<
    ApiResponse<OrderResponse>,
    Error,
    {
      orderId: string;
      data: UnassignOrderRequest;
    }
  >({
    mutationFn: ({ orderId, data }) =>
      orderApi.unassignOrder<OrderResponse>(
        orderId,
        data,
      ),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: orderKeys.all,
      });
    },
  });
};

export const useUpdateOrderLocation = () => {
  const queryClient = useQueryClient();

  return useMutation<
    ApiResponse<OrderResponse>,
    Error,
    {
      orderId: string;
      data: UpdateOrderLocationRequest;
    }
  >({
    mutationFn: ({ orderId, data }) =>
      orderApi.updateOrderLocation<OrderResponse>(
        orderId,
        data,
      ),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: orderKeys.all,
      });
    },
  });
};

export const useRequestDeliveryVerification = () => {
  return useMutation<
    ApiResponse<{ otp: string }>,
    Error,
    string
  >({
    mutationFn: (orderId) =>
      orderApi.requestDeliveryVerification<{
        otp: string;
      }>(orderId),
  });
};

export const useConfirmDelivery = () => {
  const queryClient = useQueryClient();

  return useMutation<
    ApiResponse<OrderResponse>,
    Error,
    {
      orderId: string;
      data: ConfirmDeliveryRequest;
    }
  >({
    mutationFn: ({ orderId, data }) =>
      orderApi.confirmDelivery<OrderResponse>(
        orderId,
        data,
      ),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: orderKeys.all,
      });
    },
  });
};