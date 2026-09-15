import type { PaymentMethod as ApiPaymentMethod } from "@/features/order/order.types";
import type { PaymentMethod } from "@/store/order.store";

export interface CardDetails {
  holderName: string;
  number: string;
  expiry: string;
  cvv: string;
}

export const EMPTY_CARD: CardDetails = {
  holderName: "",
  number: "",
  expiry: "",
  cvv: "",
};

export type PaymentStage = "idle" | "processing_payment" | "placing_order";

export const PAYMENT_METHODS: { method: PaymentMethod; subtitle?: string }[] = [
  { method: "UPI", subtitle: "Google Pay, PhonePe, Paytm" },
  { method: "Card", subtitle: "Credit / Debit card" },
  { method: "COD", subtitle: "Pay with cash on delivery" },
];

export const PAYMENT_METHOD_MAP: Record<PaymentMethod, ApiPaymentMethod> = {
  UPI: "online",
  Card: "online",
  COD: "cod",
};
