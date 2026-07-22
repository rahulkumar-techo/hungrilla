// src/features/payment/hooks/usePayment.ts
import { useCallback, useEffect, useMemo, useState } from "react";
import { Alert } from "react-native";
import { useRouter } from "expo-router";

import type {
  CreateOrderRequest,
  OrderItem,
  PaymentMethod as ApiPaymentMethod,
} from "@/features/order/order.types";
import { useCreateOrder } from "@/features/order/hooks";
import { formatAddress, useSelectedAddress } from "@/store/address.store";
import { getTotalItems, useCart } from "@/store/cart.store";
import { DELIVERY_FEE, type PaymentMethod } from "@/store/order.store";
import { useUserStore } from "@/store/user.store";

export const PAYMENT_METHODS: { method: PaymentMethod; subtitle?: string }[] = [
  { method: "UPI", subtitle: "Google Pay, PhonePe, Paytm" },
  { method: "Card", subtitle: "Credit / Debit card" },
  { method: "COD", subtitle: "Pay with cash on delivery" },
];

// UI-level payment method -> API payment method
const PAYMENT_METHOD_MAP: Record<PaymentMethod, ApiPaymentMethod> = {
  UPI: "online",
  Card: "online",
  COD: "cod",
  Cash: "cod",
  Paypal: "online",
  "Apple Pay": "online",
  "Google Pay": "online",
};

interface CardDetails {
  holderName: string;
  number: string;
  expiry: string;
  cvv: string;
}

const EMPTY_CARD: CardDetails = { holderName: "", number: "", expiry: "", cvv: "" };

// "idle" -> nothing happening
// "processing_payment" -> running the (online) payment gateway step
// "placing_order" -> gateway succeeded / COD, order is being created
type Stage = "idle" | "processing_payment" | "placing_order";

/**
 * Stand-in for a real payment gateway call (Razorpay/Stripe/etc).
 * Swap the implementation here once a gateway SDK is wired up — nothing
 * in the UI needs to change.
 */
async function processGatewayPayment(
  _method: PaymentMethod,
  _card: CardDetails,
): Promise<{ success: boolean; reason?: string }> {
  await new Promise((resolve) => setTimeout(resolve, 1200));
  return { success: true };
}

export function usePayment() {
  const router = useRouter();

  const items = useCart((s) => s.items);
  const profile = useUserStore((s) => s.user);
  const totalItems = useCart((s) => getTotalItems(s));
  const address = useSelectedAddress();
  const clearCart = useCart((s) => s.clearCart);

  const { mutate: createOrder, isPending: creatingOrder } = useCreateOrder();

  const [method, setMethod] = useState<PaymentMethod>("UPI");
  const [card, setCard] = useState<CardDetails>(EMPTY_CARD);
  const [cardErrors, setCardErrors] = useState<Record<string, string>>({});
  const [stage, setStage] = useState<Stage>("idle");
  const [orderPlaced, setOrderPlaced] = useState(false);

  const subtotal = useMemo(
    () => items.reduce((sum, i) => sum + i.price * i.quantity, 0),
    [items],
  );
  const total = subtotal + DELIVERY_FEE;

  // Guard: cannot pay without items or a delivery address.
  useEffect(() => {
    if (!orderPlaced && (items.length === 0 || !address)) {
      router.replace("/cart");
    }
  }, [items.length, address, orderPlaced, router]);

  const updateCard = useCallback((field: keyof CardDetails, value: string) => {
    setCard((prev) => ({ ...prev, [field]: value }));
    setCardErrors((prev) => (prev[field] ? { ...prev, [field]: "" } : prev));
  }, []);

  const validateCard = useCallback(() => {
    const next: Record<string, string> = {};

    if (!card.holderName.trim()) next.holderName = "Cardholder name is required";

    const digits = card.number.replace(/\s/g, "");

    if (!digits) next.number = "Card number is required";
    else if (!/^\d{16}$/.test(digits))
      next.number = "Enter a valid 16-digit card number";

    if (!card.expiry.trim()) next.expiry = "Expiry is required";
    else if (!/^\d{2}\/\d{2}$/.test(card.expiry.trim()))
      next.expiry = "Use MM/YY format";

    if (!card.cvv.trim()) next.cvv = "CVV is required";
    else if (!/^\d{3,4}$/.test(card.cvv.trim())) next.cvv = "Enter a valid CVV";

    setCardErrors(next);
    return Object.keys(next).length === 0;
  }, [card]);

  /**
   * Validates profile/address completeness and maps store state into the
   * shape the API expects. Returns null (and surfaces an alert) if the
   * order cannot be built yet.
   */
  const buildOrderPayload = useCallback((): CreateOrderRequest | null => {
    if (!profile?.id || !profile.name || !profile.phone) {
      Alert.alert(
        "Profile incomplete",
        "Please add your name and phone number before placing an order.",
      );
      router.push("/profile/edit");
      return null;
    }

    if (!address) return null;

    const orderItems: OrderItem[] = items.map((item) => ({
      id: Number(item.id),
      name: item.name,
      price: item.price,
      quantity: item.quantity,
    }));

    return {
      id: "",
      userId: profile.id,
      customerName: profile.name,
      customerPhone: profile.phone,
      customerLocation: {
        lat: profile.currentLocation!.lat,
        lng: profile.currentLocation!.lng,
      },
      items: orderItems,
      subtotal,
      deliveryCharge: DELIVERY_FEE,
      totalAmount: total,
      deliveryAddress: formatAddress(address),
      pinCode: address.pincode,
      paymentMethod: PAYMENT_METHOD_MAP[method],
      paymentStatus: "pending",
      orderStatus: "placed",
    };
  }, [profile, address, items, subtotal, total, method, router]);

  const submitOrder = useCallback(
    (payload: CreateOrderRequest) => {
      setStage("placing_order");
    //   fix later 
    //   payment 

    // OrderConfirmed
      createOrder(payload, {
        onSuccess: (response) => {
          setOrderPlaced(true);
          clearCart();
          setStage("idle");
          router.replace({
            pathname: "/orderConfirmed",
            params: { order: JSON.stringify(response.order) },
          });
        },
        onError: (error) => {
          setStage("idle");
          Alert.alert(
            "Order failed",
            error.message || "Something went wrong. Please try again.",
          );
        },
      });
    },
    [createOrder, clearCart, router],
  );

  /**
   * Entry point for the footer button.
   * - COD: no payment step, order is placed right away.
   * - UPI / Card: validates card fields when relevant, runs the payment
   *   step, and only places the order once payment succeeds.
   */
  const handlePlaceOrder = useCallback(async () => {
    if (method === "Card" && !validateCard()) return;

    const payload = buildOrderPayload();
    if (!payload) return;

    if (method === "COD" || method === "Cash") {
      submitOrder(payload);
      return;
    }

    setStage("processing_payment");
    const result = await processGatewayPayment(method, card);

    if (!result.success) {
      setStage("idle");
      Alert.alert(
        "Payment failed",
        result.reason || "We couldn't process your payment. Please try again.",
      );
      return;
    }

    submitOrder(payload);
  }, [method, card, validateCard, buildOrderPayload, submitOrder]);

  return {
    // data needed by the screen
    items,
    address,
    subtotal,
    deliveryFee: DELIVERY_FEE,
    total,
    totalItems,
    methods: PAYMENT_METHODS,

    // payment method selection
    method,
    setMethod,
    DELIVERY_FEE,

    // card form
    card,
    updateCard,
    cardErrors,

    // submission state + action
    isProcessingPayment: stage === "processing_payment",
    isPlacingOrder: stage === "placing_order" || creatingOrder,
    isSubmitting: stage !== "idle" || creatingOrder,
    handlePlaceOrder,
  };
}