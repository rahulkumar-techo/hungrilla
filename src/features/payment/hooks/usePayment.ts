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
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod>("UPI");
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
    if (calculatedBill) {
      const activeDiscount = Math.max(
        calculatedBill.couponDiscount || 0,
        couponValidationDiscount || 0
      );
      if (activeDiscount > (calculatedBill.couponDiscount || 0)) {
        const diff = activeDiscount - (calculatedBill.couponDiscount || 0);
        return {
          ...calculatedBill,
          couponDiscount: activeDiscount,
          totalSavings: (calculatedBill.totalSavings || 0) + diff,
          grandTotal: Math.max(0, calculatedBill.grandTotal - diff),
        };
      }
      return calculatedBill;
    }
    return buildFallbackBill(items, couponValidationDiscount, 0);
  }, [calculatedBill, items, couponValidationDiscount]);

  const subtotal = effectiveBill.itemTotal;
  const deliveryFee = effectiveBill.deliveryCharge;
  const total = effectiveBill.grandTotal;
  const discount = Math.max(effectiveBill.couponDiscount || 0, couponValidationDiscount || 0);

  // Auto-resolve enabled payment method
  const method: PaymentMethod = useMemo(() => {
    if (!paymentMethodsData?.methods || paymentMethodsData.methods.length === 0) {
      return selectedMethod;
    }
    const currentOption = paymentMethodsData.methods.find(
      (m) => m.id.toLowerCase() === selectedMethod.toLowerCase()
    );
    if (currentOption && !currentOption.isEnabled) {
      const firstEnabled = paymentMethodsData.methods.find((m) => m.isEnabled);
      if (firstEnabled) {
        return firstEnabled.id.toLowerCase() === "cod"
          ? "COD"
          : firstEnabled.id.toLowerCase() === "card"
          ? "Card"
          : "UPI";
      }
    }
    return selectedMethod;
  }, [paymentMethodsData, selectedMethod]);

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
      if (!items || items.length === 0 || subtotal <= 0) {
        throw new Error("Please add items to your cart before applying a coupon.");
      }
      const cartTotal = subtotal + deliveryFee;
      const restaurantId = items[0]?.restaurantId || undefined;
      const appliedDiscount = await validateCoupon({
        code,
        subtotal,
        cartTotal,
        deliveryCharge: deliveryFee,
        restaurantId,
      });
      return appliedDiscount;
    },
    [items, subtotal, deliveryFee, validateCoupon]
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

    setStage("placing_order");

    try {
      // 1. Verify real-time stock
      const isStockValid = await validateCartStock(items);
      if (!isStockValid) {
        setStage("idle");
        return;
      }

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
      if (!payload) {
        setStage("idle");
        return;
      }

      // 3. Process COD vs Online Gateway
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
    setMethod: setSelectedMethod,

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