import { useCallback } from "react";
import { Alert } from "react-native";
import { formatAddress, type Address } from "@/features/address/types";
import { checkoutApi, type BillCalculationResult } from "@/apis/checkout.api";
import type {
  CreateOrderRequest,
  OrderItem,
} from "@/features/order/order.types";
import type { CartItem } from "@/store/cart.store";
import type { PaymentMethod } from "@/store/order.store";
import type { AuthUser } from "@/features/auth/api/authApi";
import { DELIVERY_FEE } from "@/store/order.store";
import { PAYMENT_METHOD_MAP } from "../types";

export interface BuildOrderParams {
  profile: AuthUser | null;
  address: Address | null;
  items: CartItem[];
  subtotal: number;
  total: number;
  method: PaymentMethod;
  couponCode?: string | null;
  discount?: number;
  bill?: BillCalculationResult | null;
}

export function useOrderPayloadBuilder() {
  const buildPayload = useCallback((params: BuildOrderParams): CreateOrderRequest | null => {
    const { profile, address, items, subtotal, total, method, couponCode, discount = 0, bill } = params;

    if (!address) {
      Alert.alert("Address Required", "Please select a delivery address to continue.");
      return null;
    }

    if (items.length === 0) {
      Alert.alert("Cart Empty", "Please add items to your cart before placing an order.");
      return null;
    }

    const orderItems: OrderItem[] = items.map((item) => ({
      id: Number(item.id) || 0,
      name: item.name,
      price: item.price,
      quantity: item.quantity,
    }));

    const finalSubtotal = bill?.itemTotal ?? subtotal;
    const finalDeliveryCharge = bill?.deliveryCharge ?? DELIVERY_FEE;
    const finalTotal = bill?.grandTotal ?? total;
    const finalDiscount = bill?.couponDiscount ?? (discount > 0 ? discount : undefined);

    return {
      userId: profile?.id || "anonymous_user",
      customerName: profile?.name || "Customer",
      customerPhone: profile?.phone || "9876543210",
      items: orderItems,
      subtotal: finalSubtotal,
      deliveryCharge: finalDeliveryCharge,
      totalAmount: finalTotal,
      deliveryAddress: formatAddress(address),
      pinCode: address.pinCode,
      paymentMethod: PAYMENT_METHOD_MAP[method],
      paymentStatus: "pending",
      orderStatus: "placed",
      couponCode: couponCode ?? undefined,
      discountAmount: finalDiscount && finalDiscount > 0 ? finalDiscount : undefined,
    };
  }, []);

  const validateCartStock = useCallback(async (items: CartItem[]): Promise<boolean> => {
    try {
      const restId = items[0]?.restaurantId || "rest-default";
      const validation = await checkoutApi.validateCart({
        restaurantId: restId,
        items: items.map((i) => ({ id: i.id, quantity: i.quantity })),
      });

      if (!validation.isValid && validation.unavailableItems?.length > 0) {
        Alert.alert(
          "Items Unavailable",
          `Some items in your cart are out of stock: ${validation.unavailableItems.map((u) => u.name).join(", ")}`
        );
        return false;
      }
      return true;
    } catch {
      return true; // Graceful offline/network fallback
    }
  }, []);

  return {
    buildPayload,
    validateCartStock,
  };
}
