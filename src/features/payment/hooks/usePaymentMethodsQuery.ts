import { useQuery } from "@tanstack/react-query";
import { paymentsApi, type PaymentOption, type PaymentMethodsData } from "@/apis/payments.api";

export const paymentKeys = {
  all: ["payments"] as const,
  methods: () => [...paymentKeys.all, "methods"] as const,
};

export const usePaymentMethodsQuery = () => {
  return useQuery<PaymentMethodsData, Error>({
    queryKey: paymentKeys.methods(),
    queryFn: async () => {
      try {
        const res = await paymentsApi.getPaymentMethods();
        const data = res?.data || res;
        const methods: PaymentOption[] = Array.isArray(data?.methods)
          ? data.methods
          : Array.isArray(res?.methods)
          ? res.methods
          : Array.isArray(data)
          ? data
          : [];

        return {
          methods,
          razorpayKeyId: data?.razorpayKeyId ?? (res as any)?.razorpayKeyId ?? null,
          recommendedMethod: data?.recommendedMethod ?? (res as any)?.recommendedMethod,
          codLimit: data?.codLimit ?? (res as any)?.codLimit,
        };
      } catch (err) {
        console.warn("[PaymentMethods] API fetch fallback:", err);
        return {
          methods: [
            {
              id: "upi",
              name: "UPI (Google Pay, PhonePe, Paytm)",
              type: "online",
              isEnabled: false,
              description: "Instant UPI payment via app or QR",
            },
            {
              id: "card",
              name: "Credit / Debit Card",
              type: "online",
              isEnabled: false,
              description: "Visa, Mastercard, RuPay, Maestro",
            },
            {
              id: "netbanking",
              name: "Net Banking",
              type: "online",
              isEnabled: false,
              description: "All major Indian banks supported",
            },
            {
              id: "cod",
              name: "Cash on Delivery (COD)",
              type: "offline",
              isEnabled: true,
              description: "Pay with cash at your doorstep",
            },
          ],
          razorpayKeyId: null,
        };
      }
    },
    staleTime: 5 * 60 * 1000,
  });
};
