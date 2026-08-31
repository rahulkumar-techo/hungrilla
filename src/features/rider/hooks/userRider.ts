import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  DeliveredItemsResponse,
  DeliveredOrder,
  DeliveryOrderStatus,
  RiderEarningsResponse,
} from "../api/rider-api.type";
import {
  driverApi,
  UpdateRiderLocationPayload,
  UpdateRiderLocationResponse,
  UpdateRiderProfilePayload,
  UpdateRiderProfileResponse,
} from "../api/driver.api";

export const earningsKeys = {
  all: ["earnings"] as const,
  detail: () => ["earnings", "detail"] as const,
};

export const deliveryOrdersKeys = {
  all: ["deliveryOrders"] as const,
  list: (riderId: string, status: DeliveryOrderStatus, page: number, limit: number) =>
    ["deliveryOrders", "list", riderId, status, page, limit] as const,
};

// Earning fetched api
export const useRiderEarnings = () => {
  return useQuery<RiderEarningsResponse, Error>({
    queryKey: earningsKeys.detail(),
    queryFn: () => driverApi.getEarnings(),
  });
};

// Toggle rider online/offline status
export const useRiderStatus = () => {
  const queryClient = useQueryClient();
  return useMutation<
    { success: boolean; isOnline: boolean },
    Error,
    { riderId: string; isOnline: boolean }
  >({
    mutationFn: ({ riderId, isOnline }) => driverApi.riderStatus(riderId, isOnline),
    onSuccess: () => {
      // invalidate earnings or a dedicated rider-status query if you add one later
      queryClient.invalidateQueries({ queryKey: earningsKeys.all });
    },
  });
};

// Update rider base GPS location
export const useUpdateRiderLocation = () => {
  const queryClient = useQueryClient();
  return useMutation<
    UpdateRiderLocationResponse,
    Error,
    { id: string; payload: UpdateRiderLocationPayload }
  >({
    mutationFn: ({ id, payload }) => driverApi.updateRiderLocation(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: earningsKeys.all });
    },
  });
};

// Update rider profile (name, phone, profileImage)
export const useUpdateRiderProfile = () => {
  const queryClient = useQueryClient();
  return useMutation<
    UpdateRiderProfileResponse,
    Error,
    { id: string; payload: UpdateRiderProfilePayload }
  >({
    mutationFn: ({ id, payload }) => driverApi.updateRiderProfile(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: earningsKeys.all });
    },
  });
};

export interface UseDeliveredItemsOptions {
  riderId?: string;
  status?: DeliveryOrderStatus;
  page?: number;
  limit?: number;
  enabled?: boolean;
}

export const useDeliveredItems = (
  riderIdOrOptions?: string | UseDeliveredItemsOptions,
  pageArg: number = 1,
  limitArg: number = 10,
  statusArg: DeliveryOrderStatus = "delivered"
) => {
  const options: UseDeliveredItemsOptions =
    typeof riderIdOrOptions === "object"
      ? riderIdOrOptions
      : {
          riderId: riderIdOrOptions,
          page: pageArg,
          limit: limitArg,
          status: statusArg,
        };

  const {
    riderId,
    status = "delivered",
    page = 1,
    limit = 10,
    enabled = true,
  } = options;

  return useQuery<DeliveredItemsResponse, Error>({
    queryKey: deliveryOrdersKeys.list(riderId ?? "", status, page, limit),
    queryFn: () => {
      if (!riderId) {
        throw new Error("Rider ID is required to fetch delivered items");
      }
      return driverApi.deliveredItems({
        riderId,
        params: {
          status,
          page,
          limit,
        },
      });
    },
    enabled: Boolean(riderId) && enabled,
  });
};

export const useDeliverdItems = useDeliveredItems;

// Mutation to update rider live location for an active order (orders/:orderId/location)
export const useUpdateActiveOrderLocation = () => {
  const queryClient = useQueryClient();
  return useMutation<
    { order: DeliveredOrder },
    Error,
    { orderId: string; payload: { lat: number; lng: number; updatedAt: string } }
  >({
    mutationFn: ({ orderId, payload }) =>
      driverApi.updateOrderLocation(orderId, payload),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: deliveryOrdersKeys.all });
    },
  });
};

// Mutation to update active order delivery status (orders/:orderId/status)
export const useUpdateRiderOrderStatus = () => {
  const queryClient = useQueryClient();
  return useMutation<
    { order: DeliveredOrder },
    Error,
    { orderId: string; status: DeliveryOrderStatus }
  >({
    mutationFn: ({ orderId, status }) =>
      driverApi.updateOrderStatus(orderId, status),
    onSuccess: (data, variables) => {
      if (data?.order) {
        queryClient.setQueryData(["activeOrderDetails", variables.orderId], data);
      }
      queryClient.invalidateQueries({ queryKey: ["activeOrderDetails", variables.orderId] });
      queryClient.invalidateQueries({ queryKey: deliveryOrdersKeys.all });
      queryClient.invalidateQueries({ queryKey: earningsKeys.all });
    },
  });
};

// Mutation to update order payment status (orders/:orderId/payment)
export const useUpdateOrderPaymentStatus = () => {
  const queryClient = useQueryClient();
  return useMutation<
    { order: { id: string; paymentStatus: string } },
    Error,
    { orderId: string; status?: "paid" | "pending" | "failed" | string }
  >({
    mutationFn: ({ orderId, status = "paid" }) =>
      driverApi.updatePaymentStatus(orderId, status),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["activeOrderDetails", variables.orderId] });
      queryClient.invalidateQueries({ queryKey: deliveryOrdersKeys.all });
      queryClient.invalidateQueries({ queryKey: earningsKeys.all });
    },
  });
};

export { useRiderNotification, useRiderNotifications } from "./useRiderNotification";

