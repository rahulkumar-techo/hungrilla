import { useQuery } from "@tanstack/react-query";
import { orderApi } from "../api/order.api";
import { ApiResponse, OrderResponse } from "../order.types";
import { orderKeys } from "./useCreateOrderhook";

export const useUserOrders = (orderId: string) => {
    return useQuery<ApiResponse<OrderResponse[]>, Error>({
        queryKey: orderKeys.user(orderId),
        queryFn: () => orderApi.getUserOrders<OrderResponse[]>(orderId),
        enabled: !!orderId,
    });
};