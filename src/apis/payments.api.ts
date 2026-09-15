import { api } from "./client";

// ============================================================================
// PAYMENT GATEWAY & REFUND TYPE DEFINITIONS
// ============================================================================

export type PaymentChannelType = "upi" | "card" | "netbanking" | "cod" | "wallet" | "online" | "offline";

export interface PaymentMethodOffer {
  id: string;
  title: string;
  description: string;
  discountText: string;
  bank?: string;
}

export interface PaymentOption {
  id: string;
  name: string;
  type: string;
  isEnabled: boolean;
  description?: string;
  unavailableReason?: string;
  icon?: string;
  subtitle?: string;
  supportedBanks?: string[];
  offers?: PaymentMethodOffer[];
}

export interface PaymentMethodsData {
  methods: PaymentOption[];
  razorpayKeyId?: string | null;
  recommendedMethod?: string;
  codLimit?: number;
}

export interface PaymentMethodsResponse {
  success: boolean;
  data?: PaymentMethodsData;
  methods?: PaymentOption[];
  razorpayKeyId?: string | null;
  recommendedMethod?: string;
  codLimit?: number;
}

/**
 * Payload sent to trigger automated or manual Razorpay gateway refund
 */
export interface RazorpayRefundRequest {
  orderId: string;
  paymentId: string; // Razorpay payment ID (e.g., pay_K3s8d...)
  amount: number;    // Refund amount in INR
  reason: string;    // Cancellation or dispute reason
  speed?: "normal" | "optimum";
  receipt?: string;
  notes?: Record<string, string>;
}

export interface RazorpayRefundResponse {
  success: boolean;
  refundId: string;  // Razorpay refund ID (e.g., rfn_L9w2e...)
  paymentId: string;
  orderId: string;
  amount: number;
  currency: string;
  status: "processed" | "pending" | "failed";
  speedProcessed?: string;
  createdAt: string;
  message: string;
}

// ============================================================================
// PAYMENT API CLIENT
// ============================================================================

export const paymentsApi = {
  /**
   * @route   GET /api/payments/methods
   * @desc    Retrieve available payment options (UPI, Card, Netbanking, COD) with live status & razorpayKeyId
   * @access  Private (Customer)
   * @returns Promise<PaymentMethodsResponse>
   */
  async getPaymentMethods(): Promise<PaymentMethodsResponse> {
    const { data } = await api.get<PaymentMethodsResponse>("/payments/methods");
    return data;
  },

  /**
   * @route   POST /api/payments/razorpay/refund
   * @desc    Process Razorpay payment gateway refund for cancelled orders or failed fulfillment
   * @access  Private (Customer / System Admin)
   * @param   payload Refund details including paymentId, amount, and reason
   * @returns Promise<RazorpayRefundResponse>
   */
  async processRazorpayRefund(
    payload: RazorpayRefundRequest
  ): Promise<RazorpayRefundResponse> {
    const { data } = await api.post<RazorpayRefundResponse>(
      "/payments/razorpay/refund",
      payload
    );
    return data;
  },
};
