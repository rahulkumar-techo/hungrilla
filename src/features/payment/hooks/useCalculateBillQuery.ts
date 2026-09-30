import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { checkoutApi, type BillCalculationResult, type CalculateBillRequest } from "@/apis/checkout.api";
import type { CartItem } from "@/store/cart.store";
import type { Address } from "@/features/address/types";
import { DELIVERY_FEE } from "@/store/order.store";

export interface UseCalculateBillParams {
  items: CartItem[];
  address: Address | null;
  couponCode?: string | null;
  tip?: number;
  restaurantId?: string | null;
}

export const checkoutKeys = {
  all: ["checkout"] as const,
  bill: (params: Record<string, any>) => [...checkoutKeys.all, "bill", params] as const,
};

export function buildFallbackBill(
  items: CartItem[],
  couponDiscount = 0,
  tip = 0
): BillCalculationResult {
  const itemTotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const cgstRate = 2.5;
  const sgstRate = 2.5;
  const cgstAmount = Math.round((itemTotal * cgstRate) / 100 * 100) / 100;
  const sgstAmount = Math.round((itemTotal * sgstRate) / 100 * 100) / 100;
  const totalTax = Math.round((cgstAmount + sgstAmount) * 100) / 100;
  const deliveryCharge = items.length > 0 ? DELIVERY_FEE : 0;
  const packagingCharge = items.length > 0 ? 15 : 0;
  const platformFee = items.length > 0 ? 5 : 0;
  const surgeFee = 0;
  const grandTotal = Math.max(
    0,
    itemTotal + totalTax + deliveryCharge + packagingCharge + platformFee + surgeFee + tip - couponDiscount
  );

  return {
    itemTotal,
    taxBreakdown: {
      cgstRate,
      cgstAmount,
      sgstRate,
      sgstAmount,
      totalTax,
    },
    deliveryCharge,
    packagingCharge,
    platformFee,
    surgeFee,
    tip,
    couponDiscount,
    grandTotal,
    totalSavings: couponDiscount,
  };
}

export function useCalculateBillQuery(params: UseCalculateBillParams) {
  const { items, address, couponCode, tip = 0, restaurantId } = params;

  const restId = restaurantId || items[0]?.restaurantId || "rest-default";
  const itemsPayload = useMemo(
    () =>
      items.map((i) => ({
        id: i.id,
        name: i.name,
        price: i.price,
        quantity: i.quantity,
      })),
    [items]
  );

  const itemsKey = useMemo(
    () => items.map((i) => `${i.id}:${i.quantity}:${i.price}`).join(","),
    [items]
  );

  const queryKeyParams = useMemo(
    () => ({
      restaurantId: restId,
      items: itemsKey,
      couponCode: couponCode || "",
      tip,
      addressId: address?.id || "",
      lat: address?.lat ?? 0,
      lng: address?.lng ?? 0,
    }),
    [restId, itemsKey, couponCode, tip, address?.id, address?.lat, address?.lng]
  );

  return useQuery<BillCalculationResult, Error>({
    queryKey: checkoutKeys.bill(queryKeyParams),
    queryFn: async () => {
      if (!items || items.length === 0) {
        return buildFallbackBill([], 0, tip);
      }

      const requestPayload: CalculateBillRequest = {
        restaurantId: restId,
        items: itemsPayload,
        couponCode: couponCode || undefined,
        tip: tip > 0 ? tip : undefined,
        deliveryLocation: address
          ? {
              lat: address.lat ?? 0,
              lng: address.lng ?? 0,
              pinCode: address.pinCode,
              addressLine: address.addressLine,
            }
          : undefined,
      };

      try {
        const response = await checkoutApi.calculateBill(requestPayload);
        const bill =
          (response as any)?.bill ||
          (response as any)?.data?.bill ||
          (response as any)?.data ||
          response;

        if (bill && typeof bill.grandTotal === "number") {
          return {
            itemTotal: bill.itemTotal ?? itemsPayload.reduce((s, i) => s + i.price * i.quantity, 0),
            taxBreakdown: bill.taxBreakdown ?? {
              cgstRate: 2.5,
              cgstAmount: 0,
              sgstRate: 2.5,
              sgstAmount: 0,
              totalTax: 0,
            },
            deliveryCharge: bill.deliveryCharge ?? DELIVERY_FEE,
            packagingCharge: bill.packagingCharge ?? 0,
            platformFee: bill.platformFee ?? 0,
            surgeFee: bill.surgeFee ?? 0,
            tip: bill.tip ?? tip,
            couponDiscount: bill.couponDiscount ?? bill.discount ?? 0,
            grandTotal: bill.grandTotal,
            totalSavings: bill.totalSavings ?? bill.discount ?? (bill.couponDiscount ?? 0),
          };
        }

        return buildFallbackBill(items, 0, tip);
      } catch (err) {
        console.warn("[CalculateBill] Backend calculation fallback:", err);
        return buildFallbackBill(items, 0, tip);
      }
    },
    enabled: items.length > 0,
    staleTime: 30 * 1000, // 30 seconds fresh cache
  });
}
