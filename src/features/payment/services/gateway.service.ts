import type { PaymentMethod } from "@/store/order.store";
import type { CardDetails } from "../types";

export interface GatewayPaymentResult {
  success: boolean;
  reason?: string;
  transactionId?: string;
}

/**
 * Abstraction layer for gateway processing (Razorpay / Stripe / UPI intent)
 */
export async function processGatewayPayment(
  _method: PaymentMethod,
  _card: CardDetails
): Promise<GatewayPaymentResult> {
  return { success: true, transactionId: `txn_${Date.now()}` };
}
