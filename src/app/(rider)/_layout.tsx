// app/(rider)/_layout.tsx
import { useState, useCallback, useEffect, useRef } from "react";
import { Redirect, Stack, router } from "expo-router";
import { Modal, Vibration, AppState, View, StyleSheet } from "react-native";
import BroadcastOrderCard from "@/features/rider/components/BroadcastOrderCard";
import { useSocketEvent } from "@/hooks";
import { api } from "@/apis";
import soundService from "@/services/sound.service";
import { useUserStore } from "@/store/user.store";
import { screenTransition } from "@/lib/screenTransitions";


type BroadcastOrder = {
  id: string;
  orderStatus: string;
  restaurantId: string;
  deliveryAddress: string;
  pinCode: string;
  totalAmount: number;
  paymentMethod: string;
  broadcastExpiresAt: number;
  broadcastRadiusKm: number;
  offerDistanceKm?: number;
  offerRadiusKm?: number;
};

type BroadcastPayload = {
  order: BroadcastOrder;
  expiresAt: number;
  radiusKm: number;
};

// Vibrate 500ms, pause 500ms, repeat
const VIBRATION_PATTERN = [500, 500];

export default function RiderLayout() {
  const user = useUserStore((state) => state.user);
  const isHydrated = useUserStore((state) => state.isHydrated);
  const isAuthenticated = useUserStore((state) => state.isAuthenticated);

  const [broadcast, setBroadcast] = useState<BroadcastPayload | null>(null);
  const isRingingRef = useRef(false);

  const isDeliveryPartner = isAuthenticated && user?.role === "delivery";

  const stopRinging = useCallback(() => {
    if (!isRingingRef.current) return;
    isRingingRef.current = false;
    Vibration.cancel();
    soundService.stop("alert");
    soundService.stop("notification");
  }, []);

  const startRinging = useCallback(() => {
    isRingingRef.current = true;
    Vibration.vibrate(VIBRATION_PATTERN, true); // true = repeat until cancel()
    soundService.playLoop("alert");
  }, []);

  // Listen to incoming broadcast offers
  useSocketEvent<BroadcastPayload>("rider:broadcast", (payload) => {
    if (payload?.order) {
      setBroadcast(payload);
      startRinging();
    }
  });

  // Auto-stop ringing and dismiss modal when the broadcast offer expires
  useEffect(() => {
    if (!broadcast) return;
    const msLeft = broadcast.expiresAt - Date.now();
    const timer = setTimeout(() => {
      stopRinging();
      setBroadcast(null);
    }, Math.max(0, msLeft));

    return () => clearTimeout(timer);
  }, [broadcast, stopRinging]);

  // Stop ringing if app is backgrounded
  useEffect(() => {
    const sub = AppState.addEventListener("change", (state) => {
      if (state !== "active" && isRingingRef.current) {
        stopRinging();
      }
    });
    return () => sub.remove();
  }, [stopRinging]);

  // Cleanup on unmount
  useEffect(() => {
    return () => stopRinging();
  }, [stopRinging]);

  const handleAccept = useCallback(
    async (orderId: string) => {
      stopRinging();
      const acceptedOrder = broadcast?.order;
      try {
        await api.post(`/orders/${orderId}/accept-broadcast`);
        setBroadcast(null);
        router.push({
          pathname: "/(rider)/activeOrderDetails",
          params: {
            orderId,
            orderData: acceptedOrder ? JSON.stringify(acceptedOrder) : undefined,
          },
        });
      } catch {
        // Someone else may have accepted first
        setBroadcast(null);
      }
    },
    [broadcast?.order, stopRinging]
  );


  const handleDecline = useCallback(() => {
    stopRinging();
    setBroadcast(null);
  }, [stopRinging]);

  // STRICT ROLE GATE:
  // Evaluated ONLY AFTER all hooks are called unconditionally at the top.
  // 1. Wait for auth hydration
  if (!isHydrated) {
    return null;
  }

  // 2. If not authenticated, redirect to login
  if (!isAuthenticated) {
    return <Redirect href="/(auth)/login" />;
  }

  // 3. If authenticated as customer/non-delivery, strictly prevent access to rider screens
  if (!isDeliveryPartner) {
    return <Redirect href="/(customer)/(tabs)/home" />;
  }

  return (
    <>
      <Stack screenOptions={screenTransition}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="support"
          options={{
            animation: "slide_from_right",
            gestureEnabled: true,
            gestureDirection: "horizontal",
          }}
        />
        <Stack.Screen
          name="notifications"
          options={{
            animation: "slide_from_right",
            gestureEnabled: true,
            gestureDirection: "horizontal",
          }}
        />
        <Stack.Screen
          name="activeOrderDetails"
          options={{
            animation: "slide_from_bottom",
            presentation: "card",
            gestureEnabled: true,
            gestureDirection: "vertical",
          }}
        />
      </Stack>

      <Modal
        visible={!!broadcast}
        transparent
        animationType="fade"
        statusBarTranslucent
      >
        <View style={styles.modalBackdrop}>
          {broadcast && (
            <BroadcastOrderCard
              data={broadcast}
              onAccept={handleAccept}
              onDecline={handleDecline}
            />
          )}
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.6)",
    justifyContent: "center",
    paddingHorizontal: 12,
  },
});
