import { useEffect, useCallback } from "react";
import { BackHandler, Text, Vibration } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import Screen from '@/components/layout/Screen';
import OrderConfirmedCard from '@/features/order/components/OrderConfirmedCard';
import soundService from "@/services/sound.service";

import { ROUTES } from "@/constant/routes";

const OrderConfirmedScreen = () => {
    const router = useRouter();
    const { order } = useLocalSearchParams<{ order: string }>();

    // --- Added: Haptic Feedback and Success Audio Initialization ---
    useEffect(() => {
        try {
            // Short sensory tap feedback
            Vibration.vibrate(40);
            
            // Audio sound notification cue
            soundService.playSuccess();
        } catch (error) {
            console.warn("Audio/Haptic notification failed to play:", error);
        }
    }, []); // Empty array ensures execution runs exactly once on mount

    const handleBackHome = useCallback(() => {
        if (router.canDismiss()) {
            router.dismissAll();
        }
        router.navigate(ROUTES.TABS.HOME);
    }, [router]);

    useEffect(() => {
        const backHandler = BackHandler.addEventListener(
            "hardwareBackPress",
            () => {
                handleBackHome();
                return true;
            }
        );

        return () => backHandler.remove();
    }, [handleBackHome]);

    if (!order) {
        return (
            <Screen>
                <Text>No order data found.</Text>
            </Screen>
        );
    }

    // Safely parse and validate order structure
    let orderDetail: any = null;
    try {
        const parsed = JSON.parse(order);
        if (parsed && typeof parsed === "object") {
            orderDetail = parsed;
        }
    } catch {
        orderDetail = null;
    }

    if (!orderDetail) {
        return (
            <Screen>
                <Text>Invalid order data format received.</Text>
            </Screen>
        );
    }

    return (
        <Screen safeArea={["bottom", "top"]}>
            <OrderConfirmedCard order={orderDetail} onBackHome={handleBackHome} />
        </Screen>
    );
};

export default OrderConfirmedScreen;
