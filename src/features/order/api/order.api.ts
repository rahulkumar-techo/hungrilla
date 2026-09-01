// order.api.ts

import { api } from "@/apis";
import type {
  ApiResponse,
  CreateOrderRequest,
  UpdateOrderStatusRequest,
  UpdatePaymentStatusRequest,
  AssignOrderRequest,
  UnassignOrderRequest,
  UpdateOrderLocationRequest,
  ConfirmDeliveryRequest,
  // UserOrderQueryResponse,
} from "../order.types";

// =========================
// API
// =========================
// Each method is generic over its response `data` payload (defaulting to
// `unknown`) so callers can specify the concrete shape they expect, e.g.
// `orderApi.createOrder<OrderResponse>(payload)`.

export const orderApi = {
  /**
   * @route   POST /api/orders
   * @desc    Place a new order
   * @access  Private (Customer/Admin)
   */
  async createOrder<T = unknown>(
    data: CreateOrderRequest,
  ): Promise<ApiResponse<T>> {
    const { data: response } = await api.post<ApiResponse<T>>(
      "/orders",
      data,
    );
    return response;
  },

  /**
   * @route   GET /api/orders/user/:userId
   * @desc    Retrieve all orders for a specific customer
   * @access  Private (Customer - Self/Admin)
   */
  async getUserOrders<T = unknown>(userId: string) {
    if (!userId) throw new Error("UserId not provided")
    const res = await api.get<ApiResponse<T>>(`/orders/user/${userId}`);
    return res.data;
  },

  /**
   * @route   GET /api/orders/:orderId
   * @desc    Retrieve details of a specific order
   * @access  Private
   */
  async getOrder<T = unknown>(orderId: string): Promise<ApiResponse<T>> {
    const { data: response } = await api.get<ApiResponse<T>>(`/orders/${orderId}`);
    return response;
  },

  /**
   * @route   GET /api/orders/partner/:partnerId
   * @desc    Retrieve all orders assigned to a delivery partner
   * @access  Private (Delivery Partner - Self/Admin)
   */
  async getPartnerOrders<T = unknown>(
    partnerId: string,
  ): Promise<ApiResponse<T>> {
    const { data } = await api.get<ApiResponse<T>>(
      `/orders/partner/${partnerId}`,
    );
    return data;
  },

  /**
   * @route   PATCH /api/orders/:id/status
   * @desc    Update the status of an order
   * @access  Private (Admin/Delivery Partner)
   */
  async updateOrderStatus<T = unknown>(
    orderId: string,
    data: UpdateOrderStatusRequest,
  ): Promise<ApiResponse<T>> {
    const { data: response } = await api.patch<ApiResponse<T>>(
      `/orders/${orderId}/status`,
      data,
    );
    return response;
  },

  /**
   * @route   PATCH /api/orders/:id/payment
   * @desc    Update the payment status of an order
   * @access  Private (Admin/Delivery Partner)
   */
  async updatePaymentStatus<T = unknown>(
    orderId: string,
    data: UpdatePaymentStatusRequest,
  ): Promise<ApiResponse<T>> {
    const { data: response } = await api.patch<ApiResponse<T>>(
      `/orders/${orderId}/payment`,
      data,
    );
    return response;
  },

  /**
   * @route   PATCH /api/orders/:id/assign
   * @desc    Assign an order to a delivery partner
   * @access  Private (Admin/Delivery Partner - Self Assign)
   */
  async assignOrder<T = unknown>(
    orderId: string,
    data: AssignOrderRequest,
  ): Promise<ApiResponse<T>> {
    const { data: response } = await api.patch<ApiResponse<T>>(
      `/orders/${orderId}/assign`,
      data,
    );
    return response;
  },

  /**
   * @route   PATCH /api/orders/:id/unassign
   * @desc    Remove the assigned delivery partner from an order
   * @access  Private (Admin/Delivery Partner - Own Orders)
   */
  async unassignOrder<T = unknown>(
    orderId: string,
    data: UnassignOrderRequest,
  ): Promise<ApiResponse<T>> {
    const { data: response } = await api.patch<ApiResponse<T>>(
      `/orders/${orderId}/unassign`,
      data,
    );
    return response;
  },

  /**
   * @route   PATCH /api/orders/:id/location
   * @desc    Update delivery partner's current GPS location (REST fallback)
   * @access  Private (Admin/Delivery Partner)
   */
  async updateOrderLocation<T = unknown>(
    orderId: string,
    data: UpdateOrderLocationRequest,
  ): Promise<ApiResponse<T>> {
    const { data: response } = await api.patch<ApiResponse<T>>(
      `/orders/${orderId}/location`,
      data,
    );
    return response;
  },

  /**
   * @route   POST /api/orders/:id/delivery-verification/request
   * @desc    Generate a delivery verification OTP
   * @access  Private (Delivery Partner)
   */
  async requestDeliveryVerification<T = unknown>(
    orderId: string,
  ): Promise<ApiResponse<T>> {
    const { data } = await api.post<ApiResponse<T>>(
      `/orders/${orderId}/delivery-verification/request`,
    );
    return data;
  },

  /**
   * @route   POST /api/orders/:id/delivery-verification/confirm
   * @desc    Confirm delivery using the verification OTP
   * @access  Private (Delivery Partner)
   */
  async confirmDelivery<T = unknown>(
    orderId: string,
    data: ConfirmDeliveryRequest,
  ): Promise<ApiResponse<T>> {
    const { data: response } = await api.post<ApiResponse<T>>(
      `/orders/${orderId}/delivery-verification/confirm`,
      data,
    );
    return response;
  },
};