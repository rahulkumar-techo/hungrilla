// src/features/payment/hooks/usePayment.ts
import { useRouter } from "expo-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Alert } from "react-native";

import { useAddressSelection } from "@/features/address";
import { formatAddress } from "@/features/address/types";
import { useCreateOrder } from "@/features/order/hooks";
import { useCheckCouponValidation } from "@/features/offersAndCupons/hooks/useCheckCouponValidation";
import type {
  PaymentMethod as ApiPaymentMethod,
  CreateOrderRequest,
  OrderItem,
} from "@/features/order/order.types";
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
  const { selectedAddress: address } = useAddressSelection();
  const clearCart = useCart((s) => s.clearCart);

  const { mutate: createOrder, isPending: creatingOrder } = useCreateOrder();

  // ---- Coupon state ----------------------------------------------------
  const {
    discount,
    couponCode,
    isLoading: isValidatingCoupon,
    validateCoupon,
    removeCoupon,
  } = useCheckCouponValidation();

  const [method, setMethod] = useState<PaymentMethod>("UPI");
  const [card, setCard] = useState<CardDetails>(EMPTY_CARD);
  const [cardErrors, setCardErrors] = useState<Record<string, string>>({});
  const [stage, setStage] = useState<Stage>("idle");
  const [orderPlaced, setOrderPlaced] = useState(false);

  // Mirrors `orderPlaced` but is readable synchronously (state updates are
  // async). We need this so the cart/address guard effect below doesn't
  // fire on the render that happens between clearCart() and the
  // setOrderPlaced(true) state update finishing.
  // const orderPlacedRef = useRef(false);

  const subtotal = useMemo(
    () => items.reduce((sum, i) => sum + i.price * i.quantity, 0),
    [items],
  );

  // Total = subtotal + delivery fee - applied discount (defaults to 0 if no coupon)
  const total = useMemo(
    () => Math.max(0, subtotal + DELIVERY_FEE - discount),
    [subtotal, discount],
  );

  useEffect(() => {
    let isMounted = true;
    if (method === "Card" && isMounted) {
      router.push("/payment/add-card");
    }
    return () => {
      isMounted = false;
    };
  }, [method, router]);


  // Guard: cannot pay without items or a delivery address.
  // useEffect(() => {
  //   let isMounted = true;
  //   if (!orderPlaced && (items.length === 0 || !address)) {
  //     Alert.alert(`${orderPlaced} ${items.length} ${address}`)
  //     router.replace("/cart");
  //   }
  //   return () => {
  //     isMounted = false;
  //   };
  // }, [items.length, address, router,]);



  const updateCard = useCallback((field: keyof CardDetails, value: string) => {
    setCard((prev) => ({ ...prev, [field]: value }));
    setCardErrors((prev) => (prev[field] ? { ...prev, [field]: "" } : prev));
  }, []);

  /**
   * Apply a coupon code to the current cart.
   * Validates against the backend and updates the discount state.
   * Returns the discount amount (> 0) on success, 0 on failure.
   */
  const applyCoupon = useCallback(
    async (code: string): Promise<number> => {
      const cartTotal = subtotal + DELIVERY_FEE;
      return validateCoupon(code, cartTotal);
    },
    [subtotal, validateCoupon]
  );

  /**
   * Remove the currently applied coupon and reset discount to default (0).
   */
  const handleRemoveCoupon = useCallback(() => {
    removeCoupon();
  }, [removeCoupon]);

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
    if (!profile) return null;
    if (!profile?.id || !profile.name || !profile.phone) {
      Alert.alert(
        "Profile incomplete , This is Testing Purpose i'm let you order",
        "Please add your name and phone number before placing an order.",
      );
      // router.push("/profile/edit");
      // return null;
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
      customerPhone: profile.phone ?? "7896541236",
      customerLocation: {
        lat: profile.currentLocation!.lat,
        lng: profile.currentLocation!.lng,
      },
      items: orderItems,
      subtotal,
      deliveryCharge: DELIVERY_FEE,
      totalAmount: total,
      deliveryAddress: formatAddress(address),
      pinCode: address.pinCode,
      paymentMethod: PAYMENT_METHOD_MAP[method],
      paymentStatus: "pending",
      orderStatus: "placed",
      couponCode: couponCode ?? undefined,
      discountAmount: discount > 0 ? discount : undefined,
    };
  }, [profile, address, items, subtotal, total, method, couponCode, discount]);

  const submitOrder = useCallback(
    (payload: CreateOrderRequest) => {

      // Check Inside the Inside Subbmit order because it's a 
      // Guard: cannot pay without items or a delivery address.
      if (!orderPlaced && (items.length === 0 || !address)) {
        Alert.alert(`${orderPlaced} ${items.length} ${address}`)
        router.replace("/cart");
      }

      setStage("placing_order");
      //   fix later
      //   payment

      // OrderConfirmed
      createOrder(payload, {
        onSuccess: (response) => {
          console.log("STEP 1");

          router.replace({
            pathname: "/orderConfirmed",
            params: {
              order: JSON.stringify(response.order),
            },
          });

          console.log("STEP 2");

          clearCart();

          console.log("STEP 3");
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

    if (method === "COD") {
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

    // coupon state
    discount,
    couponCode,
    isValidatingCoupon,
    applyCoupon,
    removeCoupon: handleRemoveCoupon,

    // submission state + action
    isProcessingPayment: stage === "processing_payment",
    isPlacingOrder: stage === "placing_order" || creatingOrder,
    isSubmitting: stage !== "idle" || creatingOrder,
    handlePlaceOrder,
  };
}