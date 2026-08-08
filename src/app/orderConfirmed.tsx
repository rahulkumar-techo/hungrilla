import { useEffect } from "react";
import { BackHandler, Text, Vibration } from "react-native"; // 1. Added Vibration import
import { useRouter, useLocalSearchParams } from "expo-router";
import Screen from '@/components/layout/Screen';
import OrderConfirmedCard from '@/features/order/components/OrderConfirmedCard';
import soundService from "@/services/sound.service";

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

    useEffect(() => {
        const backHandler = BackHandler.addEventListener(
            "hardwareBackPress",
            () => {
                router.replace("/home");
                return true;
            }
        );
        

        return () => backHandler.remove();
    }, [router]);

    if (!order) {
        return (
            <Screen>
                <Text>No order data found.</Text>
            </Screen>
        );
    }

    // Wrap parsing logic in a try-catch blocks to prevent screen crashing on malformed strings
    let orderDetail;
    try {
        orderDetail = JSON.parse(order);
    } catch {
        return (
            <Screen>
                <Text>Invalid order data format received.</Text>
            </Screen>
        );
    }

    return (
        <Screen safeArea={["bottom", "top"]}>
            <OrderConfirmedCard order={orderDetail} />
        </Screen>
    );
};

export default OrderConfirmedScreen;
