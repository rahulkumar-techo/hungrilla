import { useRouter } from "expo-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Alert } from "react-native";

import { useAddressSelection } from "@/features/address";
import { useCreateOrder } from "@/features/order/hooks";
import { useCheckCouponValidation } from "@/features/offersAndCupons/hooks/useCheckCouponValidation";
import type { CreateOrderRequest } from "@/features/order/order.types";
import { getTotalItems, useCart } from "@/store/cart.store";
import { DELIVERY_FEE, type PaymentMethod } from "@/store/order.store";
import { useUserStore } from "@/store/user.store";

import { PAYMENT_METHODS, type PaymentStage } from "../types";
import { processGatewayPayment } from "../services/gateway.service";
import { useCardForm } from "./useCardForm";
import { useOrderPayloadBuilder } from "./useOrderPayloadBuilder";
import { useCalculateBillQuery, buildFallbackBill } from "./useCalculateBillQuery";
import { usePaymentMethodsQuery } from "./usePaymentMethodsQuery";

export { PAYMENT_METHODS } from "../types";

export function usePayment() {
  const router = useRouter();

  // Stores & Context
  const items = useCart((s) => s.items);
  const profile = useUserStore((s) => s.user);
  const totalItems = useCart((s) => getTotalItems(s));
  const { selectedAddress: address } = useAddressSelection();
  const clearCart = useCart((s) => s.clearCart);

  // Sub-hooks
  const { card, cardErrors, updateCard, validateCard } = useCardForm();
  const { buildPayload, validateCartStock } = useOrderPayloadBuilder();
  const { mutate: createOrder, isPending: creatingOrder } = useCreateOrder();
  const {
    discount: couponValidationDiscount,
    couponCode,
    isLoading: isValidatingCoupon,
    validateCoupon,
    removeCoupon,
  } = useCheckCouponValidation();

  // Dynamic Payment Methods from Backend API
  const { data: paymentMethodsData, isLoading: isLoadingPaymentMethods } = usePaymentMethodsQuery();

  // Local State
  const [method, setMethod] = useState<PaymentMethod>("UPI");
  const [stage, setStage] = useState<PaymentStage>("idle");

  // Dynamic Backend Bill Calculation via /api/checkout/calculate-bill
  const {
    data: calculatedBill,
    isLoading: isBillLoading,
    isFetching: isBillFetching,
    isError: isBillError,
    refetch: recalculateBill,
  } = useCalculateBillQuery({
    items,
    address,
    couponCode,
    tip: 0,
    restaurantId: items[0]?.restaurantId || null,
  });

  // Effective Bill (uses backend API result, with robust fallback)
  const effectiveBill = useMemo(() => {
    if (calculatedBill) return calculatedBill;
    return buildFallbackBill(items, couponValidationDiscount, 0);
  }, [calculatedBill, items, couponValidationDiscount]);

  const subtotal = effectiveBill.itemTotal;
  const deliveryFee = effectiveBill.deliveryCharge;
  const total = effectiveBill.grandTotal;
  const discount = effectiveBill.couponDiscount || couponValidationDiscount;

  // Auto-select first active payment method if currently selected is disabled on backend
  useEffect(() => {
    if (paymentMethodsData?.methods && paymentMethodsData.methods.length > 0) {
      const currentOption = paymentMethodsData.methods.find(
        (m) => m.id.toLowerCase() === method.toLowerCase()
      );
      if (currentOption && !currentOption.isEnabled) {
        const firstEnabled = paymentMethodsData.methods.find((m) => m.isEnabled);
        if (firstEnabled) {
          const mappedMethod: PaymentMethod =
            firstEnabled.id.toLowerCase() === "cod"
              ? "COD"
              : firstEnabled.id.toLowerCase() === "card"
              ? "Card"
              : "UPI";
          setMethod(mappedMethod);
        }
      }
    }
  }, [paymentMethodsData, method]);

  // Navigation effect for card entry
  useEffect(() => {
    let isMounted = true;
    if (method === "Card" && isMounted && !card.number) {
      router.push("/payment/add-card");
    }
    return () => {
      isMounted = false;
    };
  }, [method, card.number, router]);

  // Coupon Handlers
  const applyCoupon = useCallback(
    async (code: string): Promise<number> => {
      const cartTotal = subtotal + deliveryFee;
      const appliedDiscount = await validateCoupon(code, cartTotal);
      return appliedDiscount;
    },
    [subtotal, deliveryFee, validateCoupon]
  );

  // Order Submission
  const submitOrder = useCallback(
    (payload: CreateOrderRequest) => {
      setStage("placing_order");

      createOrder(payload, {
        onSuccess: (response: any) => {
          setStage("idle");
          const confirmedOrder = response?.order ?? response?.data ?? response;

          router.replace({
            pathname: "/orderConfirmed",
            params: {
              order: JSON.stringify(confirmedOrder),
            },
          });

          clearCart();
        },
        onError: (error) => {
          setStage("idle");
          Alert.alert(
            "Order failed",
            error.message || "Something went wrong. Please try again."
          );
        },
      });
    },
    [createOrder, clearCart, router]
  );

  // Main Checkout Trigger
  const handlePlaceOrder = useCallback(async () => {
    if (stage !== "idle" || creatingOrder) return;

    if (method === "Card" && !validateCard()) return;

    // 1. Verify real-time stock
    const isStockValid = await validateCartStock(items);
    if (!isStockValid) return;

    // 2. Build full order payload with backend calculated bill
    const payload = buildPayload({
      profile,
      address,
      items,
      subtotal,
      total,
      method,
      couponCode,
      discount,
      bill: effectiveBill,
    });
    if (!payload) return;

    // 3. Process COD vs Online Gateway
    if (method === "COD") {
      submitOrder(payload);
      return;
    }

    setStage("processing_payment");
    try {
      const result = await processGatewayPayment(method, card);

      if (!result.success) {
        setStage("idle");
        Alert.alert(
          "Payment failed",
          result.reason || "We couldn't process your payment. Please try again."
        );
        return;
      }

      submitOrder(payload);
    } catch (e: any) {
      setStage("idle");
      Alert.alert("Payment failed", e?.message || "An unexpected error occurred.");
    }
  }, [
    stage,
    creatingOrder,
    method,
    card,
    validateCard,
    validateCartStock,
    items,
    buildPayload,
    profile,
    address,
    subtotal,
    total,
    couponCode,
    discount,
    effectiveBill,
    submitOrder,
  ]);

  return {
    // Cart & Dynamic Pricing Data (from /api/checkout/calculate-bill)
    items,
    address,
    subtotal,
    deliveryFee,
    total,
    totalItems,
    DELIVERY_FEE,
    bill: effectiveBill,
    isCalculatingBill: isBillLoading || isBillFetching,
    isBillError,
    recalculateBill,

    // Payment Selection & API Channels (from /api/payments/methods)
    methods: PAYMENT_METHODS,
    availablePaymentMethods: paymentMethodsData?.methods ?? [],
    recommendedPaymentMethod: paymentMethodsData?.recommendedMethod,
    codLimit: paymentMethodsData?.codLimit,
    isLoadingPaymentMethods,
    method,
    setMethod,

    // Card Form
    card,
    updateCard,
    cardErrors,

    // Coupon State
    discount,
    couponCode,
    isValidatingCoupon,
    applyCoupon,
    removeCoupon,

    // Submission Status & Triggers
    isProcessingPayment: stage === "processing_payment",
    isPlacingOrder: stage === "placing_order" || creatingOrder,
    isSubmitting: stage !== "idle" || creatingOrder,
    handlePlaceOrder,
  };
}