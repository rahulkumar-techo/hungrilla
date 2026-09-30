// order.api.ts

import { api } from "@/apis/client";
import type {
  ApiResponse,
  CreateOrderRequest,
  CancelOrderRequest,
  CancelOrderResponse,
  ReorderResponse,
  OrderInvoiceResponse,
  DeliveryInstructionsRequest,
  UpdateOrderStatusRequest,
  UpdatePaymentStatusRequest,
  AssignOrderRequest,
  UnassignOrderRequest,
  UpdateOrderLocationRequest,
  ConfirmDeliveryRequest,
} from "../order.types";

// ============================================================================
// ORDER LIFECYCLE & TRACKING API CLIENT
// ============================================================================

export const orderApi = {
  /**
   * @route   POST /api/orders
   * @desc    Place a new order
   * @access  Private (Customer/Admin)
   */
  async createOrder<T = unknown>(data: CreateOrderRequest): Promise<ApiResponse<T>> {
    const { data: response } = await api.post<ApiResponse<T>>("/orders", data);
    return response;
  },

  /**
   * @route   GET /api/orders/user/:userId
   * @desc    Retrieve all orders for a specific customer
   * @access  Private (Customer - Self/Admin)
   */
  async getUserOrders<T = unknown>(userId: string): Promise<ApiResponse<T>> {
    if (!userId) throw new Error("UserId not provided");
    const { data: response } = await api.get<ApiResponse<T>>(`/orders/user/${userId}`);
    return response;
  },

  /**
   * @route   GET /api/orders/:id
   * @desc    Single order retrieval for real-time order tracking and deep links
   * @access  Private
   */
  async getOrder<T = unknown>(orderId: string): Promise<ApiResponse<T>> {
    const { data: response } = await api.get<ApiResponse<T>>(`/orders/${orderId}`);
    return response;
  },

  /**
   * @route   POST /api/orders/:id/cancel
   * @desc    Customer order cancellation with reason, status check & automated refund trigger
   * @access  Private (Customer - Self/Admin)
   */
  async cancelOrder(
    orderId: string,
    data: CancelOrderRequest
  ): Promise<ApiResponse<CancelOrderResponse>> {
    const { data: response } = await api.post<ApiResponse<CancelOrderResponse>>(
      `/orders/${orderId}/cancel`,
      data
    );
    return response;
  },

  /**
   * @route   POST /api/orders/:id/reorder
   * @desc    1-click re-order with real-time stock/menu availability verification
   * @access  Private (Customer)
   */
  async reorder(orderId: string): Promise<ApiResponse<ReorderResponse>> {
    const { data: response } = await api.post<ApiResponse<ReorderResponse>>(
      `/orders/${orderId}/reorder`
    );
    return response;
  },

  /**
   * @route   GET /api/orders/:id/invoice
   * @desc    Tax-compliant customer invoice with restaurant details and GST breakdown
   * @access  Private (Customer - Self/Admin)
   */
  async getOrderInvoice(orderId: string): Promise<ApiResponse<OrderInvoiceResponse>> {
    const { data: response } = await api.get<ApiResponse<OrderInvoiceResponse>>(
      `/orders/${orderId}/invoice`
    );
    return response;
  },

  /**
   * @route   PATCH /api/orders/:id/instructions
   * @desc    Update special delivery instructions / drop-off preferences
   * @access  Private (Customer)
   */
  async updateDeliveryInstructions<T = unknown>(
    orderId: string,
    data: DeliveryInstructionsRequest
  ): Promise<ApiResponse<T>> {
    const { data: response } = await api.patch<ApiResponse<T>>(
      `/orders/${orderId}/instructions`,
      data
    );
    return response;
  },

  /**
   * @route   GET /api/orders/partner/:partnerId
   * @desc    Retrieve all orders assigned to a delivery partner
   * @access  Private (Delivery Partner - Self/Admin)
   */
  async getPartnerOrders<T = unknown>(partnerId: string): Promise<ApiResponse<T>> {
    const { data } = await api.get<ApiResponse<T>>(`/orders/partner/${partnerId}`);
    return data;
  },

  /**
   * @route   PATCH /api/orders/:id/status
   * @desc    Update the status of an order
   * @access  Private (Admin/Delivery Partner)
   */
  async updateOrderStatus<T = unknown>(
    orderId: string,
    data: UpdateOrderStatusRequest
  ): Promise<ApiResponse<T>> {
    const { data: response } = await api.patch<ApiResponse<T>>(
      `/orders/${orderId}/status`,
      data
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
    data: UpdatePaymentStatusRequest
  ): Promise<ApiResponse<T>> {
    const { data: response } = await api.patch<ApiResponse<T>>(
      `/orders/${orderId}/payment`,
      data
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
    data: AssignOrderRequest
  ): Promise<ApiResponse<T>> {
    const { data: response } = await api.patch<ApiResponse<T>>(
      `/orders/${orderId}/assign`,
      data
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
    data: UnassignOrderRequest
  ): Promise<ApiResponse<T>> {
    const { data: response } = await api.patch<ApiResponse<T>>(
      `/orders/${orderId}/unassign`,
      data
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
    data: UpdateOrderLocationRequest
  ): Promise<ApiResponse<T>> {
    const { data: response } = await api.patch<ApiResponse<T>>(
      `/orders/${orderId}/location`,
      data
    );
    return response;
  },

  /**
   * @route   POST /api/orders/:id/delivery-verification/request
   * @desc    Generate a delivery verification OTP
   * @access  Private (Delivery Partner)
   */
  async requestDeliveryVerification<T = unknown>(orderId: string): Promise<ApiResponse<T>> {
    const { data } = await api.post<ApiResponse<T>>(
      `/orders/${orderId}/delivery-verification/request`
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
    data: ConfirmDeliveryRequest
  ): Promise<ApiResponse<T>> {
    const { data: response } = await api.post<ApiResponse<T>>(
      `/orders/${orderId}/delivery-verification/confirm`,
      data
    );
    return response;
  },

  /**
   * @route   GET /api/orders/:id/tracking-route
   * @desc    Fetch live delivery route, partner coordinates, pickup and drop waypoints
   * @access  Private (Customer/Admin/Delivery Partner)
   */
  async getTrackingRoute<T = unknown>(orderId: string): Promise<ApiResponse<T>> {
    const { data: response } = await api.get<ApiResponse<T>>(
      `/orders/${orderId}/tracking-route`
    );
    return response;
  },
};